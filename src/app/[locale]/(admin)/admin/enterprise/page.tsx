import { AdminEnterpriseClient } from "@components/features/admin/enterprise/admin-enterprise-client";
import { AdminPanelTitleGroup } from "@components/features/admin";
import { PageContainer } from "@components/ui/page-container";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getAdminEnterpriseData } from "@modules/admin/server/getAdminEnterpriseData";
import { getTranslations } from "next-intl/server";

const ENTERPRISE_PLAN_PRODUCT_ID = process.env.STRIPE_ENTERPRISE_PRODUCT_ID ?? "";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "adminEnterprise" });
}

export default async function AdminEnterprisePage() {
  const t = await getTranslations("admin.enterprise");
  const data = await getAdminEnterpriseData({ page: 1 });

  return (
    <PageContainer>
      <div className="mb-4 flex items-start justify-between">
        <AdminPanelTitleGroup title={t("title")} subtitle={t("description")} />
      </div>

      <AdminEnterpriseClient
        initialData={data}
        enterprisePlanProductId={ENTERPRISE_PLAN_PRODUCT_ID}
      />
    </PageContainer>
  );
}
