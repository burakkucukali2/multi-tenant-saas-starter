import { cn } from "@lib/utils";

type SectionHeadingProps = {
  title: string;
  className?: string;
};

export function SectionHeading({ title, className }: SectionHeadingProps) {
  return (
    <h2 className={cn("text-base font-semibold tracking-tight text-foreground", className)}>
      {title}
    </h2>
  );
}
