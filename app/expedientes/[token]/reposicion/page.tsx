import { PublicCasePage } from "@/domains/sanction-cases/components/public-case-page";

export default function PublicAppealPage({ params }: PageProps<"/expedientes/[token]/reposicion">) {
  return <PublicCasePage params={params} form="appeal" />;
}
