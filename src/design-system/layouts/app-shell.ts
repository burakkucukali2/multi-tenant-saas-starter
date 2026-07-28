export const appShellRootClass = "flex h-screen bg-background";

export const appShellMainClass = "flex min-w-0 flex-1 flex-col overflow-hidden";

export const appShellSidebar = {
  containerClassName:
    "fixed inset-y-0 left-0 z-overlay flex shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar shadow-xs transition-all duration-[var(--duration-normal)] ease-[var(--ease-emphasized)] md:static md:z-fixed md:h-full",
  openClassName: "w-sidebar translate-x-0",
  closedClassName: "-translate-x-full md:w-12 md:translate-x-0",
  overlayClassName: "fixed inset-0 z-fixed bg-black/30 backdrop-blur-[1px] md:hidden",
} as const;

export const appShellMobileHeaderClass =
  "flex h-header shrink-0 items-center border-b border-border/60 bg-background/80 px-3 backdrop-blur-sm md:hidden";
