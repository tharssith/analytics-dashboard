import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ResultsView } from "@/components/results/ResultsView";
import { getSharedBrief } from "@/lib/share-store";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ token: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { token } = await params;
  const { brief } = await getSharedBrief(token);
  if (!brief) {
    return { title: "Results", robots: { index: false, follow: false } };
  }
  return {
    title: `${brief.model.filename} results`,
    description: brief.model.outcome.headline,
    robots: { index: false, follow: false },
  };
}

export default async function SharedResultsPage({ params }: PageProps) {
  const { token } = await params;
  const { brief } = await getSharedBrief(token);
  if (!brief) notFound();
  return <ResultsView brief={brief} />;
}
