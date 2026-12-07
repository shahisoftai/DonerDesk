import { z } from "zod";

/** Phase 70 request shapes. The server checks the shape here and the rules in the domain; a rule is never written twice. */
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const text = (max: number) => z.string().max(max);

export const LogFeedbackSchema = z.object({
  channel: z.string().min(1).max(40), category: z.string().min(1).max(60), summary: text(2500), receivedOn: day,
  placeId: z.string().max(64).nullish(), anonymous: z.boolean().optional(),
});
export const MoveFeedbackSchema = z.object({
  move: z.string().min(1).max(20), handlerId: z.string().max(64).nullish(), referredTo: text(500).nullish(), outcome: text(1200).nullish(), loopNote: text(1200).nullish(), reason: text(1200).nullish(),
});
export const CreateFeedbackLinkSchema = z.object({ label: z.string().trim().min(1).max(80), expiresInDays: z.number().int().min(1).max(365) });
export const PublicFeedbackSchema = z.object({ channel: z.string().max(40).optional(), category: z.string().min(1).max(60), summary: text(2500), anonymous: z.boolean().optional() });
export const FollowUpCodeSchema = z.object({ code: z.string().min(4).max(40) });

export const SaveEvaluationSchema = z.object({
  type: z.string().max(30), title: text(200), purpose: text(2000).optional(), evaluator: text(200).optional(),
  startOn: day.nullish(), endOn: day.nullish(), reportOn: day.nullish(),
  questions: z.array(z.object({ id: z.string().max(64).optional(), text: text(500), criterion: z.string().max(30).nullish() })).max(40).optional(),
  expectedUpdatedAt: z.string().optional(),
});
export const AddRecommendationSchema = z.object({ text: text(1500), criterion: z.string().max(30).nullish(), ownerId: z.string().max(64).nullish(), dueOn: day.nullish() });
export const RespondSchema = z.object({ decision: z.enum(["ACCEPTED", "PARTLY", "REJECTED"]), reason: text(1500) });
export const MoveRecommendationSchema = z.object({ to: z.enum(["OPEN", "IN_PROGRESS", "DONE", "DROPPED"]) });
export const SetEvaluationStatusSchema = z.object({ to: z.enum(["PLANNED", "IN_PROGRESS", "REPORTED", "CLOSED"]) });
export const AddLearningSchema = z.object({ on: day, happened: text(1200), learned: text(1200), change: text(1200).optional(), evaluationId: z.string().max(64).nullish(), adaptationId: z.string().max(64).nullish(), reportId: z.string().max(64).nullish() });

export const SaveCodebookSchema = z.object({ codes: z.array(z.object({ id: z.string().min(1).max(64), name: text(80), parentId: z.string().max(64).nullable(), keywords: z.array(text(40)).max(30) })).max(150), expectedUpdatedAt: z.string().optional() });
export const AddSourceSchema = z.object({ title: text(160), kind: z.string().max(20), text: z.string().max(200_000), consent: z.boolean(), placeId: z.string().max(64).nullish(), on: day.nullish() });
export const DismissSuggestionSchema = z.object({ codeId: z.string().min(1).max(64), start: z.number().int().min(0), end: z.number().int().min(1) });
export const AddCodingSchema = z.object({ codeId: z.string().min(1).max(64), start: z.number().int().min(0), end: z.number().int().min(1) });

export const CreateDqaSchema = z.object({
  title: text(160), seed: z.number().int().min(0).max(2_000_000_000).optional(), sampleSize: z.number().int().min(1).max(500), tolerance: z.number().min(0.01).max(0.5).optional(),
  candidates: z.array(z.object({ siteKey: text(80), indicatorId: z.string().max(64), periodId: z.string().max(64), reported: z.number().nullable() })).min(1).max(5000),
  previousCycleId: z.string().max(64).nullish(),
});
export const RecordObservationSchema = z.object({
  recounted: z.number().nullish(), hasSourceDocument: z.boolean().nullish(), reportedOn: day.nullish(), dueOn: day.nullish(), impossibleValue: z.boolean().nullish(),
});
export const AddDqaActionSchema = z.object({ text: text(600), siteKey: text(80), check: z.string().max(20), ownerId: z.string().max(64).nullish(), dueOn: day.nullish() });
export const UpdateDqaActionSchema = z.object({ done: z.boolean().optional(), ownerId: z.string().max(64).nullish(), dueOn: day.nullish() });

export const CohortProtectionSchema = z.object({ lawfulBasis: z.string().max(30), purpose: z.string().max(500), retainUntil: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), viewerIds: z.array(z.string().max(80)).max(50) });
export const SaveCohortSchema = z.object({
  name: text(120), protection: CohortProtectionSchema, notSeenAfterDays: z.number().int().min(0).max(365),
  rounds: z.array(z.object({ key: z.string().min(1).max(30), label: text(60), fromDay: z.number().int().min(0).max(3650), toDay: z.number().int().min(0).max(3650) })).min(2).max(20),
});
export const EnrolSchema = z.object({ code: z.string().max(40), enrolledOn: day, consent: z.boolean(), placeId: z.string().max(64).nullish() });
export const RecordVisitSchema = z.object({ roundKey: z.string().min(1).max(30), on: day, value: z.number().nullable() });
export const ExitPersonSchema = z.object({ on: day, reason: z.string().trim().min(3).max(300) });

export const SetMappingsSchema = z.object({ mappings: z.array(z.object({ registry: z.string().max(20), code: z.string().max(20) })).max(12) });
export const StatsRequestSchema = z.object({
  kind: z.enum(["PROPORTION", "MEAN", "COMPARE", "SAMPLE_PROPORTION", "SAMPLE_MEAN"]),
  successes: z.number().int().min(0).optional(), n: z.number().int().min(0).optional(), values: z.array(z.number().nullable()).max(10000).optional(),
  first: z.object({ successes: z.number().int().min(0), n: z.number().int().min(0) }).optional(), second: z.object({ successes: z.number().int().min(0), n: z.number().int().min(0) }).optional(),
  level: z.number().gt(0).lt(1).optional(), margin: z.number().gt(0).lt(1).optional(), expectedShare: z.number().gt(0).lt(1).optional(), population: z.number().int().min(1).optional(),
  designEffect: z.number().min(1).max(20).optional(), responseRate: z.number().gt(0).max(1).optional(), standardDeviation: z.number().gt(0).optional(), marginAbs: z.number().gt(0).optional(),
});

export type LogFeedbackInput = z.infer<typeof LogFeedbackSchema>;
export type MoveFeedbackInput = z.infer<typeof MoveFeedbackSchema>;
export type CreateFeedbackLinkInput = z.infer<typeof CreateFeedbackLinkSchema>;
export type PublicFeedbackInput = z.infer<typeof PublicFeedbackSchema>;
export type FollowUpCodeInput = z.infer<typeof FollowUpCodeSchema>;
export type SaveEvaluationInput = z.infer<typeof SaveEvaluationSchema>;
export type AddRecommendationInput = z.infer<typeof AddRecommendationSchema>;
export type RespondInput = z.infer<typeof RespondSchema>;
export type MoveRecommendationInput = z.infer<typeof MoveRecommendationSchema>;
export type SetEvaluationStatusInput = z.infer<typeof SetEvaluationStatusSchema>;
export type AddLearningInput = z.infer<typeof AddLearningSchema>;
export type SaveCodebookInput = z.infer<typeof SaveCodebookSchema>;
export type AddSourceInput = z.infer<typeof AddSourceSchema>;
export type AddCodingInput = z.infer<typeof AddCodingSchema>;
export type CreateDqaInput = z.infer<typeof CreateDqaSchema>;
export type RecordObservationInput = z.infer<typeof RecordObservationSchema>;
export type AddDqaActionInput = z.infer<typeof AddDqaActionSchema>;
export type UpdateDqaActionInput = z.infer<typeof UpdateDqaActionSchema>;
export type CohortProtectionInput = z.infer<typeof CohortProtectionSchema>;
export type SaveCohortInput = z.infer<typeof SaveCohortSchema>;
export type EnrolInput = z.infer<typeof EnrolSchema>;
export type RecordVisitInput = z.infer<typeof RecordVisitSchema>;
export type ExitPersonInput = z.infer<typeof ExitPersonSchema>;
export type SetMappingsInput = z.infer<typeof SetMappingsSchema>;
export type StatsRequestInput = z.infer<typeof StatsRequestSchema>;
export type DismissSuggestionInput = z.infer<typeof DismissSuggestionSchema>;
