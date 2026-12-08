import { PublicCasePage } from "@/domains/sanction-cases/components/public-case-page";

export default function PublicDefensePage({ params }: PageProps<"/expedientes/[token]/descargos">) {
  return <PublicCasePage params={params} form="defense" />;
}
