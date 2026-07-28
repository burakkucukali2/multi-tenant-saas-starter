import { cn } from "@lib/utils";

export type SidebarNavRowVisualState = "active" | "inactive" | "placeholder";

export function sidebarNavItemClassName(
  open: boolean,
  state: SidebarNavRowVisualState
): string {
  const layout = cn(
    "flex w-full min-w-0 items-center rounded-lg py-1.5 text-sm font-medium outline-none transition-[color,box-shadow,background-color,border-color] duration-150",
    open ? "gap-2.5 px-2" : "justify-center px-0"
  );

  if (state === "placeholder") {
    return cn(
      layout,
      "cursor-not-allowed text-muted-foreground/80 opacity-60"
    );
  }

  if (state === "active") {
    return cn(
      layout,
      "cursor-default select-none overflow-hidden font-medium text-sidebar-accent-foreground",
      "border border-sidebar-border/50 bg-sidebar-accent",
      "shadow-[inset_4px_0_0_0_var(--color-sidebar-primary)]",
      !open && "border-0 shadow-none ring-2 ring-inset ring-sidebar-primary"
    );
  }

  return cn(
    layout,
    "cursor-pointer text-sidebar-foreground/65",
    "hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
    "focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
  );
}
