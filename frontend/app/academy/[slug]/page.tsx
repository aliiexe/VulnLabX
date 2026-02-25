import Link from "next/link";
import { AcademyArticleClient } from "@/components/AcademyArticleClient";

type Props = { params: Promise<{ slug: string }> };

export default async function AcademyArticlePage({ params }: Props) {
  const { slug } = await params;
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link href="/academy" className="text-sm text-text-secondary hover:text-accent">← Academy</Link>
      <AcademyArticleClient slug={slug} />
    </div>
  );
}
