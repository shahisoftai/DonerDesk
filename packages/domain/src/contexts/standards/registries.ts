/**
 * Outside lists an indicator can be mapped to. A registry is a row; a code is checked against its row.
 * Starter content: the UN Sustainable Development Goals and the Core Humanitarian Standard commitments are complete; the OECD-DAC sector
 * list is a short starter set that a reviewer should extend before anyone relies on it for donor reporting.
 */
export interface RegistryEntry { code: string; label: string }
export interface RegistryDef { key: string; name: string; reviewed: boolean; entries: ReadonlyArray<RegistryEntry> }

const SDG = ["No poverty", "Zero hunger", "Good health and well-being", "Quality education", "Gender equality", "Clean water and sanitation", "Affordable and clean energy",
  "Decent work and economic growth", "Industry, innovation and infrastructure", "Reduced inequalities", "Sustainable cities and communities", "Responsible consumption and production",
  "Climate action", "Life below water", "Life on land", "Peace, justice and strong institutions", "Partnerships for the goals"];
const CHS = ["Humanitarian response is appropriate and relevant", "Humanitarian response is effective and timely", "Humanitarian response strengthens local capacities and avoids negative effects",
  "Humanitarian response is based on communication, participation and feedback", "Complaints are welcomed and addressed", "Humanitarian response is coordinated and complementary",
  "Humanitarian actors continuously learn and improve", "Staff are supported to do their job effectively, and are treated fairly and equitably", "Resources are managed and used responsibly for their intended purpose"];

export const REGISTRIES = {
  SDG: { key: "SDG", name: "UN Sustainable Development Goals", reviewed: true, entries: SDG.map((label, i) => ({ code: `SDG${i + 1}`, label: `Goal ${i + 1}: ${label}` })) },
  CHS: { key: "CHS", name: "Core Humanitarian Standard", reviewed: true, entries: CHS.map((label, i) => ({ code: `CHS${i + 1}`, label: `Commitment ${i + 1}: ${label}` })) },
  DAC_SECTOR: { key: "DAC_SECTOR", name: "OECD-DAC sector (starter set)", reviewed: false, entries: [
    { code: "11220", label: "Primary education" }, { code: "12220", label: "Basic health care" }, { code: "12240", label: "Basic nutrition" }, { code: "12250", label: "Infectious disease control" },
    { code: "13020", label: "Reproductive health care" }, { code: "14030", label: "Basic drinking water supply and basic sanitation" }, { code: "16010", label: "Social/welfare services" },
    { code: "16050", label: "Multisector aid for basic social services" }, { code: "31120", label: "Agricultural development" }, { code: "72010", label: "Material relief assistance and services" },
    { code: "72040", label: "Emergency food assistance" }, { code: "73010", label: "Reconstruction relief and rehabilitation" }, { code: "74010", label: "Disaster prevention and preparedness" }, { code: "99810", label: "Sectors not specified" },
  ] },
} as const satisfies Record<string, RegistryDef>;
export type RegistryKey = keyof typeof REGISTRIES;
export const REGISTRY_KEYS = Object.keys(REGISTRIES) as RegistryKey[];

export interface IndicatorMapping { registry: RegistryKey; code: string }
export const MAX_MAPPINGS_PER_INDICATOR = 12;

export function checkMappings(list: ReadonlyArray<IndicatorMapping>): { ok: true } | { ok: false; message: string } {
  if (list.length > MAX_MAPPINGS_PER_INDICATOR) return { ok: false, message: `Keep to ${MAX_MAPPINGS_PER_INDICATOR} mappings per indicator.` };
  const seen = new Set<string>();
  for (const m of list) {
    const reg = (REGISTRIES as Record<string, RegistryDef>)[m.registry];
    if (!reg) return { ok: false, message: "That list is not one we support." };
    if (!reg.entries.some((e) => e.code === m.code)) return { ok: false, message: `"${m.code}" is not in ${reg.name}.` };
    const k = `${m.registry}:${m.code}`;
    if (seen.has(k)) return { ok: false, message: `${m.code} is listed twice.` };
    seen.add(k);
  }
  return { ok: true };
}
export const labelFor = (m: IndicatorMapping): string => (REGISTRIES[m.registry].entries as ReadonlyArray<RegistryEntry>).find((e) => e.code === m.code)?.label ?? m.code;
