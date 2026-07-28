export function getContactSalesUrl(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_CONTACT_SALES_URL;
  if (typeof raw !== "string") {
    return undefined;
  }
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}
