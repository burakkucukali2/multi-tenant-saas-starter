import { cn } from "@lib/utils";
import {
  permissionGroupClass,
  permissionRowClass,
  permissionRoleBadgeClass,
  settingsContentClass,
  settingsNavGroupLabelClass,
  settingsNavListClass,
  settingsSidebarClass,
} from "@design-system/index";

export type SettingsExampleLabels = {
  workspaceGroup: string;
  general: string;
  members: string;
  billing: string;
  permissionsTitle: string;
  permissionName: string;
  roleLabel: string;
};

type SettingsExampleProps = {
  labels: SettingsExampleLabels;
  className?: string;
};

export function SettingsExample({ labels, className }: SettingsExampleProps) {
  const navItems = [labels.general, labels.members, labels.billing];

  return (
    <div className={cn("flex min-h-[320px] rounded-xl border border-border/60 bg-background", className)}>
      <aside className={cn(settingsSidebarClass, "relative md:static")}>
        <nav className="flex-1 overflow-y-auto p-2 pt-3 space-y-4">
          <div>
            <p className={settingsNavGroupLabelClass}>{labels.workspaceGroup}</p>
            <ul className={settingsNavListClass}>
              {navItems.map((item) => (
                <li key={item}>
                  <span className="flex rounded-lg px-2 py-1.5 text-sm text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </aside>
      <div className={settingsContentClass}>
        <h2 className="text-base font-semibold tracking-tight">{labels.permissionsTitle}</h2>
        <div className={cn(permissionGroupClass, "mt-4")}>
          <div className={permissionRowClass}>
            <span>{labels.permissionName}</span>
            <span className={permissionRoleBadgeClass}>{labels.roleLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
