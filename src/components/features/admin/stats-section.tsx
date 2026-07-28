import { StatCard } from "@components/features/admin/stat-card";
import type { StatItem } from "@components/features/admin/types";

interface StatsSectionProps {
  items: StatItem[];
  className?: string;
}

export function StatsSection({ items, className }: StatsSectionProps) {
  return (
    <div className={className}>
      {items.map(item => (
        <StatCard
          key={item.id}
          title={item.title}
          value={item.value}
          icon={item.icon}
          description={item.description}
        />
      ))}
    </div>
  );
}
