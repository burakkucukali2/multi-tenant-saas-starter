import { ICON_VARIANT_CONFIG, type IconVariant } from "./invite-card.config";

export interface InviteCardProps {
  icon: IconVariant;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function InviteCard({ icon, title, description, action }: InviteCardProps) {
  const { containerClass, icon: iconElement } = ICON_VARIANT_CONFIG[icon];

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6 rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="flex justify-center">
          <div className={`flex size-12 items-center justify-center rounded-full ${containerClass}`}>
            {iconElement}
          </div>
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-semibold">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {action && <div>{action}</div>}
      </div>
    </div>
  );
}
