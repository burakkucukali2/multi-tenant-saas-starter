type OverviewSectionHeadingProps = {
  title: string;
  description?: string;
};

export function OverviewSectionHeading({ title, description }: OverviewSectionHeadingProps) {
  return (
    <div className="space-y-1">
      <h2 className="text-sm font-semibold tracking-tight text-foreground">{title}</h2>
      {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
    </div>
  );
}
