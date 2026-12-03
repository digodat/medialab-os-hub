# Plan: Rebranding de MediaLab OS a Media Ledger

**Estado general:** Completado
**Fecha:** 2026-12-03

## Objetivo

El producto que documenta este hub se llama hoy **MediaLab OS** y la home lo presenta como una herramienta hecha para Falabella: el hero muestra "Falabella × Monks", el texto habla de OSS (la herramienta de planificación de Falabella), de Chile, Colombia y Perú, y del "SSO corporativo igual que el resto de aplicaciones de Falabella".

El producto pasa a llamarse **Media Ledger** y el mensaje cambia: la plataforma es de Monks, nació con Falabella y se puede llevar a todos los clientes de medios de Monks. Este plan:

1. Cambia la marca visible (wordmark del `NavBar` y del hero, títulos de pestaña del navegador).
2. Reescribe la home para liderazgo interno de Monks: Media Ledger como plataforma de Monks, Falabella como caso de estudio con logo y captura, y un bloque que explica cómo se extiende a otros clientes.
3. Reemplaza el resto de las menciones visibles de "MediaLab OS" en las secciones del hub.

**Por qué "Ledger":** en contabilidad, el *ledger* (libro mayor) es el registro ordenado y permanente de todos los movimientos de una empresa. Media Ledger registra cada brief, cada envío y cada cambio sobre la inversión en medios, con autor y fecha. La home tiene que explicar el nombre una vez, porque en español el término no es conocido.

## Decisiones tomadas

- **Audiencia de la home:** liderazgo interno de Monks. El tono es ejecutivo: valor, prueba (Falabella) y alcance (todos los clientes). Sin detalle técnico.
- **Falabella se muestra como caso de estudio** con su logo, la captura de pantalla y el diagrama de cobertura (países y plataformas). Está aprobado mostrarlo.
- **El rebranding incluye el `NavBar`** y los títulos de todas las páginas, no solo la home.
- **El logo del hero pasa a ser solo Monks.** El "Falabella × Monks" se va del hero; el logo de Falabella se mueve al bloque del caso.
- **Wordmark:** `MEDIA` en mayúsculas + `Ledger` en itálica, siguiendo el estilo actual (`MEDIA<i>Lab</i> OS`). Se centraliza en un componente nuevo para no duplicarlo.
- **Fuera de alcance:** nombre del repo, carpeta, `package.json` (`"name": "medialab-os-hub"`), `README.md`, ids de Firestore y variables de entorno (`SECURITY_*`). No cambian.

## Que esta verificado y que no

Verificado al escribir el plan:

- `npx tsc --noEmit` pasa sin errores.
- `npm run lint` hoy falla con **5 errores y 1 warning previos**, todos en archivos que este plan no toca: `src/app/(hub)/security/security-content.tsx`, `src/components/security/change-modal.tsx`, `src/components/security/finding-modal.tsx`, `src/components/security/task-list.tsx`, `src/components/ui/shimmer.tsx` y `src/lib/security/iap-access.ts` (warning).
- Todas las menciones de la marca en `src/` se listaron con `grep -rniE "medialab|media lab" src` (ver Etapa 3).
- El wordmark está escrito a mano en dos lugares: `src/components/layout/nav-bar.tsx` (dos veces) y `src/components/landing/hero-brand.tsx`.
- 9 tipos de campaña, 4 plataformas y 3 mercados: salen de la sección Producto (`src/app/(hub)/product/page.tsx`, fila "Envío a Google Ads, Meta, TikTok y DV360") y del diagrama de cobertura (`src/components/landing/coverage-diagram.tsx`).
- Hitos de la versión multicliente (A: 3–5 semanas, B: 12–18, C: 19–28): salen de `MILESTONES` en `src/app/(hub)/product/page.tsx`.

- La versión de Falabella está en producción (confirmado por el dueño del plan). Los resultados de la Tarea 4 salen de una slide de resultados que compartió el dueño del plan (ver "Resultados de Falabella" en la Tarea 4).

Supuestos sin verificar (confirmar con el dueño del plan antes de la tarea indicada):

- **S1 (Tarea 4), confirmado:** los resultados de Falabella se presentan "desde su salida a producción".
- **S2 (Tarea 4):** tres porcentajes de Meta de la slide no coinciden con su fracción (ver la tabla de la Tarea 4). La home no muestra el detalle por canal, así que no bloquea; si más adelante se muestra, corregir esos valores primero.
- **S3:** que el deploy a Cloud Run no se dispara solo con un push a la rama de trabajo. No hay `cloudbuild.yaml` en el repo y el trigger no se pudo revisar. Por las dudas, no pushear (ver Flujo de trabajo).

## Contexto del proyecto

- Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4. Íconos de `@heroicons/react`.
- La home es `src/app/page.tsx` (Server Component). Las secciones internas viven en `src/app/(hub)/` y comparten el layout con `NavBar`.
- Convenciones obligatorias (de `CLAUDE.md`):
  - Textos de UI en español con tildes correctas.
  - Sin emojis. Sin comentarios nuevos en el código (los existentes se conservan).
  - Colores: nunca hardcodear el violeta; usar `text-brand`, `bg-brand`, `bg-brand-subtle`, `border-brand`.
  - Bordes: botones y pills `rounded-full`, cards `rounded-xl`, contenedores grandes `rounded-2xl`.
  - Solo escritorio (>= 1100px). No invertir en responsive.
  - Las páginas de sección no muestran un `<h2>` con su propio título: el título va en el `NavBar` como sufijo (`MEDIALedger - Sección`).
- Patrón de cards de la home: `rounded-2xl border border-foreground/10 bg-white/40 p-6 shadow-sm backdrop-blur-sm`.

## Antes de empezar

### Glosario

- **Media Ledger:** nuevo nombre del producto (antes MediaLab OS).
- **Hub:** este sitio de documentación. No es el producto: lo describe.
- **OSS:** herramienta de planificación de medios de Falabella. La versión de Falabella toma de ahí las estrategias aprobadas. Hay un componente `OssTerm` que la explica en un popup.
- **Versión Monks / multicliente:** la evolución del producto para cualquier cliente de Monks, documentada en las secciones Producto y Diseño multicliente.
- **Brief:** pedido de campaña con todos los datos del envío. En la versión Monks se carga dentro de la app.
- **Wordmark:** el nombre de la marca escrito con su tipografía y estilo (no es una imagen).
- **Always On:** campañas que corren de forma continua, sin fecha de fin.

### Accesos necesarios

Ninguno. El plan solo toca texto y componentes de UI. La sección Seguridad necesita Firestore para cargar datos, pero no hace falta para este trabajo: si falla al cargar en local, es esperado y no es parte del plan.

### Preparar el entorno

```bash
cd medialab-os-hub
node -v            # Node 20, igual que el Dockerfile (node:20-alpine)
npm install
npm run dev        # http://localhost:3000
```

No hace falta `.env.local` para la home ni para las secciones estáticas.

### Linea base

- `npx tsc --noEmit`: pasa.
- `npm run lint`: 5 errores + 1 warning previos (ver "Que esta verificado"). Al terminar cada tarea, el resultado tiene que ser **exactamente el mismo**: cualquier problema nuevo lo introdujo el trabajo del plan.
- No hay tests.

### Flujo de trabajo

- Rama: `media-ledger-branding` (ya existe y está activa).
- El usuario maneja git: el ejecutor no hace commits ni push salvo que el usuario lo pida.
- Marcar `[x]` en cada tarea de este archivo al completarla.
- La verificación visual en el browser la hace el usuario. No usar Playwright ni automatizar el browser.

### Prueba de humo

Con `npm run dev` corriendo, el usuario abre en una ventana de 1100px o más:

1. `/`: el hero carga, la animación se mueve, la grilla de 6 secciones navega y el botón de scroll baja al contenido.
2. Click en "OSS" (en el bloque de Falabella): abre el popup, cierra con Escape y con click afuera.
3. `/architecture`, `/multi-client`, `/product`, `/roadmap`, `/knowledge`: cargan y el `NavBar` muestra `MEDIALedger - <Sección>` (con "Ledger" en itálica).
4. El título de la pestaña del navegador dice `<Sección> — Media Ledger Hub`.

### Riesgos que aplican a todo el plan

- Sin datos productivos, costos ni secretos involucrados.
- **Deploy accidental:** no pushear (supuesto S3).
- **Regresiones de la home:** preservar la animación del hero, `ScrollHint`, `HomeSectionsGrid` con su prefetch del diagrama de arquitectura, el grano extra de la home, el popup de OSS, el `CoverageDiagramDynamic` y la captura optimizada.
- Si algo del código no coincide con lo que describe el plan, frenar y consultar.

### A quien consultar

- Dueño del plan y del contenido: Gastón Baeza (decide textos y confirma el supuesto S2).

## Archivos relevantes

- `src/components/layout/brand-wordmark.tsx` — **nuevo**. Componente único del wordmark `MEDIALedger`.
- `src/components/layout/nav-bar.tsx` — usa `BrandWordmark` en vez del wordmark escrito a mano.
- `src/components/landing/hero-brand.tsx` — usa `BrandWordmark` en el hero.
- `src/app/layout.tsx` — `metadata` raíz (título y descripción).
- `src/app/(hub)/*/page.tsx` (6 archivos) — `metadata.title` de cada sección y menciones en el contenido.
- `src/app/page.tsx` — home reescrita.
- `src/components/landing/ledger-definition.tsx` — **nuevo**. Card que explica el nombre.
- `src/components/landing/oss-term.tsx` — texto del popup de OSS.
- `src/components/architecture/architecture-diagram.tsx`, `src/lib/multi-client/multi-client-diagrams.ts`, `src/components/knowledge/teams-alert-mockup.tsx`, `src/components/knowledge/email-alert-mockup.tsx` — menciones de la marca en diagramas y mockups.
- `CLAUDE.md` — título y entrada en Decisiones.

## Etapa 1 — Marca y títulos

**Objetivo:** que el nombre visible en el `NavBar`, el hero y las pestañas del navegador sea Media Ledger, sin tocar todavía el contenido de la home.

### Tarea 1 — Componente `BrandWordmark` y su uso en `NavBar` y hero
- [x] Completada

**Que hacer:**

1. Crear `src/components/layout/brand-wordmark.tsx`:

```tsx
export function BrandWordmark() {
  return (
    <>
      MEDIA<span className="italic">Ledger</span>
    </>
  );
}
```

No lleva `"use client"`: no tiene estado y se usa desde componentes cliente y servidor.

2. En `src/components/layout/nav-bar.tsx`, importar `import { BrandWordmark } from "@/components/layout/brand-wordmark";` y reemplazar las **dos** apariciones de:

```tsx
MEDIA<span className="italic">Lab</span> OS
```

por `<BrandWordmark />`, dentro del mismo `<span className="opacity-85">`. No tocar `NAV_LINKS`, `matchesHref`, el sufijo ni el prefetch.

3. En `src/components/landing/hero-brand.tsx`, importar `BrandWordmark` y reemplazar la misma línea por `<BrandWordmark />`. El `Shimmer` con "HUB" queda igual.

4. Verificar: `grep -rn "italic\">Lab" src` no devuelve nada. `npx tsc --noEmit` pasa. `npm run lint` da el mismo resultado que la línea base.

**Depende de / Deja disponible:** deja `BrandWordmark` (sin props) en `@/components/layout/brand-wordmark`.

**Warnings:**
- No agregar un espacio entre `MEDIA` y `Ledger`: el wordmark actual es `MEDIA<i>Lab</i>`, pegado, y el contraste lo da la itálica.
- El ancho del wordmark crece (de "MEDIALab OS" a "MEDIALedger" + sufijo). Pedirle al usuario que confirme a 1100px que el título más largo (`MEDIALedger - Diseño multicliente`) no se pisa con los links del `NavBar`.

---

### Tarea 2 — Títulos de pestaña y metadata
- [x] Completada

**Que hacer:**

1. `src/app/layout.tsx`, en `metadata`:

```ts
title: "Media Ledger Hub",
description: "Hub de documentación de Media Ledger",
```

2. En cada uno de estos archivos, reemplazar el sufijo `— Medialab OS Hub` por `— Media Ledger Hub` en `metadata.title`:
   - `src/app/(hub)/security/page.tsx`
   - `src/app/(hub)/roadmap/page.tsx`
   - `src/app/(hub)/architecture/page.tsx`
   - `src/app/(hub)/knowledge/page.tsx`
   - `src/app/(hub)/product/page.tsx`
   - `src/app/(hub)/multi-client/page.tsx`

3. Verificar: `grep -rn "Medialab OS Hub" src` no devuelve nada. Typecheck y lint como en la línea base.

**Depende de / Deja disponible:** nada.

**Warnings:** no hay `metadata` en la home (`src/app/page.tsx`): toma la del layout raíz. No agregarle una.

## Etapa 2 — Home

**Objetivo:** la home presenta a Media Ledger como plataforma de Monks, explica el nombre, muestra a Falabella como caso de estudio y cuenta cómo se extiende a todos los clientes.

Estructura final de la sección que se revela al hacer scroll (`<section id="home-more">`), en este orden:

1. Encabezado (título + bajada).
2. Introducción + card "Por qué Ledger" (`LedgerDefinition`).
3. "Del brief a la campaña en vivo" (4 pasos).
4. "Nació con Falabella" (caso de estudio: texto + diagrama de cobertura + captura).
5. "De Falabella a todos los clientes" (4 puntos + hitos + links).
6. "Más velocidad, menos riesgo" (4 capacidades, sin la captura).
7. Seguridad + Hacia dónde va.

### Tarea 3 — Hero, encabezado, intro y card del nombre
- [x] Completada

**Que hacer:**

1. **Hero** (`src/app/page.tsx`, primer `<section>`): reemplazar la grilla de logos (`<div className="-mt-[18vh] grid w-full shrink-0 grid-cols-[1fr_auto_1fr] ...">` con Falabella, "×" y Monks) por solo el logo de Monks, centrado:

```tsx
<div className="-mt-[18vh] flex w-full shrink-0 justify-center opacity-85">
  <Image
    src={monksLogo}
    alt="Monks"
    priority
    sizes="(max-width: 768px) 140px, 160px"
  />
</div>
```

El import de `falabellaLogo` se sigue usando en la Tarea 4: no borrarlo.

2. **Encabezado** (`<header className="mb-12 border-y ...">`):
   - `h2`: `Una sola plataforma para operar los medios de cada cliente`
   - `p`: `Media Ledger centraliza y automatiza el despliegue de campañas en {MEDIA_PLATFORMS} y registra cada paso. Nació con Falabella y está diseñada para llevarse a todos los clientes de medios de Monks.`

3. **Crear `src/components/landing/ledger-definition.tsx`** (Server Component, sin estado):

```tsx
import { BookOpenIcon } from "@heroicons/react/24/outline";

export function LedgerDefinition() {
  return (
    <aside className="rounded-2xl border border-foreground/10 bg-white/40 p-6 shadow-sm backdrop-blur-sm">
      <div className="flex items-center gap-2.5">
        <BookOpenIcon className="h-5 w-5 text-brand" />
        <p className="font-heading text-xl font-semibold tracking-tight text-foreground">
          Por qué Ledger
        </p>
      </div>
      <p className="mt-1 text-sm italic text-foreground/50">ledger: libro mayor</p>
      <p className="mt-4 text-sm leading-relaxed text-foreground/65">
        En contabilidad, el libro mayor es el registro donde queda asentado, en orden y de forma
        permanente, cada movimiento de una empresa. Por extensión, es cualquier registro confiable
        de lo que entra y sale.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-foreground/65">
        Media Ledger hace lo mismo con la inversión en medios: cada brief, cada envío y cada
        cambio queda registrado, con su autor y su fecha.
      </p>
    </aside>
  );
}
```

4. **Introducción** (el bloque `{/* Lead + coverage diagram side by side */}`): mantener la misma grilla de dos columnas, pero:
   - Columna izquierda, primer párrafo (el que tiene la letra capital `first-letter:`): `Media Ledger es la plataforma de Monks que automatiza el despliegue de campañas publicitarias en {MEDIA_PLATFORMS}. Los equipos de medios cargan el brief, la plataforma arma las campañas en cada plataforma y deja registro de cada paso, sin cambiar de cuenta ni configurar campaña por campaña.`
   - Segundo párrafo: `Hoy ese trabajo es manual y repetitivo. Media Ledger lo acorta y lo estandariza. Las campañas nacen en pausa y la inversión se activa solo después de una revisión humana.`
   - Columna derecha: reemplazar `<CoverageDiagramDynamic />` por `<LedgerDefinition />`. El `CoverageDiagramDynamic` se mueve a la Tarea 4.
   - Cambiar el ancho de la columna derecha de `lg:grid-cols-[minmax(0,1fr)_35vw]` a `lg:grid-cols-[minmax(0,1fr)_28vw]` y su contenedor `max-w-[35vw]` a `max-w-[28vw]`: la card es texto y no necesita el ancho del diagrama.

5. Verificar: typecheck y lint como en la línea base. Pedirle al usuario que mire el hero y la intro.

**Depende de / Deja disponible:** usa `BrandWordmark` (vía `HeroBrand`, Tarea 1). Deja `LedgerDefinition` en `@/components/landing/ledger-definition`.

**Warnings:**
- El `OssTerm` sale de la intro. En esta tarea queda sin usar en la home hasta la Tarea 4; si el lint marca el import sin usar, es esperado hasta terminar la Tarea 4.
- No tocar el `<div aria-hidden>` del grano extra ni `ScrollHint`, `CoreAnimation` y `HomeSectionsGrid`.

---

### Tarea 4 — Pasos generalizados y bloque "Nació con Falabella"
- [x] Completada

**Que hacer:**

1. **Pasos** (`STEPS` en `src/app/page.tsx`). Reemplazar el array completo:

```tsx
const STEPS = [
  {
    Icon: ClipboardDocumentCheckIcon,
    title: "Brief",
    body: "El equipo de medios carga el brief en la plataforma o lo importa desde una planilla. Cada línea se valida antes de llegar al envío.",
  },
  {
    Icon: PaperAirplaneIcon,
    title: "Despliegue",
    body: `Un asistente arma las campañas en ${MEDIA_PLATFORMS} con la nomenclatura y el tracking de cada cliente, y registra cada paso.`,
  },
  {
    Icon: CircleStackIcon,
    title: "Datos",
    body: "Jobs programados traen los resultados de cada plataforma, así el plan y lo ejecutado se comparan en un mismo lugar.",
  },
  {
    Icon: BellAlertIcon,
    title: "Monitoreo",
    body: "Resultados y alertas viven en un solo panel. Si una campaña se desvía o deja de gastar, el equipo recibe un aviso.",
  },
];
```

El `body` deja de ser JSX (ya no hay `<OssTerm />` en los pasos), así que los cuatro son strings. El `h3` del bloque queda `De la estrategia a la campaña en vivo`: cambiarlo por `Del brief a la campaña en vivo`.

2. **Resultados de Falabella.** Datos de la slide de resultados que compartió el dueño del plan:

| Indicador | Valor |
|---|---|
| Efectividad (implementaciones exitosas sobre intentadas) | 96% |
| Tiempo de implementación | −93% |
| Horas ahorradas | 190 h |
| Implementaciones automatizadas totales | Chile 380, Perú 90, Colombia 90 (total 560) |
| Implementaciones en Cyber Week | Chile 185, Perú 50, Colombia 40 (total 275) |

Efectividad por canal (solo referencia, **no se muestra en la home**):

| Canal | Chile | Perú | Colombia |
|---|---|---|---|
| Google Ads | 206/209 (99%) | 37/38 (97%) | 46/47 (98%) |
| Meta | 144/150 (slide: 97%, la fracción da 96%) | 53/55 (slide: 98%, la fracción da 96%) | 38/46 (slide: 84%, la fracción da 83%) |
| TikTok | 22/24 (92%) | 5/6 (83%) | 2/3 (67%) |

La suma de todos los canales da 553 exitosas sobre 578 intentadas = 95,7%, que redondea al 96% de la slide. Los totales 560 y 275 son sumas de los tres países, hechas al escribir el plan.

Para liderazgo se muestran solo los cuatro indicadores principales. Además, a pedido del dueño del plan, se muestra la efectividad por plataforma sumando los tres países (Google Ads 289/294, Meta 235/251, TikTok 29/33) en `FALABELLA_PLATFORM_EFFECTIVENESS`; el porcentaje se calcula en el componente con `toPercentage(successful, attempted)` (98%, 94% y 88%), así siempre coincide con la fracción. El 38/46 de Meta en Colombia se leyó de la slide; si fuera 38/45, el total de Meta da 235/250 y el porcentaje redondeado sigue siendo 94%. **Constante nueva** arriba de `HomePage`:

```tsx
const FALABELLA_RESULTS = [
  { value: "96%", label: "de efectividad en las implementaciones" },
  { value: "−93%", label: "de tiempo de implementación" },
  { value: "190 h", label: "ahorradas al equipo" },
  { value: "560", label: "implementaciones automatizadas, 275 en Cyber Week" },
];
```

El signo de `−93%` es el signo menos tipográfico (U+2212), no un guion.

3. **Bloque "Nació con Falabella"**, insertado justo después del `</div>` que cierra "Del brief a la campaña en vivo" y antes de "Más velocidad, menos riesgo":

```tsx
<div className="mt-20">
  <div className="grid grid-cols-[minmax(0,1fr)_35vw] items-center gap-12 xl:gap-16">
    <div className="min-w-0 space-y-5">
      <Image src={falabellaLogo} alt="Falabella" sizes="130px" className="h-8 w-auto" />
      <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
        Nació con Falabella
      </h3>
      <p className="text-base leading-relaxed text-foreground/75">
        La primera versión está en producción y opera la inversión de Falabella en Chile,
        Colombia y Perú. Toma las estrategias de medios aprobadas en <OssTerm /> y las despliega
        en las cuatro plataformas desde un solo flujo, sin cambiar de cuenta ni configurar cada
        campaña a mano.
      </p>
      <p className="text-sm font-semibold text-foreground/55">
        Resultados desde su salida a producción
      </p>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
        {FALABELLA_RESULTS.map((result) => (
          <div key={result.label}>
            <dt className="sr-only">{result.label}</dt>
            <dd className="font-heading text-4xl font-semibold tabular-nums text-brand">
              {result.value}
            </dd>
            <dd className="mt-1 text-sm leading-snug text-foreground/60">{result.label}</dd>
          </div>
        ))}
      </dl>
    </div>
    <div className="w-full max-w-[35vw] justify-self-end">
      <CoverageDiagramDynamic />
    </div>
  </div>

  <figure className="mt-12 overflow-hidden rounded-xl border-2 border-brand/70 bg-white shadow-sm shadow-foreground/5">
    <Image
      src={screen4Screenshot}
      alt="Captura de pantalla de la versión de Falabella con la vista de campañas de OSS"
      width={1440}
      height={781}
      sizes="(max-width: 1440px) 100vw, 1440px"
    />
  </figure>
</div>
```

4. **Quitar** la `<figure>` de la captura del bloque "Más velocidad, menos riesgo": ahora vive en el caso de Falabella. Debe quedar una sola `<figure>` en la home.

5. Ajustar el popup de OSS (`src/components/landing/oss-term.tsx`): en el segundo párrafo, reemplazar `MediaLab OS toma esas estrategias ya aprobadas en OSS y se` por `La versión de Falabella de Media Ledger toma esas estrategias ya aprobadas en OSS y se`. El resto del texto queda igual.

6. Verificar: `grep -n "<figure" src/app/page.tsx` devuelve una sola línea. Typecheck y lint como en la línea base (el import de `OssTerm` ya se usa).

**Depende de / Deja disponible:** usa `falabellaLogo`, `screen4Screenshot`, `CoverageDiagramDynamic` y `OssTerm`, todos ya importados en `src/app/page.tsx`.

**Warnings:**
- El logo de Falabella del hero tenía `priority`; en el caso de estudio **no** lleva `priority`, porque está debajo del pliegue.
- Revisar con el usuario que el logo de Falabella (`h-8 w-auto`) se ve bien proporcionado. El archivo es 246×96.
- `CoverageDiagramDynamic` usa `next/dynamic`; moverlo de lugar no cambia su carga. No cambiar ese componente.

---

### Tarea 5 — Bloque "De Falabella a todos los clientes" y capacidades
- [x] Completada

**Que hacer:**

1. **Constantes nuevas** en `src/app/page.tsx`:

```tsx
const MULTI_CLIENT_POINTS = [
  {
    Icon: DocumentTextIcon,
    title: "Brief propio",
    body: "El brief se carga dentro de la plataforma. No depende de la herramienta de planificación de cada cliente.",
  },
  {
    Icon: AdjustmentsHorizontalIcon,
    title: "Configuración por cliente",
    body: "Mercados, monedas, cuentas y nomenclatura se configuran para cada cliente, sin versiones distintas del código.",
  },
  {
    Icon: LockClosedIcon,
    title: "Datos aislados",
    body: "Cada cliente tiene sus propios datos y credenciales. Cada persona ve solo los clientes a los que tiene acceso.",
  },
  {
    Icon: BanknotesIcon,
    title: "Costo visible",
    body: "El costo de operar cada cliente se calcula todos los días, para controlar el margen de cada cuenta.",
  },
];

const MULTI_CLIENT_MILESTONES = [
  { weeks: "3–5 semanas", title: "La plataforma corre en Monks" },
  { weeks: "12–18 semanas", title: "Primer uso real" },
  { weeks: "19–28 semanas", title: "Lista para varios clientes" },
];
```

Agregar al import de `@heroicons/react/24/outline`: `DocumentTextIcon`, `AdjustmentsHorizontalIcon`, `LockClosedIcon`, `BanknotesIcon`.

2. **Bloque nuevo**, insertado justo después del bloque "Nació con Falabella" (Tarea 4) y antes de "Más velocidad, menos riesgo":

```tsx
<div className="mt-20">
  <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
    De Falabella a todos los clientes
  </h3>
  <p className="mt-3 max-w-3xl text-base leading-relaxed text-foreground/65">
    La versión para Monks parte del mismo código. El envío a las plataformas, los jobs y la
    performance se mantienen; lo que cambia es la entrada y la forma de operar varios clientes
    sobre una misma plataforma.
  </p>
  <div className="mt-8 grid grid-cols-4 gap-5">
    {MULTI_CLIENT_POINTS.map((point) => (
      <div key={point.title} className="p-5">
        <point.Icon className="h-6 w-6 text-brand" />
        <p className="mt-4 text-base font-semibold tracking-tight text-foreground">{point.title}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-foreground/60">{point.body}</p>
      </div>
    ))}
  </div>
  <div className="mt-8 grid grid-cols-3 gap-5">
    {MULTI_CLIENT_MILESTONES.map((milestone) => (
      <div
        key={milestone.title}
        className="rounded-xl border border-foreground/10 bg-white/40 px-5 py-4 backdrop-blur-sm"
      >
        <p className="font-heading text-2xl font-semibold tabular-nums text-foreground">
          {milestone.weeks}
        </p>
        <p className="mt-1 text-sm text-foreground/60">{milestone.title}</p>
      </div>
    ))}
  </div>
  <p className="mt-3 text-xs text-foreground/45">
    Duraciones estimadas desde el inicio del trabajo.
  </p>
  <div className="mt-6 flex gap-6">
    <Link
      href="/product"
      className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand"
    >
      Ver el producto
      <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
    <Link
      href="/multi-client"
      className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand"
    >
      Ver el diseño multicliente
      <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  </div>
</div>
```

Antes de escribir los `Link`, copiar el `className` exacto de los links existentes "Ver el estado de seguridad" y "Ver la hoja de ruta" del mismo archivo y usar ese, para que los cuatro links se vean iguales. El `className` de arriba es orientativo.

3. **Capacidades** (`CAPABILITIES`): reemplazar el array completo:

```tsx
const CAPABILITIES = [
  {
    Icon: ShieldCheckIcon,
    title: "Gobernanza",
    body: "Cada brief, envío y cambio queda registrado con su autor y su fecha. Las campañas nacen en pausa y se activan solo después de una revisión humana.",
  },
  {
    Icon: BoltIcon,
    title: "Velocidad operativa",
    body: `Un formulario reemplaza configurar campaña por campaña en ${MEDIA_PLATFORMS}.`,
  },
  {
    Icon: GlobeAltIcon,
    title: "Escala",
    body: "Varios clientes, mercados y monedas sobre la misma plataforma y el mismo equipo de soporte.",
  },
  {
    Icon: CheckBadgeIcon,
    title: "Consistencia",
    body: "La misma configuración y la nomenclatura de cada cliente en cada envío cortan errores de tipeo y retrabajo.",
  },
];
```

4. Verificar: typecheck y lint como en la línea base. Pedirle al usuario que mire la home completa.

**Depende de / Deja disponible:** se ubica después del bloque de la Tarea 4. Los hitos vienen de `MILESTONES` en `src/app/(hub)/product/page.tsx`: si se cambian ahí, hay que cambiarlos acá.

**Warnings:**
- Los hitos están duplicados entre la home y Producto. Es intencional (la home no importa de una página). Anotarlo en la entrada de `CLAUDE.md` (Tarea 8).
- No escribir horas, equipos ni temas contractuales: la sección Producto evita ese tipo de datos y la home sigue el mismo criterio.

---

### Tarea 6 — Seguridad y Hacia dónde va
- [x] Completada

**Que hacer:** en `src/app/page.tsx`:

1. `SECURITY_POINTS`, reemplazar el array completo:

```tsx
const SECURITY_POINTS = [
  "Tokens y credenciales de cada cliente viven en servicios seguros: no se guardan en el código ni llegan al navegador.",
  "Cada componente usa una identidad propia con los permisos mínimos para operar.",
  "Media Ledger valida datos y acciones sensibles antes de tocar las plataformas.",
  "El acceso entra con la cuenta corporativa, y cada persona ve solo los clientes a los que tiene acceso.",
];
```

2. `ROADMAP_POINTS`, cambiar solo el último ítem: de `Integración con los procesos, roles y herramientas que el equipo de Falabella ya usa.` a `Integración con los procesos, roles y herramientas que cada equipo de medios ya usa.`

3. Verificar: `grep -n "MediaLab\|Falabella" src/app/page.tsx` solo devuelve el bloque "Nació con Falabella", los textos de "De Falabella a todos los clientes" y el `alt` de la captura. Typecheck y lint como en la línea base.

**Depende de / Deja disponible:** nada.

**Warnings:** el link "Ver el estado de seguridad" lleva a `/security`, que hoy lista hallazgos de la versión de Falabella. No cambiar el link ni esa sección.

## Etapa 3 — Resto del hub y registro de la decisión

**Objetivo:** que no quede ninguna mención visible de "MediaLab OS" en el hub, salvo la del historial, y dejar la decisión registrada en `CLAUDE.md`.

### Tarea 7 — Menciones en secciones, diagramas y mockups
- [x] Completada

**Que hacer:** reemplazar `MediaLab OS` por `Media Ledger` en estos textos visibles (las líneas pueden haberse corrido; buscar el texto citado):

| Archivo | Texto a buscar | Cambio |
|---|---|---|
| `src/app/(hub)/product/page.tsx` | `La versión de MediaLab OS para Monks` | `La versión de Media Ledger para Monks` |
| `src/app/(hub)/multi-client/page.tsx` | `entran directo a la app MediaLab OS` | `entran directo a la app Media Ledger` |
| `src/app/(hub)/knowledge/page.tsx` | `MediaLab OS centraliza resultados` | `Media Ledger centraliza resultados` |
| `src/lib/multi-client/multi-client-diagrams.ts` | `App MediaLab OS · equipos` | `App Media Ledger · equipos` |
| `src/lib/multi-client/multi-client-diagrams.ts` | `a la app MediaLab OS, eligen` | `a la app Media Ledger, eligen` |
| `src/lib/multi-client/multi-client-diagrams.ts` | `Base de la app MediaLab OS` | `Base de la app Media Ledger` |
| `src/components/architecture/architecture-diagram.tsx` | `aloja la UI de MediaLab OS` | `aloja la UI de Media Ledger` |
| `src/components/architecture/architecture-diagram.tsx` | `acceden a MediaLab OS desde el navegador` | `acceden a Media Ledger desde el navegador` |
| `src/components/knowledge/teams-alert-mockup.tsx` | `MediaLab OS` (3 apariciones) | `Media Ledger` |
| `src/components/knowledge/email-alert-mockup.tsx` | `MediaLab OS` (2 apariciones) | `Media Ledger` |

**No cambiar:**

- La dirección de remitente `alertas@medialab-os.cl` del mockup de mail. Queda como está por decisión del dueño del plan.

- `src/lib/architecture/architecture-history.ts`: es un historial de cambios con fecha. La entrada `2026-07-01-gke-ui` describe una decisión tomada cuando el producto se llamaba MediaLab OS.
- El comentario `// Lane A — UI MediaLab OS ...` en `architecture-diagram.tsx`: es un comentario existente fuera del alcance.
- Ids, keys, nombres de archivos, variables de entorno y colecciones de Firestore.

Verificar: `grep -rn "MediaLab OS" src` solo devuelve `architecture-history.ts` y el comentario `// Lane A` de `architecture-diagram.tsx`. Typecheck y lint como en la línea base. Correr la prueba de humo.

**Depende de / Deja disponible:** nada.

**Warnings:** reemplazar solo texto visible. Un reemplazo global con `sed` podría tocar keys o ids que no deben cambiar; hacerlo archivo por archivo.

---

### Tarea 8 — Registrar la decisión en `CLAUDE.md`
- [x] Completada

**Que hacer:**

1. Cambiar el título `# Medialab OS Hub — CLAUDE.md` por `# Media Ledger Hub — CLAUDE.md`.
2. En "Sobre el proyecto", reemplazar el primer párrafo por: `Plataforma de documentación de Media Ledger (antes MediaLab OS), la plataforma de Monks que automatiza el despliegue de campañas de medios. Nació con Falabella y su versión multicliente apunta a todos los clientes de medios de Monks. El hub centraliza cómo funciona, sus decisiones de diseño y su estado actual.`
3. Agregar al final de "Decisiones":

```markdown
- **2026-12-03** — Rebranding de MediaLab OS a Media Ledger ("ledger" = libro mayor: registro ordenado y permanente de cada movimiento). Wordmark `MEDIA<i>Ledger</i>` centralizado en `BrandWordmark` (`src/components/layout/brand-wordmark.tsx`), usado por `NavBar` y `HeroBrand`. Títulos `<Sección> — Media Ledger Hub`. La home se reescribió para liderazgo interno de Monks: plataforma de Monks, card "Por qué Ledger" (`LedgerDefinition`), pasos genéricos (Brief → Despliegue → Datos → Monitoreo), Falabella como caso de estudio ("Nació con Falabella": logo, resultados de producción en `FALABELLA_RESULTS` —96% de efectividad, −93% de tiempo de implementación, 190 h ahorradas, 560 implementaciones automatizadas—, `CoverageDiagram`, captura y `OssTerm`), bloque "De Falabella a todos los clientes" con los hitos de Producto (duplicados a propósito: si cambian en Producto, actualizar la home) y capacidades con Gobernanza primero. El hero muestra solo el logo de Monks. `architecture-history.ts` conserva "MediaLab OS" por ser historial. Repo, `package.json`, README, ids y env vars no cambian.
```

**Depende de / Deja disponible:** nombres de las Tareas 1, 3, 4 y 5.

**Warnings:** no tocar el resto de las entradas de Decisiones; las anteriores hablan de MediaLab OS y quedan así porque son historial.

## Notas finales

- **Orden:** Etapa 1 → Etapa 2 (Tareas 3, 4, 5 y 6 en orden, porque cada bloque se ubica respecto del anterior) → Etapa 3.
- **Al cerrar cada tarea:** typecheck pasa, lint igual a la línea base, y el usuario revisa en el browser lo que cambió.
- **Revertir:** todo el trabajo queda en la rama `media-ledger-branding` sin commits del ejecutor; el usuario decide qué conservar.
- **Fuera de alcance:**
  - Nombre del repo y de la carpeta, `package.json` y `README.md`.
  - Contenido de las secciones Seguridad y Arquitectura, que describen la versión de Falabella.
  - Alertas por Teams en Conocimiento contra Slack y Gmail en la versión Monks (diferencia ya conocida).
  - Revisión legal de la marca "Ledger" (ver la nota sobre la marca de billeteras cripto).
