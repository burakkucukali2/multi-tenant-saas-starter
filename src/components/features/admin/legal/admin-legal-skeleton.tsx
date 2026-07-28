import { Skeleton } from "@components/ui/skeleton";

function EditorCardSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="space-y-1">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-8 w-14 rounded-md" />
      </div>
      <Skeleton className="h-40 w-full rounded-md" />
    </div>
  );
}

function SectionSkeleton() {
  return (
    <section className="space-y-4">
      <Skeleton className="h-6 w-32" />
      <div className="grid gap-6 lg:grid-cols-2">
        <EditorCardSkeleton />
        <EditorCardSkeleton />
        <EditorCardSkeleton />
        <EditorCardSkeleton />
      </div>
    </section>
  );
}

export function AdminLegalSkeleton() {
  return (
    <div className="space-y-8">
      <SectionSkeleton />
      <SectionSkeleton />
    </div>
  );
}
