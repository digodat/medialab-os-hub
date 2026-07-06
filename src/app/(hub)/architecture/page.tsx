import { ArchitectureDiagramDynamic } from "@/components/architecture/architecture-diagram-dynamic";

export const metadata = {
  title: "Arquitectura — Medialab OS Hub",
};

export default function ArchitecturePage() {
  return (
    <div className="pt-3 pb-16">
      <ArchitectureDiagramDynamic />
    </div>
  );
}
