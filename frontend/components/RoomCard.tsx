import Link from "next/link";

type Props = {
  slug: string;
  title: string;
  description: string;
  vulnerabilityType: string;
  completed?: boolean;
  difficulties: { difficulty: string; points: number }[];
};

function difficultyPillClass(d: string): string {
  const lower = d.toLowerCase();
  if (lower === "easy") return "pill-easy";
  if (lower === "medium" || lower === "medium") return "pill-medium";
  if (lower === "hard") return "pill-hard";
  return "bg-white/10 text-text-secondary border border-white/10";
}

export function RoomCard({ slug, title, description, vulnerabilityType, completed, difficulties }: Props) {
  return (
    <Link href={`/rooms/${slug}`} className="group block">
      <div className="card h-full transition-all duration-200 group-hover:border-white/15 group-hover:shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-text-primary group-hover:text-accent transition-colors">
              {title}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-text-secondary">
              {description}
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-wider text-text-secondary/80">
              {vulnerabilityType}
            </p>
          </div>
          {completed && (
            <span className="shrink-0 rounded-full bg-secondary-accent/20 px-2.5 py-1 text-xs font-medium text-secondary-accent">
              Done
            </span>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {difficulties.map((d) => (
            <span
              key={d.difficulty}
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${difficultyPillClass(d.difficulty)}`}
            >
              {d.difficulty} · {d.points} pts
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
