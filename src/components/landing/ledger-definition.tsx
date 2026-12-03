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
