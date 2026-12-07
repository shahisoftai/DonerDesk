import { DomainError, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger, IClock, IIdGenerator } from "../../ports/core.js";
import type { IMealRecordReader, IMealRecordWriter, MealKind } from "../../ports/meal.js";
import { MealAccess } from "../../services/meal-access.js";
import { MealDocs } from "../../services/meal-docs.js";

export const fail = <T>(error: DomainError): Result<T, DomainError> => ({ ok: false, error });
export const ok = <T>(value: T): Result<T, DomainError> => ({ ok: true, value });
export const dayOf = (d: Date) => d.toISOString().slice(0, 10);

/** What every MEAL handler is built from: the narrow storage ports, the clock, ids, the access check and the audit log. */
export interface MealDeps { reader: IMealRecordReader; writer: IMealRecordWriter; ids: IIdGenerator; clock: IClock; access: MealAccess; audit: IAuditLogger }
export const docsOf = <T extends object>(d: Pick<MealDeps, "reader" | "writer" | "ids" | "clock">, kind: MealKind) => new MealDocs<T>(kind, d.reader, d.writer, d.ids, d.clock);
export const record = (d: Pick<MealDeps, "audit">, ctx: AuthenticatedContext, projectId: string, eventType: string, entityType: string, id: string) =>
  d.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType, entityType, entityId: id, projectId });
