import type { PrismaClient } from "@prisma/client";
import type { IFormViews } from "@donordesk/application";
import type { FormView, FormViewConfig, Result, TenantId } from "@donordesk/domain";

const ok = <T>(value: T): Result<T> => ({ ok: true, value } as Result<T>);
const parse = (text: string): FormViewConfig => { try { const c = JSON.parse(text) as FormViewConfig; return typeof c === "object" && c !== null ? c : {}; } catch { return {}; } };
type Row = { id: string; formId: string; ownerId: string; name: string; shared: boolean; configJson: string; updatedAt: Date };
const view = (r: Row): FormView => ({ id: r.id, formId: r.formId, ownerId: r.ownerId, name: r.name, shared: r.shared, config: parse(r.configJson), updatedAt: r.updatedAt.toISOString() });

/** Saved views of a form's records (Phase 74.7): a name and a small settings document, never answers. */
export class PrismaFormViews implements IFormViews {
  constructor(private readonly prisma: PrismaClient) {}
  async listByForm(tenantId: TenantId, formId: string) { return ok((await this.prisma.formView.findMany({ where: { tenantId: tenantId.toString(), formId }, orderBy: { name: "asc" } })).map(view)); }
  async findById(tenantId: TenantId, id: string) { const r = await this.prisma.formView.findFirst({ where: { id, tenantId: tenantId.toString() } }); return ok(r ? view(r) : null); }
  async save(tenantId: TenantId, v: FormView) {
    const data = { name: v.name, shared: v.shared, configJson: JSON.stringify(v.config) };
    await this.prisma.formView.upsert({ where: { id: v.id }, create: { id: v.id, tenantId: tenantId.toString(), formId: v.formId, ownerId: v.ownerId, ...data }, update: data });
    return ok(undefined);
  }
  async remove(tenantId: TenantId, id: string) { await this.prisma.formView.deleteMany({ where: { id, tenantId: tenantId.toString() } }); return ok(undefined); }
}
