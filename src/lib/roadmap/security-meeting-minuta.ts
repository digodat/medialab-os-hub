import { SECURITY_MEETING_LABEL } from "@/lib/roadmap/roadmap-data";

export type SecurityMeetingTable = {
  headers: string[];
  rows: string[][];
};

export type SecurityMeetingSection = {
  title: string;
  intro?: string;
  bullets?: string[];
  table?: SecurityMeetingTable;
};

export type SecurityMeetingMinuta = {
  title: string;
  subtitle: string;
  dateLabel: string;
  author: string;
  intro: string;
  tldr: string[];
  sections: SecurityMeetingSection[];
  closing: string;
};

export const SECURITY_MEETING_MINUTA: SecurityMeetingMinuta = {
  title: SECURITY_MEETING_LABEL,
  subtitle: "Roadmap de Seguridad e Implementación de Media Lab OS",
  dateLabel: "1 de julio de 2026",
  author: "Renata Díaz Álvarez",
  intro:
    "Hola a todos,\n\nComparto la minuta de la sesión sobre el Roadmap de Seguridad e Implementación de Media Lab OS. El foco de esta semana es desbloquear los prerrequisitos antes de abrir el ticket en Cerbero, dado que el SLA de revisión es de ~30 días y cualquier gap técnico retiene el flujo.",
  tldr: [
    "Ruta crítica: Cerbero (SLA 30 días) es mandatorio para ir a producción. Gatilla 3 revisiones paralelas: Código, Arquitectura y Ethical Hacking.",
    "Riesgo #1: Abrir el ticket sin ambientes levantados ni assessments pre-completados → bloqueo garantizado.",
    'Decisión pendiente: Nodo de alojamiento del proyecto (¿"Medios Digitales" u otro?) — owner: Fabián.',
    "Compromiso: Cerrar prerrequisitos esta semana para abrir Cerbero la próxima.",
  ],
  sections: [
    {
      title: "1. Contexto — Proceso Formal (Cerbero)",
      intro:
        "Cerbero es la plataforma de Seguridad Corporativa que habilita el paso a operación. Al registrar el proyecto y declarar el 100% de los componentes tecnológicos, se activan automáticamente 3 frentes de revisión, independientes y en paralelo:",
      table: {
        headers: ["", "Alcance"],
        rows: [
          ["Código", "Análisis de vulnerabilidades y dependencias"],
          ["Arquitectura", "Infraestructura y flujos de datos"],
          ["Ethical Hacking", "Pruebas de penetración"],
        ],
      },
    },
    {
      title: "2. Prerrequisitos — ANTES de cargar a Cerbero",
      intro: "Ejecución obligatoria esta semana:",
      table: {
        headers: ["", "Tarea", "Owner"],
        rows: [
          [
            "2.1",
            "Levantar ambiente productivo e infraestructura en GCP",
            "Francisco Javier Lenatz",
          ],
          [
            "2.2",
            'Definir nodo de alojamiento del proyecto (¿Medios Digitales?)',
            "Fabian Isaias Muñoz Millahual",
          ],
          [
            "2.3",
            "Incorporar herramientas de seguridad al código (SAST/DAST, control de dependencias, análisis de contenedores) según doc del equipo de Seguridad",
            "Alejo Calvi",
          ],
        ],
      },
    },
    {
      title: "3. Lineamientos al momento de cargar el proyecto",
      intro: "Cuando abramos el ticket, el equipo a cargo debe garantizar:",
      bullets: [
        "Declaración total de componentes — APIs, bases de datos, funciones, servicios; sin omisiones. Cualquier componente no declarado invalida la revisión.",
        "Aclaración de uso de IA — Dejar explícito que la lógica de IA opera sobre el propio sistema/proceso, no sobre datos sensibles de clientes. Esto evita escalamientos innecesarios en la revisión.",
        "Trazabilidad de los 3 frentes — Monitorear la activación de Código, Arquitectura y Ethical Hacking en paralelo.",
        "Seguridad de integraciones — Mecanismos de protección de APIs (keys, tokens), WAF y flujos intermedios se analizan post-aprovisionamiento del ticket, no antes.",
        "Gobierno del delta — Cambios futuros: si los componentes se mantienen, se reutiliza lo aprobado y solo se analiza el delta. Si algún componente cambia, notificación proactiva para reactivar a los equipos a tiempo.",
      ],
    },
    {
      title: "4. Próximos pasos",
      bullets: [
        "Esta semana: cerrar tareas 2.1, 2.2 y 2.3.",
        "Semana siguiente: apertura del ticket en Cerbero + kickoff de los 3 frentes de revisión.",
        "Seguimiento: status semanal en el Chat de esta iniciativa hasta cierre de la revisión.",
      ],
    },
  ],
  closing: "Quedo atenta a comentarios.\n\nSaludos,",
};
