"use client";

import { useState } from "react";

import { Button } from "@components/ui/button";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "");

interface StripeSetupPaymentFormProps {
  clientSecret: string;
  onComplete: (setupIntentId: string) => Promise<void>;
  onCancel: () => void;
}

function SetupPaymentForm({ onComplete, onCancel }: StripeSetupPaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const t = useTranslations("settings.billing.paymentMethods");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!stripe || !elements) return;
    setSubmitting(true);
    try {
      const result = await stripe.confirmSetup({
        elements,
        redirect: "if_required",
        confirmParams: {
          return_url: window.location.href,
        },
      });
      if (result.error) return;
      const setupIntentId = result.setupIntent?.id;
      if (setupIntentId) {
        await onComplete(setupIntentId);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border bg-muted/20 p-4">
        <PaymentElement options={{ layout: "tabs" }} />
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel} disabled={submitting}>
          {t("cancel")}
        </Button>
        <Button onClick={handleSubmit} disabled={submitting || !stripe || !elements}>
          {submitting ? <LoaderCircleIcon className="size-4 animate-spin" /> : t("saveCard")}
        </Button>
      </div>
    </div>
  );
}

export function StripeSetupPaymentForm(props: StripeSetupPaymentFormProps) {
  if (!props.clientSecret) {
    return null;
  }

  return (
    <Elements stripe={stripePromise} options={{ clientSecret: props.clientSecret }}>
      <SetupPaymentForm {...props} />
    </Elements>
  );
}
