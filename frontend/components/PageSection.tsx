"use client";

type Props = {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  animate?: boolean;
};

export function PageSection({ title, subtitle, icon, children, className = "", animate }: Props) {
  return (
    <section
      className={`space-y-4 ${animate ? "animate-fade-in-up animation-fill-both" : ""} ${className}`}
    >
      <div className="flex items-start gap-3">
        {icon && (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-surface-elevated text-accent">
            {icon}
          </span>
        )}
        <div>
          <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-text-secondary">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}
