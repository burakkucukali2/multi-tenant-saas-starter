interface WorkspaceAvatarProps {
  readonly initial: string;
  readonly name: string;
  readonly collapsed?: boolean;
}

export function WorkspaceAvatar({ initial, name, collapsed = false }: WorkspaceAvatarProps) {
  return (
    <div
      className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
      aria-hidden={!collapsed}
      title={collapsed ? name : undefined}
    >
      {initial}
    </div>
  );
}
