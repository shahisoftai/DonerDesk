import { DomainError, FACILITY_SHEET_TEMPLATE, Permissions, SUGGESTED_FACILITY_FIELDS, checkFacilityAttributes, err, facilityFieldListProblems, facilityRegistry, facilityRegistryCsv, normalizeFieldKey, ok, parseFacilitySheet, validatePlace, type FacilityField, type FacilityType, type RegistryRow, type Result, type Role } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger } from "../../ports/core.js";
import type { IFacilityFieldRepository } from "../../ports/facility-fields.js";
import type { IFacilityTypeRepository } from "../../ports/facility-types.js";
import type { IPlaceRepository } from "../../ports/places.js";
import { canEdit, forbidden, loadAll, toRecord } from "./place-support.js";

/** The typed facility registry (Phase 67): the organisation's fields, each facility's details, a list, a spreadsheet out and back. */
export interface FacilityRegistryDto { fields: FacilityField[]; types: FacilityType[]; suggested: Record<string, readonly FacilityField[]>; rows: RegistryRow[]; canEdit: boolean; canDefine: boolean; csv: string }

export class GetFacilityRegistryHandler {
  constructor(private readonly places: IPlaceRepository, private readonly fields: IFacilityFieldRepository, private readonly types: IFacilityTypeRepository) {}
  async handle(ctx: AuthenticatedContext): Promise<Result<FacilityRegistryDto, DomainError>> {
    if (!Permissions.can(ctx.tenant.role as Role, "project.view")) return err(DomainError.forbidden("You cannot see the places list"));
    const [all, fields, types] = await Promise.all([loadAll(this.places, ctx), this.fields.find(ctx.tenant.tenantId), this.types.find(ctx.tenant.tenantId)]);
    if (!all.ok) return all; if (!fields.ok) return fields; if (!types.ok) return types;
    const rows = facilityRegistry(all.value.stored.map(toRecord), fields.value, types.value);
    return ok({ fields: fields.value, types: types.value, suggested: { ...SUGGESTED_FACILITY_FIELDS }, rows, canEdit: canEdit(ctx), canDefine: Permissions.can(ctx.tenant.role as Role, "org.manage"), csv: rows.length ? facilityRegistryCsv(rows, fields.value) : FACILITY_SHEET_TEMPLATE(fields.value) });
  }
}

export class SaveFacilityFieldsHandler {
  constructor(private readonly fields: IFacilityFieldRepository, private readonly types: IFacilityTypeRepository, private readonly audit: IAuditLogger) {}
  async handle(ctx: AuthenticatedContext, input: { fields: Array<{ key?: string | undefined; label: string; kind: FacilityField["kind"]; options?: string[] | undefined; types?: string[] | undefined; unit?: string | undefined }> }): Promise<Result<FacilityField[], DomainError>> {
    if (!Permissions.can(ctx.tenant.role as Role, "org.manage")) return err(DomainError.forbidden("Only an administrator can change the facility fields"));
    const list: FacilityField[] = input.fields.map((f) => ({ key: f.key ? f.key : normalizeFieldKey(f.label), label: f.label.trim(), kind: f.kind, ...(f.kind === "CHOICE" ? { options: (f.options ?? []).map((o) => o.trim()).filter(Boolean) } : {}), ...(f.types?.length ? { types: f.types } : {}), ...(f.unit?.trim() && f.kind === "NUMBER" ? { unit: f.unit.trim() } : {}) }));
    const types = await this.types.find(ctx.tenant.tenantId);
    if (!types.ok) return types;
    const problems = facilityFieldListProblems(list, types.value);
    if (problems.length) return err(DomainError.validation(problems[0]!, { field: "fields" }));
    const before = await this.fields.find(ctx.tenant.tenantId);
    const saved = await this.fields.save(ctx.tenant.tenantId, list);
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "organization.facility_fields_saved", entityType: "organization", entityId: ctx.tenant.tenantId.toString(), oldValue: JSON.stringify({ count: before.ok ? before.value.length : null }), newValue: JSON.stringify({ count: list.length, keys: list.map((f) => f.key) }) });
    return ok(list);
  }
}

export class SetFacilityDetailsHandler {
  constructor(private readonly places: IPlaceRepository, private readonly fields: IFacilityFieldRepository, private readonly audit: IAuditLogger) {}
  async handle(ctx: AuthenticatedContext, placeId: string, input: Record<string, unknown>): Promise<Result<{ values: Record<string, string | number | boolean> }, DomainError>> {
    if (!canEdit(ctx)) return forbidden();
    const [all, fields] = await Promise.all([loadAll(this.places, ctx), this.fields.find(ctx.tenant.tenantId)]);
    if (!all.ok) return all; if (!fields.ok) return fields;
    const current = all.value.stored.find((p) => p.id === placeId);
    if (!current) return err(DomainError.notFound("Place", placeId));
    const chk = checkFacilityAttributes(current, input, fields.value);
    if (chk.problems.length) return err(DomainError.validation(chk.problems[0]!, { field: "attributes", problems: chk.problems }));
    const next = { ...toRecord(current), attributes: chk.values };
    const valid = validatePlace(next, all.value.stored.map(toRecord));
    if (!valid.ok) return valid;
    const saved = await this.places.update({ ...valid.value, tenantId: current.tenantId, createdById: current.createdById, ...(current.archivedAt ? { archivedAt: current.archivedAt } : {}) });
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "place.facility_details_saved", entityType: "place", entityId: placeId, newValue: JSON.stringify({ fields: Object.keys(input) }) });
    return ok({ values: chk.values });
  }
}

export interface FacilityImportDto { applied: boolean; rows: number; facilities: number; problems: Array<{ row: number; message: string }>; notes: string[] }

/** A facility sheet read and (when `apply`) saved, all or nothing: any bad row stops the whole sheet. Each facility goes through the one details handler. */
export class ImportFacilitySheetHandler {
  constructor(private readonly places: IPlaceRepository, private readonly fields: IFacilityFieldRepository, private readonly details: SetFacilityDetailsHandler) {}
  async handle(ctx: AuthenticatedContext, input: { text: string; apply: boolean }): Promise<Result<FacilityImportDto, DomainError>> {
    if (!canEdit(ctx)) return forbidden();
    const [all, fields] = await Promise.all([loadAll(this.places, ctx), this.fields.find(ctx.tenant.tenantId)]);
    if (!all.ok) return all; if (!fields.ok) return fields;
    const read = parseFacilitySheet(input.text, all.value.stored.map(toRecord), fields.value);
    const base = { rows: read.rows, facilities: read.updates.length, problems: read.problems, notes: read.notes };
    if (read.problems.length || !input.apply) return ok({ applied: false, ...base });
    for (const u of read.updates) {
      const r = await this.details.handle(ctx, u.placeId, u.input);
      if (!r.ok) return ok({ applied: false, ...base, problems: [{ row: 0, message: `${u.name}: ${r.error.message}. Nothing after it was saved; run the sheet again.` }] });
    }
    return ok({ applied: true, ...base });
  }
}
