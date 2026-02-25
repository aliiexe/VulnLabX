import { PageSection } from "@/components/PageSection";
import { IconTrophy } from "@/components/Icons";

export default function RankingPage() {
  return (
    <div className="space-y-10">
      <PageSection
        title="Leaderboard"
        subtitle="Points and rankings"
        icon={<IconTrophy />}
        animate
      >
        <div className="card">
          <p className="text-text-secondary">Leaderboard coming soon. Complete labs to earn points and climb the ranks.</p>
        </div>
      </PageSection>
    </div>
  );
}
