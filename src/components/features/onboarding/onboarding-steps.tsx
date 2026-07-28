interface OnboardingStepsProps {
  total: number;
  completed: number;
}

export function OnboardingSteps({ total, completed }: OnboardingStepsProps) {
  return (
    <div className="mb-6 flex items-center justify-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 w-8 rounded-full ${i < completed ? "bg-primary" : "bg-border"}`}
        />
      ))}
    </div>
  );
}
