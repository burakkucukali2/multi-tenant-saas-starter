import { AuthLayout } from "@components/layout/auth/auth-layout";
import { Button } from "@components/ui/button";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getProfileStatusAction } from "@modules/auth/auth.actions";
import { Link } from "@/i18n/navigation";
import { Trash2Icon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

type DeletedPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: DeletedPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "deleted" });
}

export default async function DeletedPage() {
  const { status } = await getProfileStatusAction();
  if (status !== "deleted") {
    if (status === "banned") redirect("/banned");
    redirect("/login");
  }

  const t = await getTranslations("auth.deleted");

  return (
    <AuthLayout maxWidth="sm">
      <div className="flex flex-col items-center gap-6 rounded-xl border border-border bg-background p-8 text-center shadow-sm">
        <div className="flex size-14 items-center justify-center rounded-full bg-amber-500/10">
          <Trash2Icon className="size-7 text-amber-600" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-semibold tracking-tight">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
          <p className="text-sm text-muted-foreground">{t("contactSupport")}</p>
        </div>

        <div className="flex w-full flex-col gap-2">
          <Button asChild variant="outline" size="lg" className="w-full">
            <Link href="/login">{t("backToSignIn")}</Link>
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
}
