import type { PrismaClient } from "@prisma/client";
import {
  AddCodingHandler, AddDqaActionHandler, DismissSuggestionHandler, RestoreDismissedHandler, AddLearningHandler, AddRecommendationHandler, AddSourceHandler, AdvanceDqaCycleHandler, CalculateStatsHandler, CreateDqaCycleHandler, CreateFeedbackLinkHandler,
  EnrolPersonHandler, ErasePeopleHandler, SetCohortProtectionHandler, ExitPersonHandler, ExportIatiResultsHandler, FeedbackTrendsHandler, GetCodebookHandler, GetCohortHandler, GetCostPerResultHandler, GetDqaCycleHandler, GetMappingsHandler,
  GetReferenceSheetHandler, GetSourceHandler, GetThemesHandler, ListCohortsHandler, ListDqaCyclesHandler, ListEvaluationsHandler, ListFeedbackHandler, ListFeedbackLinksHandler, ListLearningHandler,
  ListSourcesHandler, LogFeedbackHandler, MealAccess, MoveFeedbackHandler, MoveRecommendationHandler, PublicFeedbackStatusHandler, PublicSubmitFeedbackHandler, RecordObservationHandler,
  RecordVisitHandler, RemoveCodingHandler, ResolveFeedbackLinkHandler, RespondToRecommendationHandler, RevokeFeedbackLinkHandler, SaveCodebookHandler, SaveCohortHandler, SaveEvaluationHandler,
  SetEvaluationStatusHandler, SetIndicatorMappingsHandler, UpdateDqaActionHandler, FeedbackAudience, FeedbackNotifier, RunFeedbackRemindersHandler, SuggestCodesWithModelHandler,
  type AuthenticatedContext, type GetProjectDataSheetHandler, type EntitlementService, type ILLMProvider, type ILlmUsageRepository, type IOrganizationRepository, type IPersonNotifier, type IProjectMemberRepository, type IUserRepository, type IAuditLogger, type IClock, type IIdGenerator, type IIndicatorRepository, type IProjectRepository, type VisibleProjects,
} from "@donordesk/application";
import { PrismaMealRecordRepository, PrismaPeopleRoles } from "../repositories/meal.js";

export interface MealModuleDeps {
  prisma: PrismaClient; ids: IIdGenerator; clock: IClock; audits: IAuditLogger; visible: VisibleProjects; indicators: IIndicatorRepository;
  projects: IProjectRepository; dataSheet: Pick<GetProjectDataSheetHandler, "handle">;
  members: IProjectMemberRepository; users: IUserRepository; personNotifier: IPersonNotifier;
  organizations: IOrganizationRepository; llmUsage: ILlmUsageRepository; entitlements: Pick<EntitlementService, "resolve">; codingLlm: (tenantId: string) => Promise<ILLMProvider | null>;
}

/**
 * The MEAL modules (Phase 70) as one module: accountability, evaluation and learning, qualitative coding, quality assessments, cohorts,
 * standards, cost per result and the statistics calculator. One storage adapter sits behind every handler; nothing here knows what a kind means.
 */
export function createMealModule(deps: MealModuleDeps) {
  const repo = new PrismaMealRecordRepository(deps.prisma);
  const d = { reader: repo, writer: repo, ids: deps.ids, clock: deps.clock, access: new MealAccess(deps.visible), audit: deps.audits };
  const people = new PrismaPeopleRoles(deps.prisma);
  const notifier = new FeedbackNotifier(new FeedbackAudience(deps.members, deps.users), deps.personNotifier);
  const projectName = async (ctx: AuthenticatedContext, projectId: string) => { const p = await deps.projects.findById(projectId, ctx.tenant.tenantId); return p.ok && p.value ? p.value.title : null; };
  return {
    /** Public pages: the visitor holds only a hash, so these are looked up on the admin container. */
    resolveFeedbackLink: new ResolveFeedbackLinkHandler(repo, deps.clock),
    publicFeedbackStatus: new PublicFeedbackStatusHandler(repo),
    handlers: {
      logFeedback: new LogFeedbackHandler(d, notifier), listFeedback: new ListFeedbackHandler(d), moveFeedback: new MoveFeedbackHandler(d, people, notifier), runFeedbackReminders: new RunFeedbackRemindersHandler(repo, repo, notifier, deps.clock), feedbackTrends: new FeedbackTrendsHandler(d),
      createFeedbackLink: new CreateFeedbackLinkHandler(d), listFeedbackLinks: new ListFeedbackLinksHandler(d), revokeFeedbackLink: new RevokeFeedbackLinkHandler(d), publicSubmitFeedback: new PublicSubmitFeedbackHandler(d, notifier),
      saveEvaluation: new SaveEvaluationHandler(d), listEvaluations: new ListEvaluationsHandler(d), addRecommendation: new AddRecommendationHandler(d), respondToRecommendation: new RespondToRecommendationHandler(d),
      moveRecommendation: new MoveRecommendationHandler(d), setEvaluationStatus: new SetEvaluationStatusHandler(d), addLearning: new AddLearningHandler(d), listLearning: new ListLearningHandler(d),
      getCodebook: new GetCodebookHandler(d), saveCodebook: new SaveCodebookHandler(d), addSource: new AddSourceHandler(d), listSources: new ListSourcesHandler(d), getSource: new GetSourceHandler(d),
      addCoding: new AddCodingHandler(d), removeCoding: new RemoveCodingHandler(d), dismissSuggestion: new DismissSuggestionHandler(d), suggestCodesWithModel: new SuggestCodesWithModelHandler(d, deps.organizations, deps.llmUsage, deps.codingLlm, deps.entitlements), restoreDismissed: new RestoreDismissedHandler(d), getThemes: new GetThemesHandler(d),
      createDqaCycle: new CreateDqaCycleHandler(d), listDqaCycles: new ListDqaCyclesHandler(d), getDqaCycle: new GetDqaCycleHandler(d), advanceDqaCycle: new AdvanceDqaCycleHandler(d),
      recordObservation: new RecordObservationHandler(d), addDqaAction: new AddDqaActionHandler(d), updateDqaAction: new UpdateDqaActionHandler(d),
      saveCohort: new SaveCohortHandler(d), setCohortProtection: new SetCohortProtectionHandler(d), erasePeople: new ErasePeopleHandler(d), listCohorts: new ListCohortsHandler(d), getCohort: new GetCohortHandler(d), enrolPerson: new EnrolPersonHandler(d), recordVisit: new RecordVisitHandler(d), exitPerson: new ExitPersonHandler(d),
      getMappings: new GetMappingsHandler(d), setIndicatorMappings: new SetIndicatorMappingsHandler(d, deps.indicators), getReferenceSheet: new GetReferenceSheetHandler(d, deps.indicators),
      exportIatiResults: new ExportIatiResultsHandler(d, deps.dataSheet, projectName), getCostPerResult: new GetCostPerResultHandler(d, deps.dataSheet), calculateStats: new CalculateStatsHandler(),
    },
  };
}
export type MealModule = ReturnType<typeof createMealModule>;
