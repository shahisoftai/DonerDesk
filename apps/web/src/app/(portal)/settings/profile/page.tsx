import { notFound } from "next/navigation";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { MyProfileSchema, OrganizationSchema } from "@/lib/server/schemas";
import { ProfileForm } from "@/features/profile/presentation/ProfileForm";
import { EmailPreference } from "@/features/tasks/presentation/EmailPreference";
import { LocaleSwitcher } from "@/features/i18n/presentation/LocaleSwitcher";
import { NotificationPreferencesSchema } from "@/lib/server/schemas";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const ctx = await requireSession();
  const [profile, org, prefs] = await Promise.all([
    gatewayRequest("/v1/me/profile", MyProfileSchema, ctx.token),
    gatewayRequest("/v1/organization", OrganizationSchema, ctx.token),
    // An outside partner has no reminder emails to set.
    ctx.external ? Promise.resolve(null) : gatewayRequest("/v1/me/notification-preferences", NotificationPreferencesSchema, ctx.token),
  ]);
  if (!profile.ok) notFound();
  const p = profile.value;
  return (
    <div className="animate-fade-in">
      <h1 className="page-title"><Tx s="My profile" /></h1>
      <p className="mt-1 text-sm text-slate-500"><Tx s="Your picture, name and contact details, and how you want to hear from DonorDesk." /></p>
      <div className="mt-6 space-y-6">
        <ProfileForm initial={{
          name: p.name, email: p.email, role: p.role, organisation: org.ok ? (org.value.name ?? "") : "",
          jobTitle: p.jobTitle ?? "", phone: p.phone ?? "", avatarVersion: p.avatarVersion, mfaEnabled: p.mfaEnabled,
          lastLoginAt: p.lastLoginAt, createdAt: p.createdAt, ssoManaged: process.env.AUTH_PROVIDER === "oidc",
        }} />
        <section className="card max-w-xl" aria-labelledby="profile-lang">
          <h2 id="profile-lang" className="text-sm font-semibold"><Tx s="Language" /></h2>
          <p className="mt-1 text-xs text-slate-500"><Tx s="Kept on this device." /></p>
          <div className="mt-3"><LocaleSwitcher /></div>
        </section>
        {prefs?.ok && <EmailPreference initial={prefs.value.emailSummaryMode} />}
      </div>
    </div>
  );
}
