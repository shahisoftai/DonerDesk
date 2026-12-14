import { createHash } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import type { FormRepeatKey, IFormUniqueKeys } from "@donordesk/application";
import type { Result, TenantId } from "@donordesk/domain";

const hash = (key: string): string => createHash("sha256").update(key).digest("hex");
const ok = <T>(value: T): Result<T> => ({ ok: true, value } as Result<T>);

/** The database's "no repeats" for forms (Phase 73.1): the primary key is the rule, so two writers cannot both hold one answer set. */
export class PrismaFormUniqueKeys implements IFormUniqueKeys {
  constructor(private readonly prisma: PrismaClient) {}

  async claim(tenantId: TenantId, formId: string, recordId: string, keys: ReadonlyArray<FormRepeatKey>) {
    const t = tenantId.toString();
    try {
      return await this.prisma.$transaction(async (tx) => {
        for (const k of keys) {
          const held = await tx.formUniqueKey.findUnique({ where: { tenantId_formId_ruleId_keyHash: { tenantId: t, formId, ruleId: k.ruleId, keyHash: hash(k.key) } } });
          if (held && held.recordId !== recordId) return ok({ conflict: { ruleId: k.ruleId, otherRecordId: held.recordId } });
        }
        await tx.formUniqueKey.deleteMany({ where: { tenantId: t, recordId } });
        if (keys.length) await tx.formUniqueKey.createMany({ data: keys.map((k) => ({ tenantId: t, formId, ruleId: k.ruleId, keyHash: hash(k.key), recordId })) });
        return ok({});
      });
    } catch (e) {
      // Two writers raced for the same key: the primary key decided, and this one wrote nothing.
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        const held = await this.prisma.formUniqueKey.findFirst({ where: { tenantId: t, formId, keyHash: { in: keys.map((k) => hash(k.key)) }, NOT: { recordId } } });
        return ok({ conflict: { ruleId: held?.ruleId ?? keys[0]?.ruleId ?? "", otherRecordId: held?.recordId ?? "" } });
      }
      throw e;
    }
  }

  async release(tenantId: TenantId, recordId: string) {
    await this.prisma.formUniqueKey.deleteMany({ where: { tenantId: tenantId.toString(), recordId } });
    return ok(undefined);
  }
}
