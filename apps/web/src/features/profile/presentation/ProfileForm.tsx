"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { removeMyAvatarAction, updateMyProfileAction, uploadMyAvatarAction } from "@/lib/actions/profile";
import { useActionState } from "@/lib/client/action-state";
import { useHydrated } from "@/lib/client/use-hydrated";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/feedback/Toast";
import { Avatar } from "./Avatar";

import { Tx } from "@/components/i18n/Tx";
export interface ProfileView {
  name: string; email: string; role: string; organisation: string; jobTitle: string; phone: string;
  avatarVersion: number | null; mfaEnabled: boolean; lastLoginAt: string | null; createdAt: string; ssoManaged: boolean;
}

const ACCEPT = "image/png,image/jpeg,image/webp";
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "Not yet");
const pretty = (s: string) => s.toLowerCase().replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

/** My profile: picture, name and contact details are the person's own to change; email and role are shown, not editable here. */
export function ProfileForm({ initial }: { initial: ProfileView }) {
  const router = useRouter();
  const toast = useToast();
  const hydrated = useHydrated();
  const save = useActionState();
  const pic = useActionState();
  const file = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(initial.name);
  const [jobTitle, setJobTitle] = useState(initial.jobTitle);
  const [phone, setPhone] = useState(initial.phone);
  const [version, setVersion] = useState(initial.avatarVersion);
  const dirty = name !== initial.name || jobTitle !== initial.jobTitle || phone !== initial.phone;

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    const done = await save.run(() => updateMyProfileAction({ name, jobTitle, phone }));
    if (done === true) { toast.push({ tone: "success", title: "Profile saved" }); router.refresh(); }
  }

  async function onPick(f: File | undefined) {
    if (!f) return;
    const body = new FormData();
    body.set("file", f);
    const done = await pic.run(() => uploadMyAvatarAction(body));
    if (done && typeof done === "object") { setVersion(done.avatarVersion); toast.push({ tone: "success", title: "Picture updated" }); router.refresh(); }
    if (file.current) file.current.value = "";
  }

  async function onRemove() {
    const done = await pic.run(() => removeMyAvatarAction());
    if (done === true) { setVersion(null); toast.push({ tone: "success", title: "Picture removed" }); router.refresh(); }
  }

  return (
    <div className="space-y-6">
      <section className="card max-w-xl" aria-labelledby="profile-picture">
        <h2 id="profile-picture" className="text-sm font-semibold"><Tx s="Profile picture" /></h2>
        <div className="mt-3 flex items-center gap-4">
          <Avatar name={name} version={version} size={80} />
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <input ref={file} type="file" accept={ACCEPT} className="sr-only" id="avatar-file" aria-label="Choose a profile picture" onChange={(e) => void onPick(e.target.files?.[0])} />
              <Button type="button" variant="secondary" size="sm" disabled={!hydrated} pending={pic.busy} onClick={() => file.current?.click()}>{version === null ? "Upload a picture" : "Change picture"}</Button>
              {version !== null && <Button type="button" variant="ghost" size="sm" disabled={!hydrated || pic.busy} onClick={() => void onRemove()}><Tx s="Remove" /></Button>}
            </div>
            <p className="text-xs text-slate-500"><Tx s="PNG, JPEG or WebP, up to 5 MB. It is cropped to a square and shrunk; your colleagues in this organisation can see it." /></p>
            {pic.error && <p role="alert" className="text-xs text-red-600">{pic.error}</p>}
          </div>
        </div>
      </section>

      <form onSubmit={onSave} className="card max-w-xl space-y-4" aria-labelledby="profile-details">
        <h2 id="profile-details" className="text-sm font-semibold"><Tx s="About you" /></h2>
        <Field label="Full name" error={save.fields?.name?.[0]}><Input value={name} maxLength={120} required disabled={!hydrated} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Job title" hint="Optional" error={save.fields?.jobTitle?.[0]}><Input value={jobTitle} maxLength={80} disabled={!hydrated} onChange={(e) => setJobTitle(e.target.value)} /></Field>
        <Field label="Phone" hint="Optional. Your teammates in this organisation can see it." error={save.fields?.phone?.[0]}><Input type="tel" value={phone} maxLength={30} disabled={!hydrated} onChange={(e) => setPhone(e.target.value)} /></Field>
        <Field label="Email" hint="You sign in with this address. Ask an administrator to change it."><Input value={initial.email} readOnly disabled /></Field>
        {save.error && !save.fields && <p role="alert" className="text-sm text-red-600">{save.error}</p>}
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={!hydrated || !dirty} pending={save.busy}><Tx s="Save changes" /></Button>
          {dirty && <button type="button" className="link-quiet text-sm" onClick={() => { setName(initial.name); setJobTitle(initial.jobTitle); setPhone(initial.phone); }}><Tx s="Undo" /></button>}
        </div>
      </form>

      <section className="card max-w-xl" aria-labelledby="profile-account">
        <h2 id="profile-account" className="text-sm font-semibold"><Tx s="Your account" /></h2>
        <dl className="mt-3 grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
          <dt className="text-slate-500"><Tx s="Organisation" /></dt><dd>{initial.organisation || "—"}</dd>
          <dt className="text-slate-500"><Tx s="Role" /></dt><dd>{pretty(initial.role)}</dd>
          <dt className="text-slate-500"><Tx s="Member since" /></dt><dd>{day(initial.createdAt)}</dd>
          <dt className="text-slate-500"><Tx s="Last sign-in" /></dt><dd>{day(initial.lastLoginAt)}</dd>
          <dt className="text-slate-500"><Tx s="Two-step sign-in" /></dt><dd>{initial.ssoManaged ? "Managed by your identity provider" : initial.mfaEnabled ? "On" : "Off"}</dd>
        </dl>
        <p className="mt-4 text-sm">
          <Link href="/settings/security" className="link"><Tx s="Change password and two-step sign-in" /></Link>
        </p>
      </section>
    </div>
  );
}
