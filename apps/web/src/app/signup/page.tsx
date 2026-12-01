import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import SignupForm from "./SignupForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({ path: "/signup", title: "Create a free workspace", description: "Start free with DonorDesk: set up a project, collect field data and draft donor reports from one record. No card needed for the free plan." });

/** Validated plans a visitor may request at signup (Starter/Team/Growth). */
const VALID_PLANS = ["starter", "team", "growth"] as const;
type RequestedPlan = (typeof VALID_PLANS)[number];

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const params = await searchParams;
  const rawPlan = typeof params?.plan === "string" ? params.plan.toLowerCase() : "starter";
  const plan: RequestedPlan = (VALID_PLANS as readonly string[]).includes(rawPlan)
    ? (rawPlan as RequestedPlan)
    : "starter";
  return <SignupForm initialPlan={plan} />;
}
