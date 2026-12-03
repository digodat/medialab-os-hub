# Medialab OS Hub

Plataforma de documentación para una herramienta interna de Medialab. Es un hub
centralizado donde el equipo consulta cómo funciona la herramienta, sus
decisiones de diseño y su estado actual.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 + tw-animate-css
- shadcn/ui (style: base-nova, base: Base UI)
- @base-ui/react, @heroicons/react, lucide-react
- @xyflow/react (React Flow) para diagramas interactivos
- Recharts para gráficos

## Desarrollo

```bash
npm install
npm run dev
```

La app corre en [http://localhost:3000](http://localhost:3000). Está pensada
solo para escritorio (>= 1100px); por debajo se muestra un overlay.

## Deploy (Cloud Run)

La app se deploya en Cloud Run (igual que sentimeli). Tener en cuenta:

- El project ID se infiere del runtime de Cloud Run; no configurar variables de
  proyecto.
  `roles/datastore.user`).
- La identidad de usuario llega vía IAP en el header
  `x-goog-authenticated-user-email`.
