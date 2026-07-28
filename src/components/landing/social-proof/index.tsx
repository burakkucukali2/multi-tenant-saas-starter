import { STACK_LOGOS } from "@components/landing/social-proof/constants";
import { SocialProofPlatforms } from "@components/landing/social-proof/social-proof-platforms";
import { type SocialProofLogoItem } from "@components/landing/social-proof/types";
import { getTranslations } from "next-intl/server";

type TestimonialKey = "sarah" | "marcus" | "priya";
const TESTIMONIAL_KEYS: TestimonialKey[] = ["sarah", "marcus", "priya"];

export async function SocialProofSection() {
  const t = await getTranslations("socialProof");

  const stackLogos: SocialProofLogoItem[] = STACK_LOGOS.map(entry => ({
    id: entry.id,
    logoName: entry.logoName,
    width: entry.width,
    height: entry.height,
    logoClassName: entry.logoClassName,
    alt: t(`stackLogoAlts.${entry.id}`),
  }));

  return (
    <section id="testimonials" className="border-y border-border bg-muted/30 py-24">
      <div className="mx-auto max-w-container px-6">
        <div className="mb-20 text-center">
          <p
            id="social-proof-stack-label"
            className="mb-8 text-base font-semibold uppercase tracking-wide text-foreground/90 md:mb-11 md:text-lg lg:text-xl dark:text-foreground"
          >
            {t("builtOn")}
          </p>
          <div
            aria-labelledby="social-proof-stack-label"
            className="mx-auto max-w-5xl rounded-4xl border border-border/50 bg-background/40 px-8 py-11 shadow-sm ring-1 ring-border/30 backdrop-blur-sm dark:bg-muted dark:ring-border/50 md:px-14 md:py-14"
            role="region"
          >
            <SocialProofPlatforms logos={stackLogos} />
          </div>
        </div>

        <div className="mb-12 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {t("lovedBy")}
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIAL_KEYS.map(key => (
            <div
              key={key}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6"
            >
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg
                    key={i}
                    className="size-3.5 fill-foreground"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                &ldquo;{t(`testimonials.${key}.quote`)}&rdquo;
              </p>
              <div className="flex items-center gap-3 border-t border-border pt-4">
                <div className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
                  {t(`testimonials.${key}.author`)
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")}
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    {t(`testimonials.${key}.author`)}
                  </p>
                  <p className="text-xs text-muted-foreground">{t(`testimonials.${key}.role`)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
