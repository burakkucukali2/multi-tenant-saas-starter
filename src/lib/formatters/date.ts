type FormatDateOptions = Intl.DateTimeFormatOptions;

export function formatDate(
  iso: string,
  locale: string = "en-US",
  options?: FormatDateOptions
): string {
  const defaultOptions: FormatDateOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  };

  return new Date(iso).toLocaleDateString(locale, options ?? defaultOptions);
}
