"use client";

import { ArrowLeftIcon } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@components/ui/button";

interface GoBackButtonProps {
  label: string;
}

export function GoBackButton({ label }: GoBackButtonProps) {
  const router = useRouter();
  return (
    <Button variant="outline" onClick={() => router.back()}>
      <ArrowLeftIcon className="size-4" />
      {label}
    </Button>
  );
}
