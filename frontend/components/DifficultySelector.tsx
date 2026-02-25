"use client";

type Difficulty = { id: string; difficulty: string; points: number; maxHints: number };

type Props = {
  difficulties: Difficulty[];
  selected: string | null;
  onSelect: (difficulty: string, variantId: string) => void;
};

function pillClass(d: string, selected: boolean): string {
  const base = "inline-flex items-center rounded-lg border px-4 py-2.5 text-sm font-medium transition-all";
  const lower = d.toLowerCase();
  const easy = "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20";
  const med = "border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20";
  const hard = "border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20";
  const neutral = "border-white/10 bg-white/5 text-text-secondary hover:bg-white/10 hover:text-text-primary";
  let variant = neutral;
  if (lower === "easy") variant = easy;
  else if (lower === "medium") variant = med;
  else if (lower === "hard") variant = hard;
  const selectedRing = selected ? "ring-2 ring-accent ring-offset-2 ring-offset-surface" : "";
  return `${base} ${variant} ${selectedRing}`;
}

export function DifficultySelector({ difficulties, selected, onSelect }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-text-secondary">Choose difficulty</p>
      <div className="flex flex-wrap gap-3">
        {difficulties.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => onSelect(d.difficulty, d.id)}
            className={pillClass(d.difficulty, selected === d.difficulty)}
          >
            <span className="font-medium">{d.difficulty}</span>
            <span className="ml-2 text-xs opacity-80">
              {d.points} pts · {d.maxHints} hints
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
