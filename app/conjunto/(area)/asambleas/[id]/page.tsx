import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { AssemblyDetail } from "@/domains/assemblies/components/assembly-detail";
import { getAssembly } from "@/domains/assemblies/services/assemblies.actions";

export const metadata: Metadata = { title: "Expediente de asamblea" };

export default function AssemblyPage({ params }: PageProps<"/conjunto/asambleas/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <AssemblyContent params={params} />
    </Suspense>
  );
}

async function AssemblyContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const assembly = await getAssembly(id);
  if (!assembly) notFound();
  return <AssemblyDetail assembly={assembly} />;
}
