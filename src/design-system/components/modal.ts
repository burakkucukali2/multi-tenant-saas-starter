export const modalOverlayClass =
  "fixed inset-0 isolate z-modal bg-black/40 duration-[var(--duration-fast)] supports-backdrop-filter:backdrop-blur-[2px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0";

export const modalContentClass =
  "fixed top-1/2 left-1/2 z-modal grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border border-border/60 bg-card p-4 text-sm shadow-lg ring-1 ring-border/40 duration-[var(--duration-fast)] outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95";

export const modalHeaderClass = "flex flex-col gap-2";

export const modalFooterClass =
  "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t border-border/60 bg-muted/40 p-4 sm:flex-row sm:justify-end";

export const modalTitleClass = "text-base leading-none font-semibold tracking-tight";

export const modalDescriptionClass =
  "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground";
