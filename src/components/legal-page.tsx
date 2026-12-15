import type { LegalDoc } from "@/content/legal";
import { Container } from "./ui";

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <section className="py-16" lang="es">
      <Container className="max-w-[760px]">
        <h1 className="text-3xl font-bold tracking-[-0.025em]">{doc.title}</h1>
        <p className="mt-2 text-sm text-tinta-suave">{doc.draft ? `Borrador para la demo del MVP · ${doc.updated}` : `Última actualización: ${doc.updated}`}</p>
        {doc.sections.map((s, i) => (
          <div key={i} className="mt-8 flex flex-col gap-4 text-base leading-relaxed text-tinta-suave">
            {s.heading && <h2 className="text-lg font-semibold text-tinta">{s.heading}</h2>}
            {s.body.map((b, j) => <p key={j}>{b}</p>)}
          </div>
        ))}
      </Container>
    </section>
  );
}
