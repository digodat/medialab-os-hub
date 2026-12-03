# Plan: Estimar el costo cloud de cada cliente

**Estado general:** En progreso
**Fecha:** 2026-12-03

## Objetivo

MediaLab OS corre en un único proyecto de GCP compartido por todos los clientes. Para controlar el margen de cada cliente hay que saber cuánto cuesta cada uno, todos los días.

Hoy el diseño (sección "Diseño multicliente" del hub, bloque "Costo por cliente") dice que el costo se obtiene con etiquetas y prorrateo, pero no define cómo se calcula cada parte ni cómo se valida. La documentación de Google Cloud confirma que las etiquetas sirven para algunos servicios y no para otros, y que dependen de decisiones previas (modelo de precio de BigQuery, tipo de exportación de facturación).

Este plan define el método completo: qué se etiqueta, cómo se reparte lo compartido, cómo se calcula a diario, cómo se cierra el mes y cómo se comprueba que los números cierran contra la factura.

## Decisiones tomadas

- **Un solo proyecto de GCP** para todos los clientes. No hay un proyecto por cliente.
- **El dashboard vive en el panel del plano de control.** Lo ven los admins de plataforma (todos los clientes) y los Client Managers (su cliente). No se usa Looker Studio.
- **El costo se actualiza todos los días** y se envía un **reporte mensual por mail** al cerrar el mes.
- **Costo de cada cliente = costo directo + parte prorrateada de lo compartido.**
- **La regla de prorrateo vive en un solo lugar**: el job diario de costos.

## Que esta verificado y que no

Verificado en la documentación oficial de Google Cloud (2026-12-03):

| Afirmación | Fuente |
|---|---|
| Las etiquetas de un Cloud Run Job llegan a facturación solo si están en el template del job (`spec.template.metadata.labels` en YAML, bloque `template` en Terraform). | [Cloud Run: labels for jobs](https://docs.cloud.google.com/run/docs/configuring/jobs/labels) |
| Las etiquetas de un job de BigQuery llegan a facturación, pero no se pueden agregar ni cambiar después de lanzarlo. | [BigQuery: labels intro](https://docs.cloud.google.com/bigquery/docs/labels-intro) |
| Con capacidad reservada (reservas), el costo de las consultas se atribuye a la reserva, no a cada job. Las etiquetas de los jobs no sirven para atribuir ese costo. | [BigQuery: labels intro](https://docs.cloud.google.com/bigquery/docs/labels-intro) |
| Las etiquetas de un dataset llegan a la facturación de storage. Las de tablas y vistas no llegan. | [BigQuery: labels intro](https://docs.cloud.google.com/bigquery/docs/labels-intro) |
| Las etiquetas de un bucket de Cloud Storage llegan a facturación. | [Cloud Storage: tags and labels](https://docs.cloud.google.com/storage/docs/tags-and-labels) |
| En Vertex AI (Gemini), las etiquetas van en el cuerpo del pedido (`labels`), no en headers. Cada clave admite hasta 1.000 valores distintos en toda la vida de la cuenta de facturación. | [Vertex AI: custom metadata labels](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/multimodal/add-labels-to-api-calls) |
| La exportación detallada de facturación trae el costo por recurso y las etiquetas de sistema (por ejemplo, la reserva de BigQuery). | [Cloud Billing: detailed export](https://docs.cloud.google.com/billing/docs/how-to/export-data-bigquery-tables/detailed-usage) |

Supuestos sin verificar, con la tarea que los confirma:

| Supuesto | Se confirma en |
|---|---|
| La exportación de facturación no trae datos anteriores a su activación (no es retroactiva). | Tarea 1 |
| Los datos de facturación pueden llegar con días de demora o corregirse después. El valor de 5 días de recálculo es una estimación. | Tarea 9 |
| Cloud Logging y el tráfico de red saliente de los jobs de cada cliente no llevan la etiqueta del cliente. | Tarea 11 |
| Ningún archivo ni repo de MediaLab OS se revisó para este plan. Las rutas de los archivos nuevos son propuestas. | Tarea 4 |

## Contexto del proyecto

- **Este repo (`medialab-os-hub`)** es solo documentación: un sitio Next.js 16 que describe MediaLab OS. La única tarea que lo toca es la Tarea 14.
- **El cálculo de costos se implementa en MediaLab OS y en su infraestructura de GCP**, que viven en otro repo. Este plan no conoce su estructura: cada tarea que lo toca dice qué crear y propone una ruta.
- **Componentes de MediaLab OS que intervienen** (según el diseño de la sección "Diseño multicliente"):
  - Plano de control: panel (Cloud Run), Firestore, provisioner, orquestador (Cloud Scheduler y Cloud Tasks).
  - App de operación (Cloud Run, compartida) con su Cloud SQL.
  - Por cliente: worker (Cloud Run Job), evaluación de alertas (Cloud Run Job), dataset de BigQuery, bucket, secretos y cuenta de servicio.
  - Modelos de alertas: servicios de Cloud Run compartidos y Gemini en Vertex AI.

## Antes de empezar

### Glosario

- **Etiqueta (label):** par clave-valor que se pone en un recurso o pedido de GCP. Las que llegan a facturación permiten agrupar el gasto.
- **Clave de cliente:** la etiqueta `client_id` con el identificador del cliente.
- **Costo directo:** gasto que tiene la etiqueta de un cliente y se le asigna entero.
- **Pool compartido:** grupo de gastos que no tienen etiqueta de cliente porque los usan todos (por ejemplo, Cloud SQL de la app).
- **Driver de prorrateo:** la medida con la que se reparte un pool entre clientes (por ejemplo, cantidad de pedidos a la app).
- **No atribuido:** gasto sin etiqueta de cliente que no pertenece a ningún pool conocido. Se reporta aparte.
- **Billing export detallado:** exportación de la facturación de GCP a una tabla de BigQuery, con el costo por recurso.
- **Reserva de BigQuery:** capacidad de procesamiento comprada por adelantado. Se opone al precio por consulta (on-demand).
- **Cierre de mes:** momento en que el costo de un mes se congela y ya no se recalcula.

### Accesos necesarios

| Acceso | Cómo se consigue | Para qué sirve / qué falla sin él |
|---|---|---|
| Billing Account Administrator sobre la cuenta de facturación | Lo da el administrador de facturación de Monks | Activar la exportación detallada (Tarea 1). Sin él no hay datos de facturación. |
| `roles/bigquery.dataEditor` sobre el dataset `costs` para la cuenta de servicio del job de costos | Lo otorga un admin de plataforma | El job escribe las tablas de costos. Sin él, el job falla al escribir. |
| `roles/bigquery.dataViewer` sobre el dataset del billing export para esa cuenta | Igual | El job lee la facturación. |
| `roles/bigquery.resourceViewer` a nivel proyecto para esa cuenta | Igual | Leer `INFORMATION_SCHEMA.JOBS_BY_PROJECT` (solo hace falta con reservas, Tarea 7). |
| Acceso de escritura al repo de infraestructura de MediaLab OS | Lo da el dueño del repo | Etiquetas, dataset y job (Etapas 1 y 2). |

### Preparar el entorno

- `gcloud` autenticado con la cuenta propia: `gcloud auth login` y `gcloud auth application-default login`.
- Variable con el proyecto, para copiar los comandos: `export PROJECT_ID=<id-del-proyecto-de-medialab-os>`.
- Para la Tarea 14 (este repo): `npm install` y `npm run dev` (puerto 3000).

### Linea base

Solo aplica a este repo (Tarea 14). Medida al escribir el plan:

- `npx tsc --noEmit`: sin errores.
- `npm run lint`: 5 errores y 1 warning, todos previos y en archivos fuera del alcance (`security-content.tsx`, `change-modal.tsx`, `finding-modal.tsx`, `task-list.tsx`, `shimmer.tsx`, `iap-access.ts`). Cualquier error nuevo lo introduce este trabajo.

### Flujo de trabajo

- Una rama por etapa en el repo de MediaLab OS, un commit por tarea.
- No pushear a la rama que dispara el deploy sin revisión: los cambios de etiquetas y de Terraform se aplican sobre el proyecto productivo.
- Marcar cada tarea como completada en este archivo al terminarla.
- Revisa el dueño del plan (ver "A quién consultar").

### Prueba de humo

Al cerrar cada etapa:

1. Un worker de un cliente de prueba corre de punta a punta (lo dispara el orquestador o se ejecuta a mano con `gcloud run jobs execute`).
2. La app de operación carga los datos del cliente de prueba.
3. La consulta de conciliación de la Tarea 12 da una diferencia menor al 1% (desde la Etapa 3).

### Riesgos que aplican a todo el plan

- **Proyecto productivo:** las etiquetas y la infraestructura se cambian sobre el proyecto real. Un error de Terraform puede recrear recursos. Revisar siempre el `terraform plan` antes de aplicar.
- **Costo:** las consultas sobre el billing export y sobre `INFORMATION_SCHEMA` se cobran. Filtrar siempre por partición o fecha.
- **Datos personales:** las etiquetas aparecen en la facturación, que ve más gente. Nunca poner nombres de personas, mails ni datos de campañas en una etiqueta.
- **Si algo no coincide con el plan** (un servicio que no existe, un nombre distinto, un permiso que falta), frenar y consultar antes de improvisar.

### A quien consultar

- **Dueño del plan y del diseño multicliente:** Gastón Baeza.
- **Facturación de GCP y cuenta de facturación:** administrador de facturación de Monks (a definir).
- **Infraestructura y repo de MediaLab OS:** equipo de desarrollo de MediaLab OS.

## Archivos relevantes

Repo de MediaLab OS (rutas propuestas, a confirmar en la Tarea 4):

- `infra/modules/client/` — módulo Terraform por cliente. Suma la etiqueta de cliente a todos sus recursos.
- `infra/costs/` — dataset `costs`, tablas, job de costos y su programación.
- `infra/costs/sql/` — consultas del cálculo diario, del cierre de mes y de la conciliación.
- `packages/shared/src/cost-labels.ts` — helper único que arma las etiquetas.
- `packages/shared/src/usage-events.ts` — registro de eventos de uso por cliente.
- `.github/workflows/` o `cloudbuild.yaml` — check de CI de etiquetas.

Este repo:

- `src/lib/multi-client/multi-client-diagrams.ts` — diagrama `cost` de la sección.
- `src/app/(hub)/multi-client/page.tsx` — intro y detalles técnicos del bloque "Costo por cliente".

## Etapa 0 — Decisiones previas

**Objetivo:** cerrar las dos decisiones que cambian el método antes de escribir código.

### Tarea 0 — Decidir el modelo de precio de BigQuery
- [ ] Completada

**Qué hacer:**
1. Revisar en la consola de GCP (BigQuery, Capacity management) si el proyecto tiene reservas.
2. Registrar la decisión en la sección "Decisiones tomadas" de este archivo:
   - **On-demand (precio por consulta):** el costo de las consultas se atribuye con las etiquetas de los jobs. La Tarea 7 no se hace.
   - **Reservas:** el costo de las consultas se reparte por tiempo de procesamiento (`total_slot_ms`). La Tarea 7 es obligatoria.

**Depende de / Deja disponible:** deja disponible la decisión `MODELO_BIGQUERY` (`on-demand` o `reservas`) que usan las Tareas 7 y 9.

**Warnings:** la decisión de pasar a reservas es de negocio, no técnica. La toma el dueño del plan.

---

### Tarea 0b — Definir los drivers de prorrateo
- [ ] Completada

**Qué hacer:** confirmar con el dueño del plan esta tabla y registrarla en "Decisiones tomadas":

| Pool compartido | Qué incluye | Driver propuesto |
|---|---|---|
| `app` | Servicio Cloud Run de la app de operación y su Cloud SQL | Pedidos a la app por cliente seleccionado |
| `models` | Servicios Cloud Run de modelos de alertas | Segundos de procesamiento por cliente |
| `control-plane` | Panel, Firestore, provisioner, orquestador, balanceador, Cloud Armor | Partes iguales entre clientes activos ese día |
| `platform` | Logging, red y otros servicios del proyecto sin etiqueta | Proporcional al costo directo de cada cliente |

**Depende de / Deja disponible:** deja disponibles los nombres de pool `app`, `models`, `control-plane` y `platform`, que usan las Tareas 3, 5 y 9.

**Warnings:** un driver que no se puede medir no sirve. Si no se va a registrar el uso de la app por cliente, usar partes iguales también para `app`.

---

## Etapa 1 — Fuentes de datos

**Objetivo:** que todo el gasto atribuible llegue a la facturación con la etiqueta del cliente, y que el uso de lo compartido quede registrado.

### Tarea 1 — Activar la exportación detallada de facturación
- [ ] Completada

**Qué hacer:**
1. Crear el dataset destino: `bq --location=US mk --dataset ${PROJECT_ID}:billing_export`. Usar la misma región que el resto de los datasets del proyecto.
2. En la consola: Billing, Billing export, BigQuery export. Activar **Detailed usage cost** apuntando a `billing_export`. Lo hace quien tenga Billing Account Administrator.
3. Al día siguiente, verificar que hay datos: `bq query --use_legacy_sql=false 'SELECT MIN(usage_start_time), MAX(usage_start_time) FROM \`'"${PROJECT_ID}"'.billing_export.gcp_billing_export_resource_v1_*\`'`.
4. Anotar en "Qué está verificado" la fecha desde la que hay datos (confirma si es o no retroactiva).

**Depende de / Deja disponible:** deja disponible la tabla `billing_export.gcp_billing_export_resource_v1_<ID_CUENTA>`, que leen las Tareas 6, 7, 9 y 12.

**Warnings:**
- La exportación estándar no alcanza: le falta el costo por recurso y las etiquetas de sistema.
- Activar la exportación es sobre la cuenta de facturación, que puede tener otros proyectos. No cambiar ninguna otra configuración de la cuenta.

---

### Tarea 2 — Definir la convención de etiquetas y el helper único
- [ ] Completada

**Qué hacer:**
1. Convención:
   - `client_id`: identificador del cliente, igual al usado en Firestore. Solo minúsculas, números, guiones y guiones bajos, hasta 63 caracteres.
   - `component`: qué parte del sistema genera el gasto. Valores: `worker`, `alerts`, `app`, `panel`, `models`, `costs`.
2. Crear `packages/shared/src/cost-labels.ts`:

```ts
export type CostComponent = "worker" | "alerts" | "app" | "panel" | "models" | "costs";

const LABEL_VALUE_PATTERN = /^[a-z0-9_-]{1,63}$/;

export function buildCostLabels(clientId: string, component: CostComponent): Record<string, string> {
  if (!LABEL_VALUE_PATTERN.test(clientId)) {
    throw new Error(`Invalid client_id for labels: ${clientId}`);
  }
  return { client_id: clientId, component };
}
```

3. Verificar con un test unitario: un `clientId` válido devuelve las dos etiquetas y uno con mayúsculas o espacios tira error.

**Depende de / Deja disponible:** deja disponible `buildCostLabels(clientId, component)`, que usan las Tareas 3 y 5.

**Warnings:**
- No usar valores de alta cardinalidad (ids de campañas, de usuarios). Vertex AI limita cada clave a 1.000 valores distintos en toda la vida de la cuenta de facturación.
- Nunca datos personales en una etiqueta.

---

### Tarea 3 — Etiquetar los recursos y pedidos de cada cliente
- [ ] Completada

**Qué hacer:**
1. **Módulo Terraform `client`:** agregar `labels = { client_id = var.client_id, component = "<valor>" }` en:
   - el bucket del cliente (`google_storage_bucket`);
   - el dataset del cliente (`google_bigquery_dataset`);
   - el bloque `template` de los Cloud Run Jobs del worker (`component = "worker"`) y de la evaluación de alertas (`component = "alerts"`).
2. **Consultas de BigQuery:** toda consulta que lancen el worker, la evaluación de alertas y la capa de acceso a datos de la app pasa `labels: buildCostLabels(clientId, component)` en la configuración del job.
3. **Gemini en Vertex AI:** el servicio de modelos recibe el `clientId` de quien lo llama y lo pasa en `labels` del cuerpo de `generateContent`.
4. Correr `terraform plan` y revisar que los cambios sean solo de etiquetas (in-place), sin recrear recursos. Aplicar.
5. Verificar con `gcloud run jobs describe <job> --region <region> --format="value(spec.template.metadata.labels)"` que el job tiene las etiquetas.

**Depende de / Deja disponible:** usa `buildCostLabels` (Tarea 2). Deja disponible el gasto etiquetado que leen las Tareas 6 y 12.

**Warnings:**
- En Cloud Run Jobs, una etiqueta fuera del `template` no llega a facturación y no da error. Revisar el bloque exacto.
- Las etiquetas de jobs de BigQuery no se pueden agregar después. Una consulta lanzada sin etiqueta queda sin atribuir para siempre.
- Si `terraform plan` muestra un `replace` sobre un dataset o un bucket, frenar: perdería datos del cliente.
- Las etiquetas no son retroactivas. El gasto anterior a esta tarea queda como no atribuido.

---

### Tarea 4 — Check de CI de etiquetas
- [ ] Completada

**Qué hacer:**
1. Confirmar las rutas reales del repo de MediaLab OS y actualizar la sección "Archivos relevantes" de este plan.
2. Agregar un paso de CI que falle si:
   - un recurso de `google_storage_bucket`, `google_bigquery_dataset` o `google_cloud_run_v2_job` del módulo `client` no tiene `client_id` (revisando el JSON de `terraform show -json` del plan);
   - hay llamadas directas al cliente de BigQuery o de Vertex AI fuera de la capa que usa `buildCostLabels` (búsqueda en el código, ajustada a la estructura real del repo).
3. Verificar con un PR de prueba que quita una etiqueta: el CI tiene que fallar.

**Depende de / Deja disponible:** usa la convención de la Tarea 2.

**Warnings:** un check que solo avisa y no falla no protege nada. Tiene que bloquear el merge.

---

### Tarea 5 — Registrar el uso de lo compartido por cliente
- [ ] Completada

**Qué hacer:**
1. Crear el dataset `costs`: `bq --location=US mk --dataset ${PROJECT_ID}:costs`.
2. Crear la tabla de eventos de uso:

```sql
CREATE TABLE `costs.usage_events` (
  event_time TIMESTAMP NOT NULL,
  client_id STRING NOT NULL,
  pool STRING NOT NULL,
  quantity FLOAT64 NOT NULL,
  unit STRING NOT NULL
)
PARTITION BY DATE(event_time)
CLUSTER BY client_id, pool;
```

3. Crear `packages/shared/src/usage-events.ts` con `recordUsageEvent({ clientId, pool, quantity, unit })`, que escribe en esa tabla con la API de streaming de BigQuery, en lotes.
4. Registrar:
   - en la app, un evento `pool = "app"`, `unit = "request"`, `quantity = 1` por cada pedido con cliente seleccionado;
   - en el servicio de modelos, un evento `pool = "models"`, `unit = "second"` con la duración de cada llamada.
5. Verificar que aparecen filas: `SELECT pool, client_id, SUM(quantity) FROM costs.usage_events WHERE DATE(event_time) = CURRENT_DATE() GROUP BY 1, 2`.

**Depende de / Deja disponible:** usa los pools de la Tarea 0b. Deja disponible `costs.usage_events`, que lee la Tarea 9.

**Warnings:**
- El diseño actual del hub ubica la "tabla de uso" en el Cloud SQL de la app. Este plan la mueve a BigQuery (`costs.usage_events`) para que el job la lea sin conexión a Cloud SQL. Confirmarlo con el dueño del plan y actualizar el diagrama en la Tarea 14.
- Escribir eventos uno por uno en cada pedido agrega latencia y costo. Usar lotes.

---

## Etapa 2 — Cálculo diario

**Objetivo:** una tabla con el costo de cada cliente por día, directo y prorrateado.

### Tarea 6 — Consulta de costo directo
- [ ] Completada

**Qué hacer:** crear `infra/costs/sql/direct_costs.sql`, que para un rango de fechas devuelve el costo neto por día, cliente, servicio y componente:

```sql
SELECT
  DATE(usage_start_time) AS cost_date,
  (SELECT value FROM UNNEST(labels) WHERE key = 'client_id') AS client_id,
  (SELECT value FROM UNNEST(labels) WHERE key = 'component') AS component,
  service.description AS service,
  SUM(cost) + SUM(IFNULL((SELECT SUM(amount) FROM UNNEST(credits)), 0)) AS net_cost
FROM `billing_export.gcp_billing_export_resource_v1_*`
WHERE DATE(_PARTITIONTIME) BETWEEN @start_date AND @end_date
  AND project.id = @project_id
GROUP BY 1, 2, 3, 4
```

Verificar corriéndola para ayer: las filas con `client_id` corresponden a los clientes dados de alta.

**Depende de / Deja disponible:** usa la tabla de la Tarea 1. Deja disponible `direct_costs.sql`, que usa la Tarea 9.

**Warnings:**
- Los créditos vienen en negativo. El costo neto es costo más créditos.
- Filtrar siempre por `_PARTITIONTIME`: sin ese filtro la consulta lee toda la historia y cuesta más.
- Verificar el nombre real de la tabla exportada, que termina en el id de la cuenta de facturación.

---

### Tarea 7 — Atribución de BigQuery con reservas (solo si la Tarea 0 eligió reservas)
- [ ] Completada

**Qué hacer:** crear `infra/costs/sql/bigquery_slot_share.sql`, que reparte el costo diario de la reserva según el tiempo de procesamiento de cada cliente:

```sql
WITH slot_usage AS (
  SELECT
    DATE(creation_time) AS cost_date,
    (SELECT value FROM UNNEST(labels) WHERE key = 'client_id') AS client_id,
    SUM(total_slot_ms) AS slot_ms
  FROM `region-us`.INFORMATION_SCHEMA.JOBS_BY_PROJECT
  WHERE DATE(creation_time) BETWEEN @start_date AND @end_date
  GROUP BY 1, 2
)
SELECT
  cost_date,
  client_id,
  slot_ms / SUM(slot_ms) OVER (PARTITION BY cost_date) AS slot_share
FROM slot_usage
```

El job de la Tarea 9 multiplica `slot_share` por el costo diario de la reserva (filas del billing export con la etiqueta de sistema de la reserva).

**Depende de / Deja disponible:** usa la decisión de la Tarea 0 y las etiquetas de la Tarea 3. Deja disponible `bigquery_slot_share.sql`.

**Warnings:**
- `INFORMATION_SCHEMA` es regional: usar la región real del proyecto en lugar de `region-us`.
- Las consultas sin `client_id` (por ejemplo, las del propio job de costos) caen en `client_id = NULL`. Van al pool `platform`.

---

### Tarea 8 — Crear las tablas de resultados
- [ ] Completada

**Qué hacer:** crear en el dataset `costs`:

```sql
CREATE TABLE `costs.client_daily_costs` (
  cost_date DATE NOT NULL,
  client_id STRING NOT NULL,
  direct_cost FLOAT64 NOT NULL,
  allocated_cost FLOAT64 NOT NULL,
  total_cost FLOAT64 NOT NULL,
  breakdown JSON,
  calculated_at TIMESTAMP NOT NULL
)
PARTITION BY cost_date
CLUSTER BY client_id;

CREATE TABLE `costs.unattributed_daily_costs` (
  cost_date DATE NOT NULL,
  service STRING,
  net_cost FLOAT64 NOT NULL,
  calculated_at TIMESTAMP NOT NULL
)
PARTITION BY cost_date;

CREATE TABLE `costs.client_monthly_costs` (
  cost_month DATE NOT NULL,
  client_id STRING NOT NULL,
  direct_cost FLOAT64 NOT NULL,
  allocated_cost FLOAT64 NOT NULL,
  total_cost FLOAT64 NOT NULL,
  closed_at TIMESTAMP NOT NULL
)
CLUSTER BY client_id;
```

**Depende de / Deja disponible:** deja disponibles `costs.client_daily_costs`, `costs.unattributed_daily_costs` y `costs.client_monthly_costs`, que usan las Tareas 9, 10, 12 y 13.

**Warnings:** `breakdown` guarda el detalle por pool y componente para el dashboard. No guardar ahí datos de campañas.

---

### Tarea 9 — Job diario de costos
- [ ] Completada

**Qué hacer:**
1. Crear un Cloud Run Job `costs-daily` (con `component = "costs"`) con su propia cuenta de servicio, con los permisos de "Accesos necesarios".
2. Lógica, para cada día de los últimos `RECALC_DAYS` días (variable de entorno, por defecto `5`):
   1. Calcular el costo directo con `direct_costs.sql`.
   2. Si `MODELO_BIGQUERY = reservas`, sumar al costo directo la parte de la reserva de cada cliente (Tarea 7).
   3. Clasificar las filas sin `client_id` en pools (`app`, `models`, `control-plane`, `platform`) según `component` y servicio.
   4. Repartir cada pool con su driver (Tarea 0b), usando `costs.usage_events` para `app` y `models`.
   5. Lo que no entra en ningún pool va a `costs.unattributed_daily_costs`.
   6. Reemplazar las filas de esos días en `costs.client_daily_costs` con `MERGE` (idempotente: correrlo dos veces da el mismo resultado).
3. Programarlo con Cloud Scheduler una vez por día.
4. Verificar corriéndolo dos veces seguidas: el resultado no cambia.

**Depende de / Deja disponible:** usa las Tareas 5 a 8. Deja disponible `costs.client_daily_costs` actualizada a diario.

**Warnings:**
- `RECALC_DAYS = 5` es una estimación. Medir durante el primer mes cuántos días tarda en estabilizarse el costo de un día y ajustar.
- No recalcular meses ya cerrados (los que están en `costs.client_monthly_costs`).

---

### Tarea 10 — Cierre de mes
- [ ] Completada

**Qué hacer:**
1. Agregar al job una etapa que, a partir del día `CLOSE_DAY` del mes siguiente (por defecto `5`), sume el mes anterior desde `costs.client_daily_costs` y lo inserte en `costs.client_monthly_costs` con `closed_at`.
2. Verificar que una segunda corrida no duplica el mes ya cerrado.

**Depende de / Deja disponible:** usa la Tarea 9. Deja disponible el evento "mes cerrado", que dispara la Tarea 13.

**Warnings:** `CLOSE_DAY` tiene que ser mayor que `RECALC_DAYS`. Si no, se cierra un mes que todavía puede cambiar.

---

## Etapa 3 — Validación

**Objetivo:** comprobar que los números cierran contra la factura y medir cuánto queda sin atribuir.

### Tarea 11 — Clasificar lo que no lleva etiqueta
- [ ] Completada

**Qué hacer:** después de una semana con etiquetas, listar el gasto sin `client_id` por servicio y SKU desde el billing export. Para cada servicio, decidir a qué pool va y anotarlo en la lógica de clasificación de la Tarea 9. Confirmar en particular Cloud Logging y la red saliente (supuesto sin verificar).

**Depende de / Deja disponible:** usa las Tareas 1 y 3.

**Warnings:** no asignar a la fuerza un gasto desconocido a un cliente. Si no tiene pool claro, queda en no atribuido.

---

### Tarea 12 — Conciliación diaria
- [ ] Completada

**Qué hacer:** crear `infra/costs/sql/reconciliation.sql`, que para cada día compara:

- total del proyecto en el billing export (costo neto);
- suma de `total_cost` de `costs.client_daily_costs` más `net_cost` de `costs.unattributed_daily_costs`.

La diferencia tiene que ser menor al 1%. El job lo corre al final y deja un log de error si la supera. Además calcula el **porcentaje no atribuido** del día.

**Depende de / Deja disponible:** usa las Tareas 6, 8 y 9.

**Warnings:** si la diferencia es grande, hay gasto que se cuenta dos veces o que se pierde. No mostrar los números en el panel hasta resolverlo.

---

## Etapa 4 — Consumo

**Objetivo:** que los admins y los Client Managers vean los costos y reciban el reporte.

### Tarea 13 — Dashboard en el panel y reporte mensual
- [ ] Completada

**Qué hacer:**
1. En el panel, agregar la sección "Costos", que lee solo de `costs.client_daily_costs` y `costs.client_monthly_costs`:
   - admins de plataforma: todos los clientes, totales y comparación entre clientes;
   - Client Managers: solo su cliente (filtrado por su membresía);
   - mes en curso al día, histórico por mes y el porcentaje no atribuido (solo admins).
2. Al cerrar un mes (Tarea 10), enviar el reporte por mail: a los admins, el de todos los clientes; a cada Client Manager, el de su cliente.
3. Verificar con un Client Manager de prueba que no ve otros clientes.

**Depende de / Deja disponible:** usa las Tareas 8 a 10.

**Warnings:**
- El envío de mails es hacia afuera. Probar primero con destinatarios internos de prueba.
- El panel no tiene que calcular nada: solo lee las tablas. La regla vive en el job.

---

### Tarea 14 — Actualizar la sección del hub
- [ ] Completada

**Qué hacer:** en este repo (`medialab-os-hub`):
1. En `src/lib/multi-client/multi-client-diagrams.ts`, diagrama `cost`:
   - mover "Tabla de uso" de Cloud SQL a BigQuery, si se confirmó en la Tarea 5;
   - sumar al popup del job de costos los pools y drivers de la Tarea 0b, y la conciliación.
2. En `src/app/(hub)/multi-client/page.tsx`, bloque "Costo por cliente", sumar a `technicalDetails` las condiciones verificadas: etiquetas en el template de los jobs, exportación detallada, reservas de BigQuery y que las etiquetas no son retroactivas.
3. Verificar: `npx tsc --noEmit`, `npm run lint` (sin errores nuevos respecto de la línea base) y los chequeos de diagramas si siguen disponibles.

**Depende de / Deja disponible:** usa las decisiones de las Tareas 0, 0b y 5.

**Warnings:** en la sección no se muestran ids técnicos ni jerga (convención en `CLAUDE.md`): `client_id`, `total_slot_ms` y nombres de tablas van solo en el botón (i) o se reemplazan por nombres legibles.

## Notas finales

- **Orden obligatorio:** Etapa 0 antes que todo. La Tarea 1 lo antes posible, porque los datos de facturación no se recuperan hacia atrás. La Tarea 3 antes que cualquier cálculo, porque las etiquetas tampoco son retroactivas.
- **Al cerrar cada tarea:** correr su verificación y la prueba de humo de la etapa.
- **Cómo revertir:** las etiquetas se pueden quitar sin afectar el funcionamiento. El job de costos y el dataset `costs` se pueden borrar sin tocar los datos de los clientes. La exportación de facturación se desactiva desde la consola.
- **Fuera del alcance:** fijar precios a los clientes (el costo sirve para controlar el margen), presupuestos y alertas de gasto, y proyecciones a futuro.
