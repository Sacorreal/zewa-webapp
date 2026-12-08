import { PublicCasePage } from "@/domains/sanction-cases/components/public-case-page";

export default function PublicCaseStatusPage({ params }: PageProps<"/expedientes/[token]">) {
  return <PublicCasePage params={params} />;
}
