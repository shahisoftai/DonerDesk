import Link from "next/link";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { InlineError } from "@/components/feedback/PageState";
import { getTranslator } from "@/lib/server/locale";
import { FacilityRegistrySchema } from "@/lib/server/schemas-facility-registry";
import { FacilityRegistryView } from "@/features/places/presentation/FacilityRegistryView";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

/** Facilities (Phase 67): every facility the organisation tracks with the typed details it chose to keep. Details are filled on a facility's page or from a sheet. */
export default async function FacilitiesPage() {
  const ctx = await requireSession();
  const { t } = await getTranslator();
  const r = await gatewayRequest("/v1/organization/facility-registry", FacilityRegistrySchema, ctx.token);
  if (!r.ok) return <InlineError title={r.error.message} referenceId={r.error.referenceId} />;
  return (
    <div className="page-stack animate-fade-in" data-tour-id="facility-registry">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <nav aria-label="Breadcrumb" className="text-sm text-slate-500"><Link className="link-quiet" href="/where-we-work"><Tx s="Where we work" /></Link> › {t("facility.registry.title")}</nav>
          <h1 className="page-title">{t("facility.registry.title")}</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-300">{t("facility.registry.intro")}</p>
        </div>
        {r.value.canDefine && <Link className="btn-secondary btn-sm" href="/where-we-work/manage#facility-fields">{t("facility.registry.manage")}</Link>}
      </div>
      <FacilityRegistryView data={r.value} />
    </div>
  );
}
