import type { FormDefinition, FormField } from "../form-model.js";
import type { Priority } from "./checklist.js";
import { num, optionLabel, rowsOf, text, type Answers } from "./read-answers.js";

export interface ServiceGap { service: string; position: string; reason: string }
export interface EquipmentGap { name: string; department: string; required?: number; available?: number; functional?: number; partial?: number; broken?: number; short?: number; reason: string }
export interface MedicineGap { name: string; strength: string; stockoutDays?: number }
export interface Finding { title: string; where: string; category: string; priority: Priority; severityWhy: string }
export interface Proposal { title: string; type: string; problem: string; scope: string; capital?: number; priority: string }

const SEVERITY: Readonly<Record<string, Priority>> = { critical: "Critical", high: "High", medium: "Medium", low: "Low" };

const child = (form: FormDefinition, repeat: string, key: string): Pick<FormField, "options"> | undefined => form.fields.find((f) => f.key === repeat)?.fields?.find((c) => c.key === key);

/**
 * The lists a facility's assessment keeps beside its checklists: services that are meant to run and do not, equipment that is short or
 * not working, tracer medicines not available, and what the assessors themselves wrote down as findings and development proposals.
 * Only what the answers say; a count nobody recorded stays undefined.
 */
export function readInventory(form: FormDefinition, answers: Answers, visible: ReadonlyMap<string, FormField>) {
  const services: ServiceGap[] = [];
  for (const [key, f] of visible) {
    if (!/^svc_[a-z]+$/.test(key) || f.type !== "SELECT") continue;
    const v = text(answers[key]);
    if (v !== "not_provided" && v !== "suspended") continue;
    services.push({ service: (f.label.split(/\.\s+Is the service/i)[0] ?? f.label).replace(/^Module\s+[A-Z]+:\s*/i, "").trim(), position: optionLabel(f, v), reason: text(answers[`${key}_gap`]) });
  }
  const equipment: EquipmentGap[] = [];
  for (const r of rowsOf(answers, "g_equipment")) {
    const name = text(r["name"]);
    if (!name) continue;
    const required = num(r["required"]), available = num(r["available"]), functional = num(r["functional"]), partial = num(r["partial"]), broken = num(r["broken"]);
    const working = functional ?? available;
    const short = required !== undefined && working !== undefined ? Math.max(0, required - working) : undefined;
    if (!((short ?? 0) > 0 || (broken ?? 0) > 0 || (partial ?? 0) > 0)) continue;
    equipment.push({ name, department: text(r["department"]), ...(required !== undefined ? { required } : {}), ...(available !== undefined ? { available } : {}), ...(functional !== undefined ? { functional } : {}), ...(partial !== undefined ? { partial } : {}), ...(broken !== undefined ? { broken } : {}), ...(short !== undefined ? { short } : {}), reason: text(r["reason"]) });
  }
  const medicines: MedicineGap[] = [];
  for (const r of rowsOf(answers, "h_stock")) {
    if (r["required"] === true && r["available"] === false && text(r["name"])) { const d = num(r["stockout_days"]); medicines.push({ name: text(r["name"]), strength: text(r["strength"]), ...(d !== undefined ? { stockoutDays: d } : {}) }); }
  }
  const findings: Finding[] = [];
  for (const r of rowsOf(answers, "ad_findings")) {
    const title = text(r["title"]);
    if (!title) continue;
    findings.push({ title, where: text(r["where"]), category: optionLabel(child(form, "ad_findings", "category"), r["category"]), priority: SEVERITY[text(r["severity"])] ?? "Medium", severityWhy: text(r["severity_why"]) });
  }
  const proposals: Proposal[] = [];
  for (const r of rowsOf(answers, "q_proposals")) {
    const title = text(r["title"]);
    if (!title) continue;
    const capital = num(r["capital"]);
    proposals.push({ title, type: optionLabel(child(form, "q_proposals", "type"), r["type"]) || "—", problem: text(r["problem"]), scope: text(r["scope"]), ...(capital !== undefined ? { capital } : {}), priority: optionLabel(child(form, "q_proposals", "priority"), r["priority"]) });
  }
  return { services, equipment, medicines, findings, proposals };
}
