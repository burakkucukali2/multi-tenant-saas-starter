import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";

type ThemeTestPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: ThemeTestPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "themeCheckPage" });
}

export default function ThemeTestPage() {
  return (
    <div className="p-10 space-y-12">
      {/* HEADER */}
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Theme System Test</h1>
        <p className="text-muted-foreground">Full design token verification page</p>
      </div>

      {/* CORE COLORS */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Core Colors</h2>

        <div className="grid grid-cols-4 gap-4">
          <div className="bg-background border p-6 rounded-lg">background</div>
          <div className="bg-card border p-6 rounded-lg">card</div>
          <div className="bg-muted p-6 rounded-lg">muted</div>
          <div className="bg-accent p-6 rounded-lg">accent</div>
        </div>

        <div className="flex gap-4">
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md">
            primary
          </button>
          <button className="bg-secondary text-secondary-foreground px-4 py-2 rounded-md">
            secondary
          </button>
          <button className="bg-destructive text-destructive-foreground px-4 py-2 rounded-md">
            destructive
          </button>
        </div>
      </section>

      {/* SEMANTIC COLORS */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Semantic Colors</h2>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-success text-success-foreground p-6 rounded-lg">success</div>
          <div className="bg-warning text-warning-foreground p-6 rounded-lg">warning</div>
          <div className="bg-info text-info-foreground p-6 rounded-lg">info</div>
        </div>
      </section>

      {/* CHART COLORS (Tailwind mapped) */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Chart Colors</h2>

        <div className="flex gap-4">
          <div className="w-20 h-20 rounded-md bg-chart-1" />
          <div className="w-20 h-20 rounded-md bg-chart-2" />
          <div className="w-20 h-20 rounded-md bg-chart-3" />
          <div className="w-20 h-20 rounded-md bg-chart-4" />
          <div className="w-20 h-20 rounded-md bg-chart-5" />
        </div>
      </section>

      {/* SIDEBAR TOKENS */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Sidebar Tokens</h2>

        <div className="bg-sidebar text-sidebar-foreground border border-sidebar-border p-6 rounded-lg">
          Sidebar container
        </div>

        <div className="flex gap-4">
          <button className="bg-sidebar-primary text-sidebar-primary-foreground px-4 py-2 rounded-md">
            Sidebar Primary
          </button>

          <button className="bg-sidebar-accent text-sidebar-accent-foreground px-4 py-2 rounded-md">
            Sidebar Accent
          </button>
        </div>
      </section>

      {/* LAYOUT */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Layout Utilities</h2>

        <div className="flex gap-6 items-start">
          <div className="w-sidebar bg-muted p-4 rounded-md">w-sidebar</div>

          <div className="max-w-container bg-muted p-4 rounded-md">max-w-container</div>

          <div className="h-header bg-muted p-4 rounded-md flex items-center">h-header</div>
        </div>
      </section>

      {/* Z INDEX */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Z Index Utilities</h2>

        <div className="relative h-40 border rounded-md">
          <div className="absolute left-4 top-4 bg-primary text-white p-3 rounded-md z-dropdown">
            dropdown
          </div>

          <div className="absolute left-12 top-12 bg-secondary text-white p-3 rounded-md z-modal">
            modal
          </div>

          <div className="absolute left-20 top-20 bg-accent p-3 rounded-md z-tooltip">tooltip</div>
        </div>
      </section>

      {/* DARK MODE */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Dark Mode Test</h2>

        <p className="text-muted-foreground">Run this in console:</p>

        <code className="bg-muted px-3 py-2 rounded-md block">
          {`document.documentElement.classList.toggle("dark")`}
        </code>
      </section>
    </div>
  );
}
