import { Skeleton } from "@components/ui/skeleton";

interface SettingsTabTitleGroupProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export function SettingsTabTitleGroup({ title, subtitle, className }: SettingsTabTitleGroupProps) {
  return (
    <div className={className}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

export function SettingsTabTitleGroupSkeleton({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Skeleton className="h-6 w-28" />
      <Skeleton className="mt-1 h-4 w-56" />
    </div>
  );
}
