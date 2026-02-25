import { LabPlayClient } from "@/components/LabPlayClient";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ difficulty?: string }>;
};

export default async function LabPlayPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { difficulty } = await searchParams;
  return <LabPlayClient slug={slug} difficulty={difficulty ?? undefined} />;
}
