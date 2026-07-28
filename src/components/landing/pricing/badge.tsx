interface BadgeProps {
  label: string;
}

export function Badge({ label }: BadgeProps) {
  return (
    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
      <span className="rounded-full bg-foreground px-3 py-0.5 text-xs font-semibold text-background ring-2 ring-background">
        {label}
      </span>
    </div>
  );
}
