const SKELETON_CARD_KEYS = ["plan-a", "plan-b", "plan-c"] as const;

export function PricingSectionFallback() {
  return (
    <section id="pricing" className="relative py-24 sm:py-32" aria-busy="true">
      <div className="mx-auto max-w-container px-4 sm:px-6">
        <div className="mb-12 space-y-4 text-center">
          <div className="mx-auto h-7 w-32 animate-pulse rounded-full bg-muted/50" />
          <div className="mx-auto h-10 w-2/3 max-w-lg animate-pulse rounded-lg bg-muted/40" />
          <div className="mx-auto h-16 w-full max-w-lg animate-pulse rounded-lg bg-muted/30" />
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {SKELETON_CARD_KEYS.map((key) => (
            <div key={key} className="h-96 animate-pulse rounded-2xl bg-muted/30" />
          ))}
        </div>
      </div>
    </section>
  );
}
