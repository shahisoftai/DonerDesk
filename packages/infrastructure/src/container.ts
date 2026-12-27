import { PmtilesOfflineBasemap } from "./maps/pmtiles-offline-basemap.js";
import { FilePopulationGrids } from "./maps/file-population-grids.js";
import { PrismaClient } from "@prisma/client";
import { UnitOfWork } from "./db/unit-of-work.js";
import { TenantId, configureLlmPrices, pricesFromEnv, type DomainError, type FinanceOperation, type PlaceOperation, type PlanOperation, type ResultOperation, type RiskOperation, type Result } from "@donordesk/domain";

import { ListFormViewsHandler, SaveFormViewHandler, DeleteFormViewHandler, ImportFromApiHandler, StampedCollectionRecords, type IPersonNotifier, type IProjectRoster, FormAutomationRunner, withFormAutomations, SetFormAutomationsHandler, GetFormRecordHistoryHandler, FindFormDuplicatesHandler, MergeFormRecordsHandler, LockedCollectionRecords, SetFormLocksHandler, ListMemberParametersHandler, SetMemberParameterHandler, RemoveMemberParameterHandler, AnalysePopulationHandler, GetMapContextHandler, UpdateMapContextHandler, GetFacilityTypesHandler, SaveFacilityTypesHandler, GetOfflineBasemapHandler, GetProjectMapPointsHandler, ExportPlacesHandler, ExportPlaceResultsHandler, CanvasPresenceHandler, InMemoryPresence, ListMyCanvasSubscriptionsHandler, SubscribeToCanvasHandler, UnsubscribeFromCanvasHandler, RunCanvasSubscriptionsHandler, ListPlaceFlowsHandler, AddPlaceFlowHandler, RemovePlaceFlowHandler, BuildDataWorkbookHandler, ListMyAlertsHandler, AddAlertHandler, RemoveAlertHandler, RunDataAlertsHandler, AddSetupLibraryHandler, UpdateTemplateRequirementsHandler, UpdateTemplateMetadataHandler, ReextractTemplateHandler, MarkTemplateReviewedHandler, GetTemplateHandler, GetTemplateVersionHandler, GetTemplateOriginalFileHandler, SetTemplateLibraryHandler, SetDefaultTemplateHandler, ListLibraryTemplatesHandler, CloneTemplateHandler, ParseTemplateFileHandler, PreviewTemplateBriefHandler, TemplateExtractionRunner, PeriodTemplateResolver, type ITemplateExtractionService, type ILLMProvider, SignUpHandler, LoginHandler, InviteUserHandler, ListPendingInvitationsHandler, AcceptInvitationHandler, ChangeRoleHandler, SetUserStatusHandler, CancelInvitationHandler, ChangePasswordHandler, GetMyProfileHandler, UpdateMyProfileHandler, SetMyAvatarHandler, RemoveMyAvatarHandler, GetAvatarHandler, RequestPasswordResetHandler, ConfirmPasswordResetHandler, UpdateOrganizationHandler, UpdateOrganizationReportingDefaultsHandler, ConnectGoogleDriveHandler, GoogleSignInHandler, LinkGoogleDriveEvidenceHandler, ListUsersHandler, IssueScimCredentialHandler, ListScimCredentialsHandler, RevokeScimCredentialHandler, CreateProjectHandler, CreateDemoProjectHandler, DeleteDemoProjectHandler, UpdateProjectHandler, ArchiveProjectHandler, RestoreProjectHandler, ListProjectsHandler, CheckProjectCodeHandler, GetProjectHandler, AssignProjectMemberHandler, UpdateProjectMemberHandler, RemoveProjectMemberHandler, ListProjectMembersHandler, UploadTemplateHandler, DetectTemplateRegionsHandler, UpdateTemplateMappingHandler, ApproveTemplateMappingHandler, LockTemplateMappingHandler, UpdateTemplateSectionsHandler, DeleteTemplateHandler, ListTemplatesHandler, CreateLogframeItemHandler, UpdateLogframeItemHandler, GetFrameworkDocumentHandler, MoveLogframeItemHandler, ImportLogframeHandler, CopyProjectSetupHandler, ImportIndicatorsHandler, CreateIndicatorHandler, UpdateIndicatorSemanticsHandler, UpdateIndicatorHandler, MoveIndicatorHandler, ArchiveIndicatorHandler, RestoreIndicatorHandler, ListArchivedIndicatorsHandler, IndicatorApprovalGuard, FrameworkApprovalReader, ActivityApprovalGuard, DefaultTemplateResolver, ChangePeriodTemplateHandler, ResubmitActivityHandler, WithdrawActivityHandler, RestoreActivityHandler, BulkReviewActivitiesHandler, GetDefaultTemplatesHandler, CreateAllPeriodsHandler, EvidenceLinkService, ActivityLinkResolver, PlanDeliveryService, GetPlanStorySuggestionHandler, GetPortfolioIndicatorsHandler, RunAutomationsHandler, SetWorkPlanningVisibilityHandler, ListProjectPeopleHandler, CreateRiskHandler, UpdateRiskHandler, CloseRiskHandler, ListRisksHandler, ListPlacesHandler, CreatePlaceHandler, UpdatePlaceHandler, ArchivePlaceHandler, SetPlaceGeometryHandler, ClearPlaceGeometryHandler, GetPlaceGeometryHandler, ImportPlacesHandler, SeedPlacesFromBoundariesHandler, ResolvePlacesHandler, ListUnconfirmedLocationsHandler, ListCollectionFormsHandler, GetCollectionFormHandler, SaveCollectionFormHandler, SetCollectionFormStatusHandler, DeleteDraftCollectionFormHandler, SubmitCollectionRecordHandler, ListCollectionRecordsHandler, ReviewCollectionRecordHandler, CreateCollectionLinkHandler, ListCollectionLinksHandler, RevokeCollectionLinkHandler, ResolveCollectionLinkHandler, PublicCollectionFormHandler, PublicSubmitCollectionRecordHandler, PreviewCollectionTotalsHandler, ApplyCollectionTotalsHandler, GetCollectionSheetTemplateHandler, ImportCollectionRecordsHandler, UploadCollectionFileHandler, GetCollectionFileHandler, GetOfflinePackHandler, ListDashboardsHandler, GetDashboardHandler, SaveDashboardHandler, AddDashboardWidgetHandler, DeleteDashboardHandler, GetDashboardDataHandler, PreviewDashboardChartsHandler, ShareMapReader, ResolveDatasetsHandler, ListSavedChartsHandler, ListBookmarksHandler, ListHomePinsHandler, ListMapOverlaysHandler, SetDashboardFeaturedHandler, IsDashboardFeaturedHandler, AddMapOverlayHandler, ReadMapOverlayHandler, RemoveMapOverlayHandler, AddHomePinHandler, MoveHomePinHandler, RemoveHomePinHandler, GetHomeLayoutHandler, SaveHomeLayoutHandler, ResetHomeLayoutHandler, ListSavedReportsHandler, SaveSavedReportHandler, DeleteSavedReportHandler, AddBookmarkHandler, RemoveBookmarkHandler, DatasetExtrasService, CountFactsService, ListDashboardTemplatesHandler, GetDashboardTemplateHandler, SaveDashboardTemplateHandler, DeleteDashboardTemplateHandler, ApplyDashboardTemplateHandler, GetSavedChartHandler, SaveSavedChartHandler, DeleteSavedChartHandler, GetIndicatorValueHistoryHandler, GetIndicatorEntryFileHandler, ParseIndicatorWorkbookHandler, CreateDashboardShareHandler, ListDashboardSharesHandler, RevokeDashboardShareHandler, ResolveDashboardShareHandler, PublicDashboardHandler, PublicDashboardMapResultsHandler, GetProjectPlaceResultsHandler, SubmitPeriodIndicatorUpdatesHandler, ReturnPeriodIndicatorUpdatesHandler, SetPeriodEntryWindowHandler, CreateApiKeyHandler, ListApiKeysHandler, RevokeApiKeyHandler, ApiKeyAuthenticator, CreateWebhookEndpointHandler, ListWebhookEndpointsHandler, UpdateWebhookEndpointHandler, DeleteWebhookEndpointHandler, ListWebhookDeliveriesHandler, WebhookDispatcher, ListApiProjectsHandler, GetActivityFileNeedsHandler, ProjectHealthService, VisibleProjects, GetDeliveryHealthHandler, GetEntryDueDaysHandler, SetEntryDueDaysHandler, GetPortfolioHealthHandler, GetPortfolioOverviewHandler, GetDonorIndicatorMappingHandler, SetDonorIndicatorMappingHandler, ReviewEvidenceHandler, GetManagementReportHandler, RecordAdaptationHandler, UpdateAdaptationHandler, ListAdaptationsHandler, DemoContentSeeder, GetRiskTrendHandler, RefreshProjectRiskHandler, CreateTaskHandler, CompleteTaskHandler, CancelTaskHandler, ListAssignmentsHandler, ListTeamWorkHandler, SetIndicatorOwnerHandler, SetPeriodOwnerHandler, AssignChecklistItemHandler, AssignmentQueue, TaskReconciler, GetPeriodOptionsHandler, PlanClosingReportHandler, StartClosingReportHandler, GetEvidenceSupportHandler, ResolveSectionFlagsHandler, ConfirmIndicatorSemanticsHandler, VerifyPeriodIndicatorUpdatesHandler, CreateIndicatorUpdateHandler, ParseUploadedFileHandler, ExportOrganizationHandler, UploadMapLayerHandler, GetMapLayerHandler, ReadMapLayerHandler, RemoveMapLayerHandler, UploadBoundaryLayerHandler, ListBoundaryLayersHandler, ReadBoundaryLayerHandler, RemoveBoundaryLayerHandler, LogframeVersioner, withLogframeVersioning, ListLogframeVersionsHandler, GetLogframeChangesHandler, ApproveLogframeVersionHandler, SetRequireEvidenceForVerificationHandler, VerificationEvidencePolicy, CompleteMfaLoginHandler, GetMfaStatusHandler, BeginMfaEnrollmentHandler, EnableMfaHandler, DisableMfaHandler, ResetUserMfaHandler, ListFundingHandler, SaveProgrammeHandler, SaveGrantHandler, PlaceProjectHandler, BulkUpsertIndicatorUpdatesHandler, ListPeriodIndicatorsHandler, ParseIndicatorSheetHandler, VerifyIndicatorUpdateHandler, RequestIndicatorUpdateCorrectionHandler, RejectIndicatorUpdateHandler, ListIndicatorUpdatesHandler, GetProjectDataSheetHandler, GetProjectInfographicDataHandler, SectionDataChartsHandler, ReopenReportHandler, ImportDataSheetHandler, ListLogframeHandler, ListIndicatorsHandler, UploadEvidenceHandler, ImportEvidenceHandler, SuggestEvidenceTagsHandler, AcceptEvidenceTagsHandler, SetEvidencePeriodHandler, PersistEvidenceTagsHandler, VerifyEvidenceHandler, SearchEvidenceHandler, GetEvidenceHandler, CreateActivityUpdateHandler, ImportActivitiesHandler, PolishActivityHandler, ReviewActivityHandler, ListActivitiesHandler, GetActivityHandler, UpdateActivityHandler, AttachEvidenceHandler, DetachEvidenceHandler, SuggestEvidenceLinksHandler, CreateReportingPeriodHandler, EnsureAutoPeriodHandler, ListReportingPeriodsHandler, GenerateReportDraftHandler, GetReportDraftHandler, GetSmartReviewHandler, UpdateReportSectionHandler, CreateReportSectionHandler, DeleteReportSectionHandler, ReorderReportSectionsHandler, UpdateReportSectionChartHandler, RefreshSectionChartsHandler, SectionChartService, ApproveReportSectionHandler, SubmitReportForReviewHandler, CancelReportGenerationHandler, ActivateReportDraftHandler, ApproveReportHandler, RejectReportHandler, ResolveReportClaimHandler, BulkResolveReportClaimHandler, UpdateReportingPeriodStoryHandler, UpdateReportingPeriodScopeHandler, CancelReportingPeriodHandler, MarkSummaryCurrentHandler, ConfirmClaimMatchesIndicatorHandler, SetStandingStatementHandler, SetTemplateDefaultForTypeHandler, SetRequireSecondApproverHandler, BulkVerifyEvidenceHandler, GetComplianceNotesHandler, SaveSectionNoteHandler, RestoreReportingPeriodHandler, ConvertPeriodToFinalHandler, FinanceInputsService, GetPeriodFinanceHandler, SavePeriodFinanceHandler, PreviewPeriodFinanceImportHandler, VerifyPeriodFinanceHandler, ImportPeriodIndicatorValuesHandler, ProposeFieldReportExtractionHandler, ApplyFieldReportExtractionHandler, DetectMissingEvidenceHandler, ResolveChecklistItemHandler, BulkResolveChecklistHandler, ListChecklistHandler, ListAiSectionRunsHandler, RequestIdempotencyService, ChecklistReconciler, CalculateReadinessHandler, RecomputeReadinessHandler, GenerateChecklistHandler, RewriteReportSectionHandler, IndicatorAnalyticsService, InferredReportPlanner, CreateExportHandler, GetExportPreflightHandler, RunExportHandler, RunRemindersHandler, GetNotificationPreferencesHandler, UpdateNotificationPreferencesHandler, PersonNotifier, ReportNotifier, AddCommentHandler, ResolveCommentHandler, ReopenCommentHandler, ListCommentsHandler, ListNotificationsHandler, MarkNotificationReadHandler, ListAuditLogHandler, RecordLegalConsentHandler, GetLegalConsentHandler, GetProjectSetupHandler, AcknowledgeProjectSetupHandler, RetryProjectWorkspaceHandler, RepairProjectWorkspaceHandler, ListWorkspaceFilesHandler, ProvisionTenantWorkspacesHandler, SetupOrganisationFoldersHandler, ImportDriveFileHandler, GetReportingProfileHandler, UpsertReportingProfileHandler, ProjectReadinessService, UuidIdGenerator, type SystemClock, SystemClock as SystemClockImpl, ProvisionTenantHandler, EntitlementService, CreateCheckoutHandler, CreateTopupCheckoutHandler, SubmitContactSalesInquiryHandler, SubmitNonprofitVerificationHandler, ApproveNonprofitVerificationHandler, RejectNonprofitVerificationHandler, ListPendingNonprofitVerificationsHandler, ListCreditPacksHandler, CompCreditPackHandler, RefundCreditPackHandler, CreateCustomerPortalHandler, GetBillingSummaryHandler, ProcessBillingWebhookHandler, ExpireLocalTrialsHandler, ReconcileBillingSubscriptionsHandler, RunNonprofitStepUpHandler, ReconcileManagedStorageUsageHandler, ReleaseStaleUsageReservationsHandler, RetryBillingInboxHandler, RunGrandfatherCreditCutoverHandler, RunGrandfatherByoLlmHandler, BillingSubscriptionSynchronizer, ReportRevisionService, ReportAssuranceService, RecordChunkBuilder, LintGrounding, GetReportAssuranceHandler, ReassessReportRevisionHandler, ResolveEffectiveRequirementsHandler, UpsertRequirementPackHandler, ListRequirementPacksHandler, ActivateRequirementPackHandler, UpsertAwardOverrideHandler, CreateSubmissionSnapshotHandler, RegenerateReportSectionHandler, ReopenReportClaimHandler, ApplyClaimSuggestionHandler, GetClaimSuggestionHandler, ListSectionRevisionsHandler, ReportGenerationContextBuilder, SectionGenerationService, AiCreditGate, UpdateAgentMemorySettingsHandler, UpdateAskSettingsHandler, UpdateMfaRequirementHandler, AskProjectHandler, GetAskAccessHandler, withWebhookEmission, ListConnectorsHandler, SaveConnectorHandler, DeleteConnectorHandler, SyncConnectorHandler, ExtractAgentMemoryHandler, ListPendingAgentMemoryHandler, ApproveAgentMemoryHandler, RejectAgentMemoryHandler, DeactivateAgentMemoryHandler, AutoReviewService, QuickEnterIndicatorValueHandler, SetSimpleReviewHandler, SetFrameworkVocabularyHandler, CreateFormFromIndicatorHandler, UpdateSetupAssistSettingsHandler, StartSetupExtractionHandler, GetSetupProposalHandler, ListSetupProposalsHandler, EditSetupProposalHandler, RerunSetupAreaHandler, SetSetupDocumentKindHandler, GetSetupSourcePassageHandler, DiscardSetupProposalHandler, StartBlankSetupHandler, GetSetupDraftHandler, EditSetupDraftHandler, ApplyDefaultPackHandler, ListOrganisationPacksHandler, SaveOrganisationPackHandler, RemoveOrganisationPackHandler, ChangeSetupProposalHandler, SignOffSetupHandler, LaunchProjectHandler, PreviewSetupApplyHandler, ApplySetupProposalHandler, SetProjectDeadlineOffsetHandler, ClaimingCollectionRecords, LookupResolver, RecordEntryValueReader, SetFormAccessHandler, ProposeFormFromXlsFormHandler, CheckFormRepeatsHandler, PackListEntries } from "@donordesk/application";
import { VisualDataService, QueryVisualDataHandler, GetVisualDataCatalogueHandler, GetVisualDataVersionHandler, createSourceReaders, withDataVersioning } from "@donordesk/application";
import { processDataVersions } from "./visual-data/in-memory-data-versions.js";
import { processPresence } from "./canvas/presence.js";
import type { IJobQueue, IReportDraftGenerator, INotificationPort, IAgentMemoryRepository, IAgentMemoryExtractor } from "@donordesk/application";
import { EmailAdapter } from "./comms/email.js";
import { LocalSmtpEmailAdapter } from "./comms/local-smtp-email.js";
import { PostmarkNotificationAdapter, FanOutNotificationAdapter } from "./comms/postmark-notification-adapter.js";
import { ConsoleContactSalesNotifier } from "./comms/console-contact-sales-notifier.js";
import { EmailContactSalesNotifier } from "./comms/email-contact-sales-notifier.js";

import {
  PrismaOrganizationRepository,
  PrismaUserRepository,
  PrismaUserProfileRepository,
  PrismaInvitationRepository,
  PrismaPasswordResetTokenRepository,
  PrismaScimCredentialRepository,
} from "./repositories/identity.js";
import { PrismaProjectRepository } from "./repositories/projects.js";
import { PrismaDemoProjectRepository } from "./repositories/demo.js";
import { PrismaProjectMemberRepository } from "./repositories/project-members.js";
import {
  PrismaProjectSetupRepository,
  PrismaReportingProfileRepository,
} from "./repositories/setup.js";
import { PrismaPeriodFinancialRepository } from "./repositories/finance.js";
import {
  PrismaBillingSubscriptionRepository,
  PrismaEntitlementGrantRepository,
  PrismaUsageCounterRepository,
  PrismaBillingEventInboxRepository,
  PrismaTrialIdentityRepository,
  PrismaPurchasedCreditPackRepository,
  PrismaNonprofitVerificationRepository,
  PrismaPlatformLlmConfigRepository,
  PrismaLlmUsageRepository,
  PrismaPlanCatalogRepository,
} from "./repositories/billing.js";
import { PrismaDonorTemplateRepository } from "./repositories/templates.js";
import {
  PrismaLogframeRepository,
  PrismaIndicatorRepository,
  PrismaIndicatorUpdateRepository,
} from "./repositories/logframe.js";
import { PrismaEvidenceRepository, PrismaEvidenceUseGuard } from "./repositories/evidence.js";
import { PrismaIdempotencyRepository } from "./repositories/idempotency.js";
import { PrismaRequestIdempotencyRepository } from "./repositories/request-idempotency.js";
import { PrismaActivityUpdateRepository } from "./repositories/activities.js";
import { PrismaProjectRiskRepository } from "./repositories/risks.js";
import { PrismaDonorIndicatorMappingRepository } from "./repositories/donor-indicator-mapping.js";
import { PrismaAdaptationRepository } from "./repositories/adaptations.js";
import { RiskReviewAssignmentSource } from "./assignment-sources/risk-review-source.js";
import { PrismaCollectionFactsReader, PrismaRiskTrendStore, PrismaEntryDueDays } from "./repositories/health.js";
import { IndicatorValueAssignmentSource } from "./assignment-sources/indicator-value-source.js";
import { PrismaReminderLedger, PrismaNotificationPreferences, PrismaReminderAudience } from "./repositories/reminders.js";
import { PrismaCommentTargets } from "./repositories/comment-targets.js";
import { PrismaProjectTaskRepository, PrismaTaskSubjectResolver, PrismaTaskFactsReader, PrismaProjectRoster } from "./repositories/tasks.js";
import { TaskAssignmentSource } from "./assignment-sources/task-source.js";
import { PlanItemAssignmentSource } from "./assignment-sources/plan-item-source.js";
import { ChecklistAssignmentSource } from "./assignment-sources/checklist-source.js";
import { ReportDeadlineAssignmentSource } from "./assignment-sources/report-deadline-source.js";
import { EvidenceReviewAssignmentSource, ActivityReviewAssignmentSource, ActivityFixAssignmentSource, ValueReviewAssignmentSource, RecordReviewAssignmentSource } from "./assignment-sources/review-sources.js";
import { PrismaPortfolioValueReader } from "./repositories/portfolio.js";
import { PrismaDeliveryFactsReader } from "./repositories/workplan.js";
import {
  PrismaReportingPeriodRepository,
  PrismaReportDraftRepository,
  PrismaReportSectionRepository,
} from "./repositories/reporting.js";
import {
  PrismaReportPlanRepository,
  PrismaReportClaimRepository,
  PrismaReportGenerationRunRepository,
  PrismaDonorTemplateMappingRepository,
} from "./repositories/report-intelligence.js";
import {
  PrismaReportRevisionRepository,
  PrismaSubmissionSnapshotRepository,
  PrismaRequirementPackRepository,
  PrismaAwardOverrideRepository,
  PrismaResolvedRequirementsRepository,
} from "./repositories/report-revisions.js";
import { PrismaReportArtifactRepository } from "./repositories/report-artifact-repository.js";
import { PrismaAgentMemoryRepository } from "./repositories/agent-memory-repository.js";
import { DeterministicMemoryExtractor } from "./memory/deterministic-memory-extractor.js";
import { createAgentMemoryLookup } from "./llm/agent-memory-brief.js";
import { PrismaChecklistRepository } from "./repositories/checklist.js";
import { PrismaExportRepository } from "./repositories/exports.js";
import {
  PrismaCommentRepository,
  PrismaNotificationRepository,
  PrismaAuditRepository,
} from "./repositories/support.js";

import { JwtAuthProvider } from "./auth/jwt.js";
import { OidcAuthProvider } from "./auth/oidc.js";
import { GoogleSignInConnector } from "./auth/google-sign-in.js";
import { LocalStorage } from "./storage/local-storage.js";
import { PrismaTenantMapLayerRepository } from "./repositories/tenant-map-layer.js";
import { PrismaTenantBoundaryLayerRepository } from "./repositories/tenant-boundary-layer.js";
import { PrismaPlaceRepository, PrismaPlaceUsageReader } from "./repositories/places.js";
import { PrismaCollectionFormRepository, PrismaCollectionRecordRepository, PrismaCollectionLinkRepository, PrismaCollectionFileRepository } from "./repositories/collection.js";
import { PrismaFormUniqueKeys } from "./repositories/form-unique-keys.js";
import { PrismaMemberParameters } from "./repositories/member-parameters.js";
import { PrismaFormSerials } from "./repositories/form-serials.js";
import { PrismaFormViews } from "./repositories/form-views.js";
import { PrismaEntryStore, PrismaListStore } from "./repositories/records.js";
import { PrismaListSettings } from "./repositories/records-extras.js";
import { ExcelSheetsReader } from "./parsers/xlsx-sheets.js";
import { PrismaTrialStatus } from "./repositories/trial-status.js";
import { PrismaBudgetRepository } from "./repositories/work-plan/budget.js";
import { PrismaMyWeekReader } from "./repositories/work-plan/my-week.js";
import { createMealModule, type MealModule } from "./container/meal-module.js";
import { createRecordsModule, type RecordsModule } from "./container/records-module.js";
import { PrismaDashboardRepository, PrismaDashboardLinkRepository, PrismaSavedChartRepository, PrismaBookmarkRepository, PrismaDataAlertRepository, PrismaHomePinRepository, PrismaHomeLayoutRepository, PrismaMapContextRepository, PrismaMapOverlayRepository, PrismaFeaturedDashboardRepository, PrismaSavedReportRepository, PrismaDashboardTemplateRepository } from "./repositories/dashboards.js";
import { PrismaFacilityTypeRepository } from "./repositories/facility-types.js";
import { PrismaFacilityFieldRepository } from "./repositories/facility-fields.js";
import { GetFacilityRegistryHandler, SaveFacilityFieldsHandler, SetFacilityDetailsHandler, ImportFacilitySheetHandler } from "@donordesk/application";
import { EnvConnectorSecrets, PrismaDataConnectorRepository, SafeConnectorHttp, SafeJsonFetch } from "./integrations/connector-adapters.js";
import { PrismaApiKeyRepository, PrismaWebhookRepository } from "./repositories/integrations.js";
import { WebhookDeliveryRunner } from "./integrations/webhook-runner.js";
import { randomBytes as nodeRandomBytes } from "node:crypto";
import { PrismaInfographicRepository, PrismaInfographicAssetRepository, PrismaBrandKitRepository, PrismaInfographicUserTemplateRepository, PrismaInfographicShareRepository } from "./repositories/infographics.js";
import { SharpImageNormalizer } from "./infographics/image-normalizer.js";
import { InfographicComposerRenderer, PrismaOrganizationBrandReader } from "./infographics/renderer.js";
import { ListCanvasesHandler, GetCanvasHandler, CreateCanvasHandler, SaveCanvasHandler, DeleteCanvasHandler, DuplicateCanvasHandler, ConvertDashboardHandler, ConvertInfographicHandler, ResolveCanvasHandler, ExportCanvasHandler, dataTablesFrom } from "@donordesk/application";
import { PrismaCanvasRepository } from "./repositories/canvas.js";
import { PrismaCanvasAiSetting, PrismaCanvasExportRepository, PrismaCanvasShareLinkRepository, PrismaCanvasVersionRepository } from "./repositories/canvas-publishing.js";
import { CreateCanvasShareHandler, DraftCanvasTextHandler, GetCanvasExportFileHandler, GetCanvasShareFileHandler, GetPublicCanvasAssetHandler, ListCanvasExportsHandler, ListCanvasSharesHandler, ListCanvasVersionsHandler, PublicCanvasHandler, PublishCanvasHandler, ResolveCanvasShareHandler, ReviewCanvasHandler, RevokeCanvasShareHandler, RunCanvasSnapshotsHandler, SetCanvasSnapshotsHandler } from "@donordesk/application";
import { CreateInfographicHandler, UpdateInfographicHandler, ListProjectInfographicsHandler, GetInfographicHandler, DeleteInfographicHandler, ExportInfographicHandler, ListInfographicExportsHandler, GetInfographicExportFileHandler, InfographicRenderService, PreviewInfographicHandler, GetInfographicSuggestionsHandler, GetInfographicAiTextHandler, SuggestPresenceRowsHandler, ListInfographicTemplatesHandler, SaveInfographicTemplateHandler, DeleteInfographicTemplateHandler, UploadInfographicAssetHandler, ListInfographicAssetsHandler, GetInfographicAssetFileHandler, RemoveInfographicAssetHandler, GetBrandKitHandler, SaveBrandKitHandler, InfographicNotifier, InfographicReviewHandler, CreateInfographicShareLinkHandler, ListInfographicShareLinksHandler, RevokeInfographicShareLinkHandler, ResolveInfographicShareHandler, GenerateInfographicVariantsHandler, SectionInfographicsHandler, GetPortfolioInfographicDataHandler, AutoRefreshInfographicsHandler } from "@donordesk/application";
import { EvidenceStorageResolver } from "./storage/router.js";
import { ProjectWorkspaceServiceResolver, PrismaWorkspaceNameProvider } from "./storage/workspace-router.js";
import { PrismaGoogleDriveTokenStore } from "./storage/prisma-google-drive-token-store.js";
import { GoogleDriveOAuthConnector } from "./storage/google-drive-oauth.js";
import { GoogleDriveFileReader } from "./storage/google-drive.js";
import { GoogleDriveWorkspaceDrive } from "./storage/google-drive-workspace.js";
import { GoogleDriveSetupDocuments } from "./storage/google-drive-setup-documents.js";
import { DriveRoutingStorage, GoogleDriveMediaStore } from "./storage/google-drive-media.js";
import { GoogleSheetsReader } from "./storage/google-sheets-reader.js";
import { PrismaGoogleDriveCredentialStore } from "./storage/google-drive-credentials.js";
import { TolerantDocumentParser } from "./parsers/document-parser.js";
import { OcrFallbackDocumentParser } from "./parsers/ocr-fallback-parser.js";
import { withEncryptionAtRest } from "./storage/at-rest-encryption.js";
import { MammothDonorTemplateStructureParser } from "./parsers/donor-template-structure-parser.js";
import { HttpDonorTemplateWorkerClient } from "./llm/donor-template-worker-client.js";
import { FallbackTemplateExtractionService, HeuristicTemplateExtractor, LlmTemplateExtractor, TemplateExtractionQuota, TEMPLATE_EXTRACTION_OPERATION, TocTemplateExtractor } from "./llm/template-extraction/index.js";
import { UsageRecordingLlmProvider } from "./llm/usage-recording-provider.js";
import { CompositeStructuredDocumentParser } from "./parsers/structured/index.js";
import { StorageTemplateFileStore } from "./storage/template-file-store.js";
import { NarratorBriefRenderer } from "./llm/narrator-brief-renderer.js";
import { StubEvidenceTagger } from "./llm/evidence-tagger.js";
import { StubActivityPolisher } from "./llm/activity-polisher.js";
import { StubReportDraftGenerator } from "./llm/report-draft-generator.js";
import { createLLMProvider } from "./llm/factory.js";
import { PlatformLlmConfigResolver, type ResolvedLlmConfig } from "./llm/llm-config-resolver.js";
import { LlmReportDraftGenerator } from "./llm/llm-report-draft-generator.js";
import { AiReporterDraftGenerator } from "./llm/ai-reporter-draft-generator.js";
import { HttpWorkerClient } from "./llm/ai-reporter-worker-client.js";
import { createEmbeddingGenerator } from "./llm/embedding-generator.js";
import { PrismaEmbeddingStore } from "./repositories/embedding-store.js";
import { PrismaEvidenceDirectory, PrismaReportInputsChangeReader } from "./repositories/report-editor-read-models.js";
import { InMemorySectionRegenerationTracker } from "./repositories/section-regeneration-tracker.js";
import { DeterministicPriorPeriodService } from "./llm/prior-period.js";
import { DeterministicClaimVerifier } from "./llm/claim-verifier.js";
import { DeterministicAssertionExtractor } from "./llm/assertion-extractor.js";
import { Sha256HashService } from "./llm/hash-service.js";
import { DeterministicRequirementResolver } from "./llm/requirement-resolver.js";
import { ChecklistUnsupportedClaimProjector } from "./llm/checklist-projector.js";
import { EvidencePackageBuilder } from "./ai/evidence-package-builder.js";
import { StubChecklistDetector } from "./llm/checklist-detector.js";
import { DefaultExportBuilder } from "./exports/builder.js";
import { createLogger } from "./observability/logger.js";
import { isTruthyFlag } from "./observability/feature-flags.js";
import {
  LoggingNotificationAdapter,
} from "./support.js";
import { OutboxEventBus, DEFAULT_EVENT_TO_JOB } from "./events/outbox-event-bus.js";
import { createJobQueue } from "./jobs/index.js";
import { JobRetryRunner } from "./jobs/retry-runner.js";
import { OrganizationExporter } from "./exports/organization-exporter.js";
import { ExcelTablesWorkbookWriter } from "./exports/tables-workbook.js";
import { PrismaPlaceFlowRepository } from "./repositories/place-flows.js";
import { PrismaCanvasSubscriptionRepository } from "./repositories/canvas-subscriptions.js";
import { PrismaFailedJobStore } from "./repositories/failed-jobs.js";
import { PrismaLogframeVersionRepository } from "./repositories/logframe-versions.js";
import { PrismaFundingRepository } from "./repositories/funding.js";
import { TotpMfaService } from "./auth/totp-mfa-service.js";
import { createBillingProvider } from "./billing/index.js";
import { InMemoryPasswordResetRateLimiter } from "./security/password-reset-rate-limiter.js";

export interface Container {
  prisma: PrismaClient;
  /**
   * Waits for work a handler started in the background (section-wise
   * generation, single-section regeneration). The api calls it before
   * disconnecting a request's database client, so background writes never
   * run on a closed connection. The response itself is not delayed.
   */
  settleBackgroundWork(): Promise<void>;
  auth: JwtAuthProvider | OidcAuthProvider;
  storage: LocalStorage;
  evidenceStorage: EvidenceStorageResolver;
  googleDriveOAuth: GoogleDriveOAuthConnector;
  googleDriveCredentials: PrismaGoogleDriveCredentialStore;
  driveFileReader: GoogleDriveFileReader;
  parser: OcrFallbackDocumentParser;
  logger: ReturnType<typeof createLogger>;
  ids: UuidIdGenerator;
  clock: SystemClock;
  events: OutboxEventBus;
  /** Re-hands jobs the API could not queue; the api runs it on a timer. */
  jobRetry: JobRetryRunner;
  /** Sends queued webhook deliveries; the api runs it on a timer. */
  webhookRunner: WebhookDeliveryRunner;
  /** Where the rest of the system says "this happened": queues deliveries, never sends, never throws. */
  webhookDispatcher: WebhookDispatcher;
  /** Turns an API key header into a principal (admin container only: the caller's organisation is not yet known). */
  apiKeyAuth: ApiKeyAuthenticator;
  failedJobs: PrismaFailedJobStore;
  notify: INotificationPort;
  jobQueue: IJobQueue;
  evidenceTagger: StubEvidenceTagger;
  activityPolisher: StubActivityPolisher;
  templateExtraction: ITemplateExtractionService;
  structuredParser: CompositeStructuredDocumentParser;
  templateFiles: StorageTemplateFileStore;
  checklistDetector: StubChecklistDetector;
  exportBuilder: DefaultExportBuilder;
  // Repositories
  organizations: PrismaOrganizationRepository;
  users: PrismaUserRepository;
  invitations: PrismaInvitationRepository;
  passwordResetTokens: PrismaPasswordResetTokenRepository;
  scimCredentials: PrismaScimCredentialRepository;
  /** Resolves a public share link (the visitor has no session): only meaningful on the admin container. */
  resolveInfographicShare: ResolveInfographicShareHandler;
  /** Finds which form (and organisation) a public collection link opens: only meaningful on the admin container. */
  resolveCollectionLink: ResolveCollectionLinkHandler;
  /** Phase 70: the public feedback pages look up a link token or a follow-up code on the admin container. */
  resolveFeedbackLink: MealModule["resolveFeedbackLink"];
  resolveEntryLink: RecordsModule["resolveEntryLink"];
  publicFeedbackStatus: MealModule["publicFeedbackStatus"];
  /** Finds which dashboard (and organisation) a public share link opens: only meaningful on the admin container. */
  resolveDashboardShare: ResolveDashboardShareHandler;
  /** Finds which canvas (and organisation) a public link opens: only meaningful on the admin container. */
  resolveCanvasShare: ResolveCanvasShareHandler;
  passwordResetRateLimiter: InMemoryPasswordResetRateLimiter;
  billingSubscriptions: PrismaBillingSubscriptionRepository;
  entitlementGrants: PrismaEntitlementGrantRepository;
  usageCounters: PrismaUsageCounterRepository;
  billingInbox: PrismaBillingEventInboxRepository;
  trialIdentities: PrismaTrialIdentityRepository;
  purchasedCreditPacks: PrismaPurchasedCreditPackRepository;
  llmUsage: PrismaLlmUsageRepository;
  planCatalog: PrismaPlanCatalogRepository;
  billingProvider: ReturnType<typeof createBillingProvider>;
  projects: PrismaProjectRepository;
  demoProjects: PrismaDemoProjectRepository;
  projectMembers: PrismaProjectMemberRepository;
  projectSetup: PrismaProjectSetupRepository;
  reportingProfiles: PrismaReportingProfileRepository;
  readiness: ProjectReadinessService;
  projectWorkspace: ProjectWorkspaceServiceResolver;
  templates: PrismaDonorTemplateRepository;
  logframe: PrismaLogframeRepository;
  indicators: PrismaIndicatorRepository;
  indicatorUpdates: PrismaIndicatorUpdateRepository;
  evidence: PrismaEvidenceRepository;
  idempotency: PrismaIdempotencyRepository;
  /** Makes a create request repeatable under an `Idempotency-Key` (the first response is replayed). */
  requestIdempotency: RequestIdempotencyService;
  activities: PrismaActivityUpdateRepository;
  periods: PrismaReportingPeriodRepository;
  drafts: PrismaReportDraftRepository;
  sections: PrismaReportSectionRepository;
  reportPlans: PrismaReportPlanRepository;
  reportClaims: PrismaReportClaimRepository;
  generationRuns: PrismaReportGenerationRunRepository;
  reportRevisions: PrismaReportRevisionRepository;
  reportArtifacts: PrismaReportArtifactRepository;
  agentMemory: PrismaAgentMemoryRepository;
  submissionSnapshots: PrismaSubmissionSnapshotRepository;
  requirementPacks: PrismaRequirementPackRepository;
  awardOverrides: PrismaAwardOverrideRepository;
  resolvedRequirements: PrismaResolvedRequirementsRepository;
  donorTemplateMappings: PrismaDonorTemplateMappingRepository;
  checklist: PrismaChecklistRepository;
  exports: PrismaExportRepository;
  comments: PrismaCommentRepository;
  notifications: PrismaNotificationRepository;
  audits: PrismaAuditRepository;
  // Handlers
  handlers: MealModule["handlers"] & RecordsModule["handlers"] & {
    signUp: SignUpHandler;
    login: LoginHandler;
    completeMfaLogin: CompleteMfaLoginHandler;
    getMfaStatus: GetMfaStatusHandler;
    beginMfaEnrollment: BeginMfaEnrollmentHandler;
    enableMfa: EnableMfaHandler;
    disableMfa: DisableMfaHandler;
    resetUserMfa: ResetUserMfaHandler;
    googleSignIn: GoogleSignInHandler;
    inviteUser: InviteUserHandler;
    listPendingInvitations: ListPendingInvitationsHandler;
    acceptInvitation: AcceptInvitationHandler;
    changeRole: ChangeRoleHandler;
    setUserStatus: SetUserStatusHandler;
    cancelInvitation: CancelInvitationHandler;
    changePassword: ChangePasswordHandler;
    getMyProfile: GetMyProfileHandler;
    updateMyProfile: UpdateMyProfileHandler;
    setMyAvatar: SetMyAvatarHandler;
    removeMyAvatar: RemoveMyAvatarHandler;
    getAvatar: GetAvatarHandler;
    requestPasswordReset: RequestPasswordResetHandler;
    confirmPasswordReset: ConfirmPasswordResetHandler;
    updateOrganization: UpdateOrganizationHandler;
    updateOrganizationReportingDefaults: UpdateOrganizationReportingDefaultsHandler;
    updateAgentMemorySettings: UpdateAgentMemorySettingsHandler;
    updateAskSettings: UpdateAskSettingsHandler;
    updateSetupAssistSettings: UpdateSetupAssistSettingsHandler;
    previewSetupApply: PreviewSetupApplyHandler;
    applySetupProposal: ApplySetupProposalHandler;
    startSetupExtraction: StartSetupExtractionHandler;
    getSetupProposal: GetSetupProposalHandler;
    listSetupProposals: ListSetupProposalsHandler;
    editSetupProposal: EditSetupProposalHandler;
    rerunSetupArea: RerunSetupAreaHandler;
    setSetupDocumentKind: SetSetupDocumentKindHandler;
    getSetupSourcePassage: GetSetupSourcePassageHandler;
    discardSetupProposal: DiscardSetupProposalHandler;
    startBlankSetup: StartBlankSetupHandler;
    getSetupDraft: GetSetupDraftHandler;
    editSetupDraft: EditSetupDraftHandler;
    applyDefaultPack: ApplyDefaultPackHandler;
    listOrganisationPacks: ListOrganisationPacksHandler;
    saveOrganisationPack: SaveOrganisationPackHandler;
    removeOrganisationPack: RemoveOrganisationPackHandler;
    changeSetupResults: ChangeSetupProposalHandler<ResultOperation>;
    addSetupLibrary: AddSetupLibraryHandler;
    changeSetupPlaces: ChangeSetupProposalHandler<PlaceOperation>;
    changeSetupPlan: ChangeSetupProposalHandler<PlanOperation>;
    changeSetupFinance: ChangeSetupProposalHandler<FinanceOperation>;
    changeSetupRisks: ChangeSetupProposalHandler<RiskOperation>;
    signOffSetup: SignOffSetupHandler;
    launchProject: LaunchProjectHandler;
    updateMfaRequirement: UpdateMfaRequirementHandler;
    askProject: AskProjectHandler;
    getAskAccess: GetAskAccessHandler;
    listConnectors: ListConnectorsHandler;
    saveConnector: SaveConnectorHandler;
    deleteConnector: DeleteConnectorHandler;
    syncConnector: SyncConnectorHandler;
    listPendingAgentMemory: ListPendingAgentMemoryHandler;
    approveAgentMemory: ApproveAgentMemoryHandler;
    rejectAgentMemory: RejectAgentMemoryHandler;
    deactivateAgentMemory: DeactivateAgentMemoryHandler;
    listUsers: ListUsersHandler;
    issueScimCredential: IssueScimCredentialHandler;
    listScimCredentials: ListScimCredentialsHandler;
    revokeScimCredential: RevokeScimCredentialHandler;
    createProject: CreateProjectHandler;
    createDemoProject: CreateDemoProjectHandler;
    deleteDemoProject: DeleteDemoProjectHandler;
    updateProject: UpdateProjectHandler;
    archiveProject: ArchiveProjectHandler;
    restoreProject: RestoreProjectHandler;
    listProjects: ListProjectsHandler;
    checkProjectCode: CheckProjectCodeHandler;
    getProject: GetProjectHandler;
    assignProjectMember: AssignProjectMemberHandler;
    updateProjectMember: UpdateProjectMemberHandler;
    removeProjectMember: RemoveProjectMemberHandler;
    listProjectMembers: ListProjectMembersHandler;
    getProjectSetup: GetProjectSetupHandler;
    acknowledgeProjectSetup: AcknowledgeProjectSetupHandler;
    retryProjectWorkspace: RetryProjectWorkspaceHandler;
    repairProjectWorkspace: RepairProjectWorkspaceHandler;
    listWorkspaceFiles: ListWorkspaceFilesHandler;
    provisionTenantWorkspaces: ProvisionTenantWorkspacesHandler;
    setupOrganisationFolders: SetupOrganisationFoldersHandler;
    importDriveFile: ImportDriveFileHandler;
    getReportingProfile: GetReportingProfileHandler;
    upsertReportingProfile: UpsertReportingProfileHandler;
    uploadTemplate: UploadTemplateHandler;
    detectTemplateRegions: DetectTemplateRegionsHandler;
    updateTemplateMapping: UpdateTemplateMappingHandler;
    approveTemplateMapping: ApproveTemplateMappingHandler;
    lockTemplateMapping: LockTemplateMappingHandler;
    updateTemplateSections: UpdateTemplateSectionsHandler;
    deleteTemplate: DeleteTemplateHandler;
    listTemplates: ListTemplatesHandler;
    getTemplate: GetTemplateHandler;
    getTemplateVersion: GetTemplateVersionHandler;
    getTemplateOriginalFile: GetTemplateOriginalFileHandler;
    parseTemplateFile: ParseTemplateFileHandler;
    updateTemplateRequirements: UpdateTemplateRequirementsHandler;
    updateTemplateMetadata: UpdateTemplateMetadataHandler;
    reextractTemplate: ReextractTemplateHandler;
    markTemplateReviewed: MarkTemplateReviewedHandler;
    setTemplateLibrary: SetTemplateLibraryHandler;
    setTemplateDefault: SetDefaultTemplateHandler;
    listLibraryTemplates: ListLibraryTemplatesHandler;
    cloneTemplate: CloneTemplateHandler;
    previewTemplateBrief: PreviewTemplateBriefHandler;
    createLogframeItem: CreateLogframeItemHandler;
    updateLogframeItem: UpdateLogframeItemHandler;
    getFrameworkDocument: GetFrameworkDocumentHandler;
    moveLogframeItem: MoveLogframeItemHandler;
    importLogframe: ImportLogframeHandler;
    copyProjectSetup: CopyProjectSetupHandler;
    importIndicators: ImportIndicatorsHandler;
    createIndicator: CreateIndicatorHandler;
    updateIndicatorSemantics: UpdateIndicatorSemanticsHandler;
    updateIndicator: UpdateIndicatorHandler;
    moveIndicator: MoveIndicatorHandler;
    archiveIndicator: ArchiveIndicatorHandler;
    restoreIndicator: RestoreIndicatorHandler;
    listLogframeVersions: ListLogframeVersionsHandler;
    getLogframeChanges: GetLogframeChangesHandler;
    approveLogframeVersion: ApproveLogframeVersionHandler;
    listFunding: ListFundingHandler;
    saveProgramme: SaveProgrammeHandler;
    saveGrant: SaveGrantHandler;
    placeProject: PlaceProjectHandler;
    listArchivedIndicators: ListArchivedIndicatorsHandler;
    confirmIndicatorSemantics: ConfirmIndicatorSemanticsHandler;
    verifyPeriodIndicatorUpdates: VerifyPeriodIndicatorUpdatesHandler;
    createIndicatorUpdate: CreateIndicatorUpdateHandler;
    parseUploadedFile: ParseUploadedFileHandler;
    exportOrganization: ExportOrganizationHandler;
    listCollectionForms: ListCollectionFormsHandler;
    getCollectionForm: GetCollectionFormHandler;
    saveCollectionForm: SaveCollectionFormHandler;
    createFormFromIndicator: CreateFormFromIndicatorHandler;
    setCollectionFormStatus: SetCollectionFormStatusHandler;
    deleteDraftCollectionForm: DeleteDraftCollectionFormHandler;
    submitCollectionRecord: SubmitCollectionRecordHandler;
    listCollectionRecords: ListCollectionRecordsHandler;
    reviewCollectionRecord: ReviewCollectionRecordHandler;
    setFormAccess: SetFormAccessHandler;
    setFormLocks: SetFormLocksHandler;
    findFormDuplicates: FindFormDuplicatesHandler;
    setFormAutomations: SetFormAutomationsHandler;
    runFormAutomations: FormAutomationRunner;
    getFormRecordHistory: GetFormRecordHistoryHandler;
    mergeFormRecords: MergeFormRecordsHandler;
    listMemberParameters: ListMemberParametersHandler;
    setMemberParameter: SetMemberParameterHandler;
    removeMemberParameter: RemoveMemberParameterHandler;
    checkFormRepeats: CheckFormRepeatsHandler;
    proposeFormFromXlsForm: ProposeFormFromXlsFormHandler;
    createCollectionLink: CreateCollectionLinkHandler;
    listCollectionLinks: ListCollectionLinksHandler;
    revokeCollectionLink: RevokeCollectionLinkHandler;
    publicCollectionForm: PublicCollectionFormHandler;
    publicSubmitCollectionRecord: PublicSubmitCollectionRecordHandler;
    previewCollectionTotals: PreviewCollectionTotalsHandler;
    applyCollectionTotals: ApplyCollectionTotalsHandler;
    getCollectionSheetTemplate: GetCollectionSheetTemplateHandler;
    importCollectionRecords: ImportCollectionRecordsHandler;
    importFromApi: ImportFromApiHandler;
    listFormViews: ListFormViewsHandler;
    saveFormView: SaveFormViewHandler;
    deleteFormView: DeleteFormViewHandler;
    uploadCollectionFile: UploadCollectionFileHandler;
    getCollectionFile: GetCollectionFileHandler;
    getOfflinePack: GetOfflinePackHandler;
    listDashboards: ListDashboardsHandler;
    getDashboard: GetDashboardHandler;
    saveDashboard: SaveDashboardHandler;
    addDashboardWidget: AddDashboardWidgetHandler;
    deleteDashboard: DeleteDashboardHandler;
    getDashboardData: GetDashboardDataHandler;
    previewDashboardCharts: PreviewDashboardChartsHandler;
    resolveDatasets: ResolveDatasetsHandler;
    queryVisualData: QueryVisualDataHandler;
    listMyAlerts: ListMyAlertsHandler;
    addAlert: AddAlertHandler;
    removeAlert: RemoveAlertHandler;
    runDataAlerts: RunDataAlertsHandler;
    getVisualDataCatalogue: GetVisualDataCatalogueHandler;
    getVisualDataVersion: GetVisualDataVersionHandler;
    listSavedCharts: ListSavedChartsHandler;
    listBookmarks: ListBookmarksHandler;
    listHomePins: ListHomePinsHandler;
    listMapOverlays: ListMapOverlaysHandler;
    setDashboardFeatured: SetDashboardFeaturedHandler;
    isDashboardFeatured: IsDashboardFeaturedHandler;
    addMapOverlay: AddMapOverlayHandler;
    readMapOverlay: ReadMapOverlayHandler;
    removeMapOverlay: RemoveMapOverlayHandler;
    addHomePin: AddHomePinHandler;
    moveHomePin: MoveHomePinHandler;
    removeHomePin: RemoveHomePinHandler;
    getHomeLayout: GetHomeLayoutHandler;
    saveHomeLayout: SaveHomeLayoutHandler;
    resetHomeLayout: ResetHomeLayoutHandler;
    listCanvases: ListCanvasesHandler;
    getCanvas: GetCanvasHandler;
    createCanvas: CreateCanvasHandler;
    saveCanvas: SaveCanvasHandler;
    deleteCanvas: DeleteCanvasHandler;
    duplicateCanvas: DuplicateCanvasHandler;
    convertDashboard: ConvertDashboardHandler;
    convertInfographic: ConvertInfographicHandler;
    resolveCanvas: ResolveCanvasHandler;
    exportCanvas: ExportCanvasHandler;
    buildDataWorkbook: BuildDataWorkbookHandler;
    publishCanvas: PublishCanvasHandler;
    listCanvasExports: ListCanvasExportsHandler;
    getCanvasExportFile: GetCanvasExportFileHandler;
    createCanvasShare: CreateCanvasShareHandler;
    listCanvasShares: ListCanvasSharesHandler;
    revokeCanvasShare: RevokeCanvasShareHandler;
    publicCanvas: PublicCanvasHandler;
    getCanvasShareFile: GetCanvasShareFileHandler;
    getPublicCanvasAsset: GetPublicCanvasAssetHandler;
    reviewCanvas: ReviewCanvasHandler;
    listCanvasVersions: ListCanvasVersionsHandler;
    draftCanvasText: DraftCanvasTextHandler;
    setCanvasSnapshots: SetCanvasSnapshotsHandler;
    runCanvasSnapshots: RunCanvasSnapshotsHandler;
    listMyCanvasSubscriptions: ListMyCanvasSubscriptionsHandler;
    subscribeToCanvas: SubscribeToCanvasHandler;
    unsubscribeFromCanvas: UnsubscribeFromCanvasHandler;
    runCanvasSubscriptions: RunCanvasSubscriptionsHandler;
    canvasPresence: CanvasPresenceHandler;
    setCanvasAi: { handle(tenantId: string, enabled: boolean): Promise<void> };
    listSavedReports: ListSavedReportsHandler;
    saveSavedReport: SaveSavedReportHandler;
    deleteSavedReport: DeleteSavedReportHandler;
    addBookmark: AddBookmarkHandler;
    removeBookmark: RemoveBookmarkHandler;
    listDashboardTemplates: ListDashboardTemplatesHandler;
    getDashboardTemplate: GetDashboardTemplateHandler;
    saveDashboardTemplate: SaveDashboardTemplateHandler;
    deleteDashboardTemplate: DeleteDashboardTemplateHandler;
    applyDashboardTemplate: ApplyDashboardTemplateHandler;
    getSavedChart: GetSavedChartHandler;
    saveSavedChart: SaveSavedChartHandler;
    deleteSavedChart: DeleteSavedChartHandler;
    getIndicatorValueHistory: GetIndicatorValueHistoryHandler;
    getIndicatorEntryFile: GetIndicatorEntryFileHandler;
    parseIndicatorWorkbook: ParseIndicatorWorkbookHandler;
    createDashboardShare: CreateDashboardShareHandler;
    listDashboardShares: ListDashboardSharesHandler;
    revokeDashboardShare: RevokeDashboardShareHandler;
    publicDashboard: PublicDashboardHandler;
    publicDashboardMapResults: PublicDashboardMapResultsHandler;
    listPlaces: ListPlacesHandler;
    listPlaceFlows: ListPlaceFlowsHandler;
    addPlaceFlow: AddPlaceFlowHandler;
    removePlaceFlow: RemovePlaceFlowHandler;
    createPlace: CreatePlaceHandler;
    updatePlace: UpdatePlaceHandler;
    archivePlace: ArchivePlaceHandler;
    setPlaceGeometry: SetPlaceGeometryHandler;
    clearPlaceGeometry: ClearPlaceGeometryHandler;
    getPlaceGeometry: GetPlaceGeometryHandler;
    importPlaces: ImportPlacesHandler;
    seedPlacesFromBoundaries: SeedPlacesFromBoundariesHandler;
    resolvePlaces: ResolvePlacesHandler;
    listUnconfirmedLocations: ListUnconfirmedLocationsHandler;
    getProjectPlaceResults: GetProjectPlaceResultsHandler;
    exportPlaces: ExportPlacesHandler;
    exportPlaceResults: ExportPlaceResultsHandler;
    getProjectMapPoints: GetProjectMapPointsHandler;
    getOfflineBasemap: GetOfflineBasemapHandler;
    getMapContext: GetMapContextHandler;
    updateMapContext: UpdateMapContextHandler;
    getFacilityTypes: GetFacilityTypesHandler;
    saveFacilityTypes: SaveFacilityTypesHandler;
    getFacilityRegistry: GetFacilityRegistryHandler;
    saveFacilityFields: SaveFacilityFieldsHandler;
    setFacilityDetails: SetFacilityDetailsHandler;
    importFacilitySheet: ImportFacilitySheetHandler;
    analysePopulation: AnalysePopulationHandler;
    submitPeriodIndicatorUpdates: SubmitPeriodIndicatorUpdatesHandler;
    returnPeriodIndicatorUpdates: ReturnPeriodIndicatorUpdatesHandler;
    setPeriodEntryWindow: SetPeriodEntryWindowHandler;
    createApiKey: CreateApiKeyHandler;
    listApiKeys: ListApiKeysHandler;
    revokeApiKey: RevokeApiKeyHandler;
    createWebhook: CreateWebhookEndpointHandler;
    listWebhooks: ListWebhookEndpointsHandler;
    updateWebhook: UpdateWebhookEndpointHandler;
    deleteWebhook: DeleteWebhookEndpointHandler;
    listWebhookDeliveries: ListWebhookDeliveriesHandler;
    listApiProjects: ListApiProjectsHandler;
    uploadMapLayer: UploadMapLayerHandler;
    uploadBoundaryLayer: UploadBoundaryLayerHandler;
    listBoundaryLayers: ListBoundaryLayersHandler;
    readBoundaryLayer: ReadBoundaryLayerHandler;
    removeBoundaryLayer: RemoveBoundaryLayerHandler;
    getMapLayer: GetMapLayerHandler;
    readMapLayer: ReadMapLayerHandler;
    removeMapLayer: RemoveMapLayerHandler;
    bulkUpsertIndicatorUpdates: BulkUpsertIndicatorUpdatesHandler;
    quickEnterIndicatorValue: QuickEnterIndicatorValueHandler;
    listPeriodIndicators: ListPeriodIndicatorsHandler;
    parseIndicatorSheet: ParseIndicatorSheetHandler;
    verifyIndicatorUpdate: VerifyIndicatorUpdateHandler;
    requestIndicatorUpdateCorrection: RequestIndicatorUpdateCorrectionHandler;
    rejectIndicatorUpdate: RejectIndicatorUpdateHandler;
    listIndicatorUpdates: ListIndicatorUpdatesHandler;
    getProjectDataSheet: GetProjectDataSheetHandler;
    getProjectInfographicData: GetProjectInfographicDataHandler;
    getPortfolioInfographicData: GetPortfolioInfographicDataHandler;
    createInfographic: CreateInfographicHandler;
    updateInfographic: UpdateInfographicHandler;
    listProjectInfographics: ListProjectInfographicsHandler;
    getInfographic: GetInfographicHandler;
    deleteInfographic: DeleteInfographicHandler;
    exportInfographic: ExportInfographicHandler;
    listInfographicExports: ListInfographicExportsHandler;
    getInfographicExportFile: GetInfographicExportFileHandler;
    previewInfographic: PreviewInfographicHandler;
    getInfographicSuggestions: GetInfographicSuggestionsHandler;
    getInfographicAiText: GetInfographicAiTextHandler;
    suggestPresenceRows: SuggestPresenceRowsHandler;
    listInfographicTemplates: ListInfographicTemplatesHandler;
    saveInfographicTemplate: SaveInfographicTemplateHandler;
    deleteInfographicTemplate: DeleteInfographicTemplateHandler;
    uploadInfographicAsset: UploadInfographicAssetHandler;
    listInfographicAssets: ListInfographicAssetsHandler;
    getInfographicAssetFile: GetInfographicAssetFileHandler;
    removeInfographicAsset: RemoveInfographicAssetHandler;
    getInfographicBrandKit: GetBrandKitHandler;
    saveInfographicBrandKit: SaveBrandKitHandler;
    reviewInfographic: InfographicReviewHandler;
    createInfographicShareLink: CreateInfographicShareLinkHandler;
    listInfographicShareLinks: ListInfographicShareLinksHandler;
    revokeInfographicShareLink: RevokeInfographicShareLinkHandler;
    generateInfographicVariants: GenerateInfographicVariantsHandler;
    importDataSheet: ImportDataSheetHandler;
    listLogframe: ListLogframeHandler;
    listIndicators: ListIndicatorsHandler;
    uploadEvidence: UploadEvidenceHandler;
    importEvidence: ImportEvidenceHandler;
    suggestEvidenceTags: SuggestEvidenceTagsHandler;
    acceptEvidenceTags: AcceptEvidenceTagsHandler;
    setEvidencePeriod: SetEvidencePeriodHandler;
    persistEvidenceTags: PersistEvidenceTagsHandler;
    verifyEvidence: VerifyEvidenceHandler;
    searchEvidence: SearchEvidenceHandler;
    getEvidence: GetEvidenceHandler;
    createActivityUpdate: CreateActivityUpdateHandler;
    getPortfolioIndicators: GetPortfolioIndicatorsHandler;
    setWorkPlanningVisibility: SetWorkPlanningVisibilityHandler;
    listProjectPeople: ListProjectPeopleHandler;
    createRisk: CreateRiskHandler;
    updateRisk: UpdateRiskHandler;
    closeRisk: CloseRiskHandler;
    listRisks: ListRisksHandler;
    planStorySuggestion: GetPlanStorySuggestionHandler;
    getActivityFileNeeds: GetActivityFileNeedsHandler;
    getDeliveryHealth: GetDeliveryHealthHandler;
    getEntryDueDays: GetEntryDueDaysHandler;
    setEntryDueDays: SetEntryDueDaysHandler;
    getPortfolioHealth: GetPortfolioHealthHandler;
    getPortfolioOverview: GetPortfolioOverviewHandler;
    getDonorIndicatorMapping: GetDonorIndicatorMappingHandler;
    reviewEvidence: ReviewEvidenceHandler;
    getManagementReport: GetManagementReportHandler;
    recordAdaptation: RecordAdaptationHandler;
    updateAdaptation: UpdateAdaptationHandler;
    listAdaptations: ListAdaptationsHandler;
    setDonorIndicatorMapping: SetDonorIndicatorMappingHandler;
    getRiskTrend: GetRiskTrendHandler;
    createTask: CreateTaskHandler;
    completeTask: CompleteTaskHandler;
    cancelTask: CancelTaskHandler;
    listAssignments: ListAssignmentsHandler;
    listTeamWork: ListTeamWorkHandler;
    setIndicatorOwner: SetIndicatorOwnerHandler;
    setPeriodOwner: SetPeriodOwnerHandler;
    assignChecklistItem: AssignChecklistItemHandler;
    importActivities: ImportActivitiesHandler;
    polishActivity: PolishActivityHandler;
    reviewActivity: ReviewActivityHandler;
    resubmitActivity: ResubmitActivityHandler;
    withdrawActivity: WithdrawActivityHandler;
    restoreActivity: RestoreActivityHandler;
    bulkReviewActivities: BulkReviewActivitiesHandler;
    listActivities: ListActivitiesHandler;
    getActivity: GetActivityHandler;
    updateActivity: UpdateActivityHandler;
    attachEvidence: AttachEvidenceHandler;
    getPeriodOptions: GetPeriodOptionsHandler;
    planClosingReport: PlanClosingReportHandler;
    startClosingReport: StartClosingReportHandler;
    getEvidenceSupport: GetEvidenceSupportHandler;
    suggestEvidenceLinks: SuggestEvidenceLinksHandler;
    detachEvidence: DetachEvidenceHandler;
    createReportingPeriod: CreateReportingPeriodHandler;
    ensureAutoPeriod: EnsureAutoPeriodHandler;
    updateReportingPeriodStory: UpdateReportingPeriodStoryHandler;
    updateReportingPeriodScope: UpdateReportingPeriodScopeHandler;
    cancelReportingPeriod: CancelReportingPeriodHandler;
    markSummaryCurrent: MarkSummaryCurrentHandler;
    confirmClaimMatchesIndicator: ConfirmClaimMatchesIndicatorHandler;
    setStandingStatement: SetStandingStatementHandler;
    setTemplateDefaultForType: SetTemplateDefaultForTypeHandler;
    setRequireSecondApprover: SetRequireSecondApproverHandler;
    setRequireEvidenceForVerification: SetRequireEvidenceForVerificationHandler;
    setSimpleReview: SetSimpleReviewHandler;
    setFrameworkVocabulary: SetFrameworkVocabularyHandler;
    bulkVerifyEvidence: BulkVerifyEvidenceHandler;
    getComplianceNotes: GetComplianceNotesHandler;
    saveSectionNote: SaveSectionNoteHandler;
    restoreReportingPeriod: RestoreReportingPeriodHandler;
    convertPeriodToFinal: ConvertPeriodToFinalHandler;
    changePeriodTemplate: ChangePeriodTemplateHandler;
    getDefaultTemplates: GetDefaultTemplatesHandler;
    createAllPeriods: CreateAllPeriodsHandler;
    getPeriodFinance: GetPeriodFinanceHandler;
    savePeriodFinance: SavePeriodFinanceHandler;
    previewPeriodFinanceImport: PreviewPeriodFinanceImportHandler;
    verifyPeriodFinance: VerifyPeriodFinanceHandler;
    importPeriodIndicatorValues: ImportPeriodIndicatorValuesHandler;
    proposeFieldReportExtraction: ProposeFieldReportExtractionHandler;
    applyFieldReportExtraction: ApplyFieldReportExtractionHandler;
    listReportingPeriods: ListReportingPeriodsHandler;
    generateReportDraft: GenerateReportDraftHandler;
    getReportDraft: GetReportDraftHandler;
    getSmartReview: GetSmartReviewHandler;
    cancelReportGeneration: CancelReportGenerationHandler;
    activateReportDraft: ActivateReportDraftHandler;
    getReportAssurance: GetReportAssuranceHandler;
    updateReportSection: UpdateReportSectionHandler;
    createReportSection: CreateReportSectionHandler;
    deleteReportSection: DeleteReportSectionHandler;
    reorderReportSections: ReorderReportSectionsHandler;
    updateReportSectionChart: UpdateReportSectionChartHandler;
    refreshSectionCharts: RefreshSectionChartsHandler;
    sectionDataCharts: SectionDataChartsHandler;
    sectionInfographics: SectionInfographicsHandler;
    reopenReport: ReopenReportHandler;
    approveReportSection: ApproveReportSectionHandler;
    submitReportForReview: SubmitReportForReviewHandler;
    approveReport: ApproveReportHandler;
    rejectReport: RejectReportHandler;
    resolveReportClaim: ResolveReportClaimHandler;
    bulkResolveReportClaims: BulkResolveReportClaimHandler;
    resolveSectionFlags: ResolveSectionFlagsHandler;
    reassessReportRevision: ReassessReportRevisionHandler;
    regenerateReportSection: RegenerateReportSectionHandler;
    reopenReportClaim: ReopenReportClaimHandler;
    getClaimSuggestion: GetClaimSuggestionHandler;
    applyClaimSuggestion: ApplyClaimSuggestionHandler;
    listSectionRevisions: ListSectionRevisionsHandler;
    resolveEffectiveRequirements: ResolveEffectiveRequirementsHandler;
    upsertRequirementPack: UpsertRequirementPackHandler;
    activateRequirementPack: ActivateRequirementPackHandler;
    listRequirementPacks: ListRequirementPacksHandler;
    upsertAwardOverride: UpsertAwardOverrideHandler;
    createSubmissionSnapshot: CreateSubmissionSnapshotHandler;
    detectMissingEvidence: DetectMissingEvidenceHandler;
    resolveChecklistItem: ResolveChecklistItemHandler;
    bulkResolveChecklist: BulkResolveChecklistHandler;
    listChecklist: ListChecklistHandler;
    calculateReadiness: CalculateReadinessHandler;
    recomputeReadiness: RecomputeReadinessHandler;
    generateChecklist: GenerateChecklistHandler;
    rewriteReportSection: RewriteReportSectionHandler;
    createExport: CreateExportHandler;
    getExportPreflight: GetExportPreflightHandler;
    runExport: RunExportHandler;
    runReminders: RunRemindersHandler;
    getNotificationPreferences: GetNotificationPreferencesHandler;
    updateNotificationPreferences: UpdateNotificationPreferencesHandler;
    addComment: AddCommentHandler;
    resolveComment: ResolveCommentHandler;
    reopenComment: ReopenCommentHandler;
    listComments: ListCommentsHandler;
    listNotifications: ListNotificationsHandler;
    markNotificationRead: MarkNotificationReadHandler;
    listAuditLog: ListAuditLogHandler;
    recordLegalConsent: RecordLegalConsentHandler;
    getLegalConsent: GetLegalConsentHandler;
    connectGoogleDrive: ConnectGoogleDriveHandler;
    linkGoogleDriveEvidence: LinkGoogleDriveEvidenceHandler;
    createCheckout: CreateCheckoutHandler;
    createTopupCheckout: CreateTopupCheckoutHandler;
    submitContactSalesInquiry: SubmitContactSalesInquiryHandler;
    submitNonprofitVerification: SubmitNonprofitVerificationHandler;
    listPendingNonprofitVerifications: ListPendingNonprofitVerificationsHandler;
    listCreditPacks: ListCreditPacksHandler;
    compCreditPack: CompCreditPackHandler;
    refundCreditPack: RefundCreditPackHandler;
    approveNonprofitVerification: ApproveNonprofitVerificationHandler;
    rejectNonprofitVerification: RejectNonprofitVerificationHandler;
    createCustomerPortal: CreateCustomerPortalHandler;
    getBillingSummary: GetBillingSummaryHandler;
    listAiSectionRuns: ListAiSectionRunsHandler;
    processBillingWebhook: ProcessBillingWebhookHandler;
    expireLocalTrials: ExpireLocalTrialsHandler;
    reconcileBillingSubscriptions: ReconcileBillingSubscriptionsHandler;
    runNonprofitStepUp: RunNonprofitStepUpHandler;
    reconcileManagedStorageUsage: ReconcileManagedStorageUsageHandler;
    releaseStaleUsageReservations: ReleaseStaleUsageReservationsHandler;
    retryBillingInbox: RetryBillingInboxHandler;
    runGrandfatherCreditCutover: RunGrandfatherCreditCutoverHandler;
    runGrandfatherByoLlm: RunGrandfatherByoLlmHandler;
  } & WorkplanHandlers & FinanceHandlers & AssessmentHandlers & SectorLibraryHandlers & DatasetsHandlers & PlaceTreeHandlers & PlaceEntryHandlers;
}

import { createWorkplanModule, type WorkplanHandlers } from "./container/workplan-module.js";
import { createFinanceModule, type FinanceHandlers } from "./container/finance-module.js";
import { createAssessmentModule, type AssessmentHandlers } from "./container/assessment-module.js";
import { createPlaceEntryHandlers, createPlaceTreeModule, type PlaceEntryHandlers, type PlaceTreeHandlers } from "./container/place-tree-module.js";
import { PrismaCollectionAssignmentRepository } from "./repositories/collection-assessments.js";
import { createDatasetsModule, type DatasetsHandlers } from "./datasets/module.js";
import { createSectorLibraryModule, type SectorLibraryHandlers } from "./container/sector-library-module.js";
import { IndicatorLibraryLinkWriter } from "./project-setup/library-link-writer.js";
import { IndicatorPlaceRecordingWriter } from "./project-setup/place-recording-writer.js";
import { createProjectSetupModule, type ProjectSetupHandlers } from "./container/project-setup-module.js";
import { createLaunchSteps, createPendingMemberResolver, createUserDirectory, type LaunchStepDeps } from "./project-setup/launch-steps.js";
import { PrismaPendingMemberRepository } from "./repositories/project-setup.js";
import { createSetupAppliers } from "./project-setup/setup-appliers.js";

/** Use cases that run in one transaction with their audit row (H-3). Add a name here, never a wrapper elsewhere. */
export const ATOMIC_HANDLERS = [
  "changeRole",
  "setRequireSecondApprover",
  "createIndicatorUpdate",
  "bulkUpsertIndicatorUpdates",
  "verifyIndicatorUpdate",
  "requestIndicatorUpdateCorrection",
  "rejectIndicatorUpdate",
  "verifyPeriodIndicatorUpdates",
  "approveReportSection",
  "submitReportForReview",
  "approveReport",
  "rejectReport",
  "reviewActivity",
  "bulkReviewActivities",
  "resolveChecklistItem",
  "cancelReportingPeriod",
  "restoreReportingPeriod",
  "convertPeriodToFinal",
  "archiveIndicator",
  "restoreIndicator",
] as const satisfies ReadonlyArray<keyof Container["handlers"]>;

/** The outgoing mail sender chosen by EMAIL_PROVIDER: "smtp" (the host's own mail server on 127.0.0.1) or "postmark"; none means mail is only logged. */
function createEmailSender(): EmailAdapter | null {
  const fromAddress = process.env.EMAIL_FROM_ADDRESS ?? "notifications@donordesk.online";
  if (process.env.EMAIL_PROVIDER === "smtp") return new LocalSmtpEmailAdapter({ fromAddress });
  if (process.env.EMAIL_PROVIDER === "postmark" && process.env.POSTMARK_SERVER_TOKEN) {
    return new EmailAdapter({ smtpHost: "", smtpPort: 0, smtpUser: process.env.POSTMARK_SERVER_TOKEN, smtpPassword: "", fromAddress });
  }
  return null;
}

// Each distinct connection URL (plain, or tenant-scoped via `withTenantSession`) gets exactly one
// PrismaClient, reused across requests. Previously every authenticated HTTP request built a brand-new
// PrismaClient (and its own connection pool) and $disconnect()'d it at the end of the request — the
// dominant cost of every page load. UnitOfWork's transaction state lives in an AsyncLocalStorage, so
// sharing one client across concurrent requests is safe. Capped to bound memory when many tenants exist;
// the oldest client is evicted and disconnected in the background.
const POOLED_CLIENT_LIMIT = 500;
const pooledClients = new Map<string, PrismaClient>();

function pooledPrismaClient(url: string | undefined): PrismaClient {
  const key = url ?? "__default__";
  const existing = pooledClients.get(key);
  if (existing) return existing;
  const client = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    ...(url ? { datasources: { db: { url } } } : {}),
  });
  pooledClients.set(key, client);
  if (pooledClients.size > POOLED_CLIENT_LIMIT) {
    const oldestKey = pooledClients.keys().next().value;
    if (oldestKey !== undefined) {
      const oldest = pooledClients.get(oldestKey);
      pooledClients.delete(oldestKey);
      void oldest?.$disconnect();
    }
  }
  return client;
}

/** Disconnects every pooled PrismaClient. Call on process shutdown only. */
export async function disconnectAllPooledClients(): Promise<void> {
  const clients = Array.from(pooledClients.values());
  pooledClients.clear();
  await Promise.all(clients.map((c) => c.$disconnect()));
}

let aiReporterFlagLogged = false;

/** One per process: it keeps cut files on disk and runs one cut at a time (Phase 49.4). */
const offlineBasemap = new PmtilesOfflineBasemap();
const populationGrids = new FilePopulationGrids();

export function createContainer(options?: { tenantId?: string; useAdminConnection?: boolean }): Container {
  const baseUrl = options?.useAdminConnection ? process.env.DATABASE_ADMIN_URL : process.env.DATABASE_URL;
  const tenantUrl = baseUrl && options?.tenantId ? withTenantSession(baseUrl, options.tenantId) : baseUrl;
  const basePrisma = pooledPrismaClient(tenantUrl);
  // Every repository gets this client: outside a unit of work it is the plain client, inside one it is the open transaction.
  const unitOfWork = new UnitOfWork(basePrisma);
  const prisma = unitOfWork.client;
  const logger = createLogger();
  const auth = process.env.AUTH_PROVIDER === "oidc" ? new OidcAuthProvider() : new JwtAuthProvider();
  const googleSignIn = new GoogleSignInConnector();
  // Stored files are encrypted at rest when EVIDENCE_ENCRYPTION_KEYS is set; older plaintext files stay readable until `storage:encrypt` runs.
  const storage = withEncryptionAtRest(new LocalStorage());
  const googleDriveCredentials = new PrismaGoogleDriveCredentialStore(
    prisma,
    process.env.PLATFORM_MASTER_KEY ? Buffer.from(process.env.PLATFORM_MASTER_KEY, "base64") : Buffer.alloc(0),
  );
  const googleDriveTokens = new PrismaGoogleDriveTokenStore(googleDriveCredentials);
  const driveFileReader = new GoogleDriveFileReader(googleDriveTokens);
  const sheetReader = new GoogleSheetsReader(googleDriveTokens);
  const workspaceNameProvider = new PrismaWorkspaceNameProvider(
    async (id, tenantId) => {
      const row = await prisma.project.findFirst({ where: { id, tenantId: tenantId.toString() }, select: { title: true, projectCode: true } });
      return row ? { title: row.title, projectCode: row.projectCode } : null;
    },
    async (tenantId) => {
      const row = await prisma.organization.findUnique({ where: { tenantId: tenantId.toString() }, select: { name: true } });
      return row ? { name: row.name } : null;
    },
  );
  const projectWorkspace = new ProjectWorkspaceServiceResolver(
    workspaceNameProvider,
    async (tenantId) => {
      const org = await prisma.organization.findUnique({
        where: { tenantId: tenantId.toString() },
        select: { storageProvider: true },
      });
      return (org?.storageProvider as import("@donordesk/domain").StorageProvider | undefined) ?? "LOCAL";
    },
    LocalStorage.resolveRoot(),
    googleDriveTokens,
  );
  // Project documents live in the organisation's own Google Drive (Phase 36): staged before the project exists, then moved into its folder.
  // Pictures uploaded for dashboards and infographics live in the organisation's Google Drive (Phase 61.8); older ones are still read from server storage.
  const mediaStore = new GoogleDriveMediaStore(googleDriveTokens, new GoogleDriveWorkspaceDrive(googleDriveTokens), projectWorkspace);
  const mediaReader = new DriveRoutingStorage(storage, driveFileReader);
  const setupDocuments = new GoogleDriveSetupDocuments(googleDriveTokens, new GoogleDriveWorkspaceDrive(googleDriveTokens), projectWorkspace, driveFileReader);
  const evidenceStorage = new EvidenceStorageResolver(
    storage,
    async (tenantId) => {
      const org = await prisma.organization.findUnique({
        where: { tenantId: tenantId.toString() },
        select: { storageProvider: true },
      });
      return (org?.storageProvider as import("@donordesk/domain").StorageProvider | undefined) ?? "LOCAL";
    },
    googleDriveTokens,
    undefined, // R2 config: wired via env in production; see memorybank/gdrive.md
    projectWorkspace,
  );
  const parser = new OcrFallbackDocumentParser(new TolerantDocumentParser());
  const ids = new UuidIdGenerator();
  const clock = new SystemClockImpl();
  const jobQueue = createJobQueue(logger);
  // The operator's own AI rates (LLM_PRICES_JSON) over the built-in estimates.
  configureLlmPrices(pricesFromEnv(process.env.LLM_PRICES_JSON));
  const logframeVersions = new PrismaLogframeVersionRepository(prisma);
  const mfaService = new TotpMfaService();
  const funding = new PrismaFundingRepository(prisma);
  const failedJobs = new PrismaFailedJobStore(prisma);
  const jobRetry = new JobRetryRunner(failedJobs, jobQueue, logger);
  const events = new OutboxEventBus(logger, jobQueue, DEFAULT_EVENT_TO_JOB, failedJobs);
  const jobRegistrar = jobQueue as unknown as { register?: (n: string, h: (payload: Record<string, unknown>) => Promise<void>) => void };
  if (jobRegistrar?.register) {
    jobRegistrar.register(
      "project.workspace.provision",
      async (payload) => {
        const tenantId = String(payload.tenantId);
        const projectId = String(payload.projectId);
        const tenant = { toString: () => tenantId } as import("@donordesk/domain").TenantId;
        try {
          const setup = await projectSetup.findByProject(projectId, tenant);
          if (setup.ok && setup.value && setup.value.workspaceProvisionStatus === "PENDING") {
            const result = await projectWorkspace.ensureProjectWorkspace(tenant, projectId);
            if (result.ok) {
              setup.value.markReady();
              await projectSetup.update(setup.value);
              const project = await projects.findById(projectId, tenant);
              if (project.ok && project.value) {
                project.value.setWorkspaceRoot(result.value.rootId);
                await projects.update(project.value);
              }
            } else {
              setup.value.markFailed(result.error.message);
              await projectSetup.update(setup.value);
            }
          }
        } catch (error) {
          logger.error("workspace.provision_job_failed", { projectId, error: String(error) });
        }
      },
    );
  }
  const googleDriveOAuth = new GoogleDriveOAuthConnector();

  const organizations = new PrismaOrganizationRepository(prisma);
  const users = new PrismaUserRepository(prisma);
  const userProfiles = new PrismaUserProfileRepository(prisma);
  const loggingNotifier = new LoggingNotificationAdapter(logger);
  const emailSender = createEmailSender();
  const notify: INotificationPort = emailSender
    ? new FanOutNotificationAdapter([loggingNotifier, new PostmarkNotificationAdapter(emailSender, users, logger)])
    : loggingNotifier;
  const invitations = new PrismaInvitationRepository(prisma);
  const passwordResetTokens = new PrismaPasswordResetTokenRepository(prisma);
  const scimCredentials = new PrismaScimCredentialRepository(prisma);
  const mapLayers = new PrismaTenantMapLayerRepository(prisma);
  const boundaryLayers = new PrismaTenantBoundaryLayerRepository(prisma);
  const places = new PrismaPlaceRepository(prisma);
  const placeFlows = new PrismaPlaceFlowRepository(prisma);
  const canvasSubscriptions = new PrismaCanvasSubscriptionRepository(prisma);
  const collectionForms = new PrismaCollectionFormRepository(prisma);
  // Every path that stores a form record goes through the claiming store, so "no repeats" is held by the database for all of them (Phase 73.1).
  const collectionRecords = new LockedCollectionRecords(new StampedCollectionRecords(new ClaimingCollectionRecords(new PrismaCollectionRecordRepository(prisma), collectionForms, new PrismaFormUniqueKeys(prisma)), collectionForms, new PrismaFormSerials(prisma)), collectionForms);
  const memberParameters = new PrismaMemberParameters(prisma);
  const formViews = new PrismaFormViews(prisma);
  const lookupResolver = new LookupResolver(new RecordEntryValueReader(new PrismaEntryStore(prisma), new PrismaListSettings(prisma).accessRules(), new PrismaListStore(prisma)));
  const collectionLinks = new PrismaCollectionLinkRepository(prisma);
  const collectionFiles = new PrismaCollectionFileRepository(prisma);
  const dashboards = new PrismaDashboardRepository(prisma);
  const savedCharts = new PrismaSavedChartRepository(prisma);
  const bookmarks = new PrismaBookmarkRepository(prisma);
  const homePins = new PrismaHomePinRepository(prisma);
  const homeLayouts = new PrismaHomeLayoutRepository(prisma);
  const canvases = new PrismaCanvasRepository(prisma);
  const mapOverlays = new PrismaMapOverlayRepository(prisma);
  const featuredDashboards = new PrismaFeaturedDashboardRepository(prisma);
  const savedReports = new PrismaSavedReportRepository(prisma);
  const dashboardTemplates = new PrismaDashboardTemplateRepository(prisma);
  const dataConnectors = new PrismaDataConnectorRepository(prisma);
  const connectorSecrets = new EnvConnectorSecrets();
  const connectorHttp = new SafeConnectorHttp();
  const dashboardLinks = new PrismaDashboardLinkRepository(prisma);
  const placeUsage = new PrismaPlaceUsageReader(prisma);
  const apiKeys = new PrismaApiKeyRepository(prisma);
  const webhooks = new PrismaWebhookRepository(prisma);
  const webhookRunner = new WebhookDeliveryRunner(webhooks, logger);
  const webhookDispatcher = new WebhookDispatcher(webhooks, ids, clock, (error) => logger.warn("webhook.emit_failed", { error: error instanceof Error ? error.message : String(error) }));
  const apiKeyAuth = new ApiKeyAuthenticator(apiKeys, clock);
  const passwordResetRateLimiter = new InMemoryPasswordResetRateLimiter();
  const projects = new PrismaProjectRepository(prisma);
  const demoProjects = new PrismaDemoProjectRepository(prisma);
  const projectMembers = new PrismaProjectMemberRepository(prisma);
  const projectSetup = new PrismaProjectSetupRepository(prisma);
  const reportingProfiles = new PrismaReportingProfileRepository(prisma);
  const templates = new PrismaDonorTemplateRepository(prisma, logger);
  const logframe = new PrismaLogframeRepository(prisma);
  const indicators = new PrismaIndicatorRepository(prisma);
  const indicatorUpdates = new PrismaIndicatorUpdateRepository(prisma);
  const evidence = new PrismaEvidenceRepository(prisma);
  const idempotency = new PrismaIdempotencyRepository(prisma);
  const requestIdempotency = new RequestIdempotencyService(new PrismaRequestIdempotencyRepository(prisma));
  const activities = new PrismaActivityUpdateRepository(prisma);
  const periods = new PrismaReportingPeriodRepository(prisma);
  const drafts = new PrismaReportDraftRepository(prisma);
  const indicatorApprovalGuard = new IndicatorApprovalGuard(indicatorUpdates, drafts);
  const activityApprovalGuard = new ActivityApprovalGuard(periods, drafts);
  const sections = new PrismaReportSectionRepository(prisma);
  const reportPlans = new PrismaReportPlanRepository(prisma);
  const reportClaims = new PrismaReportClaimRepository(prisma);
  const generationRuns = new PrismaReportGenerationRunRepository(prisma);
  const reportRevisions = new PrismaReportRevisionRepository(prisma);
  const reportArtifacts = new PrismaReportArtifactRepository(prisma);
  const sectionChartService = new SectionChartService(reportArtifacts);
  const agentMemory = new PrismaAgentMemoryRepository(prisma);
  const submissionSnapshots = new PrismaSubmissionSnapshotRepository(prisma);
  const requirementPacks = new PrismaRequirementPackRepository(prisma);
  const awardOverrides = new PrismaAwardOverrideRepository(prisma);
  const resolvedRequirements = new PrismaResolvedRequirementsRepository(prisma);
  const donorTemplateMappings = new PrismaDonorTemplateMappingRepository(prisma);
  const checklist = new PrismaChecklistRepository(prisma);
  const exports = new PrismaExportRepository(prisma);
  const comments = new PrismaCommentRepository(prisma);
  const notifications = new PrismaNotificationRepository(prisma);
  // Verifying a value, verifying evidence, accepting an activity and sealing a submission are announced to subscribed webhooks.
  const auditStore = new PrismaAuditRepository(prisma);
  const baseAudits = withDataVersioning(withWebhookEmission(auditStore, webhookDispatcher), processDataVersions);
  // A form's "when … then tell someone" rules run from the audit trail (Phase 74.3d). The notifier and roster are made further down, so they are handed over then.
  const lateRefs: { notifier: IPersonNotifier | null; roster: IProjectRoster | null } = { notifier: null, roster: null };
  const formAutomationRunner = new FormAutomationRunner(
    collectionForms, collectionForms, collectionRecords,
    { send: async (n) => { await lateRefs.notifier?.send(n); } },
    { activeMembers: (projectId, tenantId) => lateRefs.roster ? lateRefs.roster.activeMembers(projectId, tenantId) : Promise.resolve({ ok: true as const, value: [] }) },
    baseAudits, auditStore, clock,
  );
  const audits = withFormAutomations(baseAudits, formAutomationRunner);
  const importCollectionRecords = new ImportCollectionRecordsHandler(ids, collectionForms, collectionRecords, audits, clock);
  const facilityDetails = new SetFacilityDetailsHandler(places, new PrismaFacilityFieldRepository(prisma), audits);

  const billingSubscriptions = new PrismaBillingSubscriptionRepository(prisma);
  const entitlementGrants = new PrismaEntitlementGrantRepository(prisma);
  const usageCounters = new PrismaUsageCounterRepository(prisma);
  const billingInbox = new PrismaBillingEventInboxRepository(prisma);
  const trialIdentities = new PrismaTrialIdentityRepository(prisma);
  const purchasedCreditPacks = new PrismaPurchasedCreditPackRepository(prisma);
  const nonprofitVerifications = new PrismaNonprofitVerificationRepository(prisma);
  const platformLlmConfigs = new PrismaPlatformLlmConfigRepository(prisma);
  const llmUsage = new PrismaLlmUsageRepository(prisma);
  const planCatalog = new PrismaPlanCatalogRepository(prisma);
  const billingProvider = createBillingProvider();
  const entitlements = new EntitlementService(entitlementGrants, billingSubscriptions, usageCounters, projects, users, planCatalog, purchasedCreditPacks);
  const billingSubscriptionSynchronizer = new BillingSubscriptionSynchronizer(billingProvider, billingSubscriptions, entitlementGrants, ids, audits, clock, purchasedCreditPacks);
  const provisionTenant = new ProvisionTenantHandler(ids, organizations, users, entitlementGrants, auth, events, audits, clock, trialIdentities);

  const readiness = new ProjectReadinessService(
    projects,
    projectSetup,
    reportingProfiles,
    templates,
    indicators,
    users,
    {
      resolve: async (tenantId) => {
        const org = await prisma.organization.findUnique({
          where: { tenantId: tenantId.toString() },
          select: { storageProvider: true },
        });
        return { ok: true, value: { provider: org?.storageProvider ?? "LOCAL" } };
      },
    },
    projectMembers,
  );

  const evidenceTagger = new StubEvidenceTagger();
  const activityPolisher = new StubActivityPolisher();
  const masterKey = process.env.PLATFORM_MASTER_KEY
    ? Buffer.from(process.env.PLATFORM_MASTER_KEY, "base64")
    : Buffer.alloc(32);
  const llmConfigResolver = new PlatformLlmConfigResolver(prisma, masterKey);

  // Report generators are cached per tenant, keyed by the resolved LLM
  // configuration's fingerprint, so a SuperAdmin change (new default provider,
  // rotated key, tenant's own API added/removed) applies to the next generation
  // without an api restart.
  const generatorCache = new Map<string, { key: string; generator: IReportDraftGenerator }>();
  const generatorPromises = new Map<string, Promise<IReportDraftGenerator>>();
  // Resolved once per process so it is visible in startup logs without
  // waiting for the first /v1/reporting-periods/:id/generate-draft request.
  const aiReporterFlagEnabled = isTruthyFlag(process.env.AI_REPORTER_ENABLED);
  // A tenant container is built per request: say it once per process, not on every request.
  if (aiReporterFlagEnabled && !aiReporterFlagLogged) {
    aiReporterFlagLogged = true;
    logger?.info("AI Reporter flag is enabled; the dedicated Python worker will be used for report drafting", {
      url: process.env.AI_REPORTER_URL ?? "http://127.0.0.1:8092 (default)",
      httpTimeoutMs: process.env.AI_REPORTER_HTTP_TIMEOUT_MS ?? `derived from AI_REPORTER_DRAFT_TIMEOUT_MS=${process.env.AI_REPORTER_DRAFT_TIMEOUT_MS ?? "90000 (default)"} (2x + 30s)`,
      writerContractVersion: process.env.AI_REPORTER_CONTRACT_VERSION ?? "4 (default)",
      internalTokenSet: Boolean(process.env.INTERNAL_TOKEN),
    });
  } else if (!aiReporterFlagEnabled && process.env.AI_REPORTER_ENABLED !== undefined) {
    logger?.warn("AI_REPORTER_ENABLED is set but unrecognised; treating as disabled. Accepted values: 1, true, on, yes, enabled (case-insensitive).", {
      raw: process.env.AI_REPORTER_ENABLED,
    });
  }

  // Agent Memory (Phase 21) — platform switch. Effective state is this AND
  // the tenant's own Organization.agentMemoryEnabled toggle (§4.1/§8); either
  // alone off means generation output stays byte-identical to pre-Phase-21
  // behaviour.
  const agentMemoryFlagEnabled = isTruthyFlag(process.env.AGENT_MEMORY_ENABLED);
  if (agentMemoryFlagEnabled) {
    logger?.info("Agent Memory flag is enabled; tenants may opt in from Settings to learn style guidance from reviewer edits");
  } else if (process.env.AGENT_MEMORY_ENABLED !== undefined) {
    logger?.warn("AGENT_MEMORY_ENABLED is set but unrecognised; treating as disabled. Accepted values: 1, true, on, yes, enabled (case-insensitive).", {
      raw: process.env.AGENT_MEMORY_ENABLED,
    });
  }
  const resolveAgentMemoryLookup = async (
    tenantId: string | undefined,
  ): Promise<((sectionTitle: string) => Promise<string[]>) | undefined> => {
    if (!agentMemoryFlagEnabled || !tenantId) return undefined;
    try {
      const org = await organizations.findByTenant(TenantId.create(tenantId));
      if (!org.ok || !org.value?.agentMemoryEnabled) return undefined;
      return createAgentMemoryLookup(agentMemory, TenantId.create(tenantId));
    } catch (error) {
      logger?.warn("Agent Memory lookup unavailable; generation proceeds without learned style guidance", {
        tenantId,
        error: error instanceof Error ? error.message : String(error),
      });
      return undefined;
    }
  };

  const withProviderSource = (generator: IReportDraftGenerator, providerSource: "PLATFORM" | "TENANT"): IReportDraftGenerator => ({
    model: generator.model,
    providerSource,
    generateDraft: (input) => generator.generateDraft(input),
    generateSection: (input, section) => generator.generateSection(input, section),
    rewriteSection: (input) => generator.rewriteSection(input),
  });

  const resolveTenantLlm = async (tenantId?: string): Promise<ResolvedLlmConfig | null> => {
    try {
      const resolved = await llmConfigResolver.resolve({ tenantId });
      if (resolved.ok) return resolved.value;
      logger?.warn("LLM configuration could not be resolved; using the environment fallback", { tenantId: tenantId ?? "default", error: resolved.error.message });
    } catch (error) {
      logger?.warn("LLM configuration lookup failed; using the environment fallback", { tenantId: tenantId ?? "default", error: error instanceof Error ? error.message : String(error) });
    }
    return null;
  };

  const buildReportDraftGenerator = async (tenantId: string | undefined, resolved: ResolvedLlmConfig | null): Promise<IReportDraftGenerator> => {
    const agentMemoryLookup = await resolveAgentMemoryLookup(tenantId);
    const source = resolved
      ? { scope: resolved.scope, provider: resolved.provider, model: resolved.model ?? "(provider default)", configId: resolved.configId }
      : { scope: "ENV", provider: process.env.AI_REPORTER_PROVIDER ?? process.env.LLM_PROVIDER ?? "stub" };
    // AI Reporter sidecar (feature-flagged): the Python worker drafts with the
    // SAME provider the tenant resolves to — the tenant's own API, else the
    // SuperAdmin default. The resolved credentials are sent per request, so
    // workers.env is only a fallback when no platform configuration exists.
    if (aiReporterFlagEnabled) {
      try {
        const worker = new HttpWorkerClient();
        // Liveness check so a misconfigured worker URL is surfaced in the api
        // logs immediately. It does NOT throw — the generator itself falls
        // back to the deterministic stub per section on worker failure.
        try {
          const probe = await worker.probe();
          if (!probe.ok) {
            logger?.warn("AI Reporter worker probe failed; sections will fall back to the deterministic stub until it recovers", {
              error: probe.error.message,
              url: worker.baseUrl,
              hint: "Verify AI_REPORTER_URL points at the Python worker (default http://127.0.0.1:8092) and the worker service is running.",
            });
          }
        } catch (probeError) {
          logger?.warn("AI Reporter worker probe threw unexpectedly", {
            error: probeError instanceof Error ? probeError.message : String(probeError),
          });
        }
        const embeddingGenerator = createEmbeddingGenerator();
        const embeddingStore = new PrismaEmbeddingStore(prisma);
        const prior = new DeterministicPriorPeriodService(periods, drafts, sections, reportRevisions);
        const modelConfig = resolved
          ? { provider: resolved.provider, model: resolved.model, baseUrl: resolved.baseUrl, apiKey: resolved.apiKey, effort: resolved.effort }
          : undefined; // env default (workers.env)
        logger?.info("Report drafting provider selected", { tenantId: tenantId ?? "default", path: "ai-reporter", ...source });
        return new AiReporterDraftGenerator(worker, new StubReportDraftGenerator(), embeddingGenerator, embeddingStore, prior, logger, undefined, modelConfig, agentMemoryLookup);
      } catch (error) {
        logger?.warn("AI Reporter construction failed; falling back to standard LLM generator", {
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }
    try {
      if (resolved) {
        logger?.info("Report drafting provider selected", { tenantId: tenantId ?? "default", path: "llm", ...source });
        return new LlmReportDraftGenerator(createLLMProvider(resolved), undefined, logger, agentMemoryLookup);
      }
      if (process.env.LLM_PROVIDER) {
        // Documented fallback chain: platform config -> LLM_PROVIDER env -> stub.
        return new LlmReportDraftGenerator(createLLMProvider(), undefined, logger, agentMemoryLookup);
      }
    } catch (error) {
      // A provider-construction failure (e.g. missing API key or model) must
      // degrade to the stub, never reject getGenerator and 500 the route.
      logger?.warn("LLM provider construction failed; using stub generator", { tenantId: tenantId ?? "default", ...source, error: error instanceof Error ? error.message : String(error) });
      return new StubReportDraftGenerator();
    }
    // No platform config and no LLM_PROVIDER env: the deterministic stub is
    // used. This must be an explicit, visible dev-only default, never a
    // silent production path, so we log it loudly.
    logger?.warn("No LLM provider configured (no enabled SuperAdmin LLM configuration and LLM_PROVIDER unset); report drafting will use the deterministic stub generator", {
      tenantId: tenantId ?? "default",
      hint: "Enable an LLM provider for all tenants in the SuperAdmin portal (AI tab), or set LLM_PROVIDER.",
    });
    return new StubReportDraftGenerator();
  };

  /**
   * WS-E gate shared by report drafting and template extraction: a TENANT-
   * scoped LLM config is honored only on plans with byoLlmEnabled. Fails
   * CLOSED: when the entitlement cannot be resolved for a tenant-scoped
   * config, the tenant's credentials are discarded (platform/env default
   * instead) and the failure is audited — an unresolvable entitlement must
   * never widen access. Returns the config to use (null = platform default).
   */
  const gateTenantLlm = async (
    resolved: ResolvedLlmConfig | null,
    tenantId: string | undefined,
    path: "report-draft" | "template-extraction" | "infographic-text" | "ask-donordesk" | "project-setup",
  ): Promise<ResolvedLlmConfig | null> => {
    if (resolved?.scope !== "TENANT" || !tenantId) return resolved;
    const entitlementResult = await entitlements.resolve({ tenantId });
    const allowed = entitlementResult.ok && entitlementResult.value.limits.byoLlmEnabled === true;
    if (allowed) return resolved;
    logger?.warn(
      entitlementResult.ok
        ? "Tenant has a configured LLM provider but byoLlmEnabled=false for its plan; using the platform default instead"
        : "Tenant has a configured LLM provider but its entitlement could not be resolved; failing closed to the platform default",
      { tenantId, path },
    );
    audits
      .record({
        tenantId: TenantId.create(tenantId),
        actorId: "system:generate-report-draft",
        eventType: "billing.byo_llm.blocked_by_plan",
        entityType: "organization",
        entityId: tenantId,
        systemNote: entitlementResult.ok
          ? `Configured LLM provider (${resolved.provider}) ignored on ${path}: plan does not include byoLlmEnabled`
          : `Configured LLM provider (${resolved.provider}) ignored on ${path}: entitlement resolution failed (fail-closed)`,
      })
      .catch((error) => {
        // The block still applies; this only warns that the audit trail lost a row.
        logger?.warn("Failed to record billing.byo_llm.blocked_by_plan audit event", { tenantId, path, error: error instanceof Error ? error.message : String(error) });
      });
    return null;
  };

  const getReportDraftGenerator = async (tenantId?: string): Promise<IReportDraftGenerator> => {
    const tenantKey = tenantId ?? "default";
    const tenantResolved = await resolveTenantLlm(tenantId);
    const resolved = await gateTenantLlm(tenantResolved, tenantId, "report-draft");
    const key = `${aiReporterFlagEnabled ? "ai-reporter" : "llm"}:${resolved?.fingerprint ?? "env"}`;
    const cached = generatorCache.get(tenantKey);
    if (cached && cached.key === key) return cached.generator;
    const promiseKey = `${tenantKey}|${key}`;
    const existing = generatorPromises.get(promiseKey);
    if (existing) return existing;
    const promise = buildReportDraftGenerator(tenantId, resolved)
      .then((built) => {
        // A tenant's own AI provider never consumes DonorDesk AI credits
        // (see GenerateReportDraftHandler). The stub is never tagged.
        const generator = resolved?.scope === "TENANT" && built.model.modelId !== "stub" ? withProviderSource(built, "TENANT") : built;
        generatorCache.set(tenantKey, { key, generator });
        return generator;
      })
      .finally(() => generatorPromises.delete(promiseKey));
    generatorPromises.set(promiseKey, promise);
    return promise;
  };
  // Template extraction uses the same provider the tenant drafts with; an
  // organisation with AI disabled, or no configured provider, gets the
  // deterministic extractor. The template is donor guidance (no beneficiary
  // data), and redaction would break source-grounding, so no PII firewall.
  const templateExtractionQuota = new TemplateExtractionQuota(llmUsage);
  const resolveInfographicLlm = async (tenantId: string): Promise<ILLMProvider | null> => {
    try {
      const org = await organizations.findByTenant(TenantId.create(tenantId));
      if (!org.ok || !org.value?.aiEnabled) return null;
      const resolved = await gateTenantLlm(await resolveTenantLlm(tenantId), tenantId, "infographic-text");
      const provider = resolved ? createLLMProvider(resolved) : process.env.LLM_PROVIDER ? createLLMProvider() : null;
      if (!provider || provider.name === "stub") return null;
      return new UsageRecordingLlmProvider(provider, llmUsage, ids, { tenantId, operationType: "INFOGRAPHIC_TEXT", promptId: "infographic-text" });
    } catch (error) {
      logger.warn("Infographic text LLM unavailable", { tenantId, error: error instanceof Error ? error.message : String(error) });
      return null;
    }
  };

  // Ask DonorDesk (Phase 33.9): the organisation must have AI on (checked here) and have opted in to Ask (checked by the handler).
  const resolveAskLlm = async (tenantId: string): Promise<ILLMProvider | null> => {
    try {
      const org = await organizations.findByTenant(TenantId.create(tenantId));
      if (!org.ok || !org.value?.aiEnabled || !org.value.askEnabled) return null;
      const resolved = await gateTenantLlm(await resolveTenantLlm(tenantId), tenantId, "ask-donordesk");
      const provider = resolved ? createLLMProvider(resolved) : process.env.LLM_PROVIDER ? createLLMProvider() : null;
      if (!provider || provider.name === "stub") return null;
      return new UsageRecordingLlmProvider(provider, llmUsage, ids, { tenantId, operationType: "ASK_DONORDESK", promptId: "ask-donordesk" });
    } catch (error) {
      logger.warn("Ask DonorDesk LLM unavailable", { tenantId, error: error instanceof Error ? error.message : String(error) });
      return null;
    }
  };

  // "Suggest with AI" for coding interviews (Phase 70): the same rules as Ask (AI on, the administrator's opt-in, a real model), its own ledger tag.
  // The model for a feature that follows Ask's rules (opt-in, plan, a real provider); each feature records its usage under its own operation name.
  const resolveAskRuleLlm = (operationType: string, promptId: string) => async (tenantId: string): Promise<ILLMProvider | null> => {
    try {
      const org = await organizations.findByTenant(TenantId.create(tenantId));
      if (!org.ok || !org.value?.aiEnabled || !org.value.askEnabled) return null;
      const resolved = await gateTenantLlm(await resolveTenantLlm(tenantId), tenantId, "ask-donordesk");
      const provider = resolved ? createLLMProvider(resolved) : process.env.LLM_PROVIDER ? createLLMProvider() : null;
      if (!provider || provider.name === "stub") return null;
      return new UsageRecordingLlmProvider(provider, llmUsage, ids, { tenantId, operationType, promptId });
    } catch (error) {
      logger.warn("LLM unavailable", { tenantId, operationType, error: error instanceof Error ? error.message : String(error) });
      return null;
    }
  };
  const resolveCodingLlm = resolveAskRuleLlm("QUAL_CODING_SUGGEST", "qual-coding-suggest");
  const resolveWorkspaceLlm = resolveAskRuleLlm("WORKSPACE_PROPOSE", "workspace-propose");

  const resolveTemplateLlm = async (tenantId: string): Promise<ILLMProvider | null> => {
    try {
      const org = await organizations.findByTenant(TenantId.create(tenantId));
      if (!org.ok || !org.value?.aiEnabled) return null;
      const tenantResolved = await resolveTenantLlm(tenantId);
      // Same WS-E plan gate as report drafting (fail-closed) — tenant keys
      // must not flow to the extraction path on plans without BYO either.
      const resolved = await gateTenantLlm(tenantResolved, tenantId, "template-extraction");
      // The daily cap protects the DonorDesk provider; a tenant's own key is not capped.
      if (resolved?.scope !== "TENANT" && (await templateExtractionQuota.isExceeded(tenantId))) {
        logger.warn("Template extraction LLM quota reached; using heuristic extraction", { tenantId });
        return null;
      }
      const provider = resolved ? createLLMProvider(resolved) : process.env.LLM_PROVIDER ? createLLMProvider() : null;
      if (!provider || provider.name === "stub") return null;
      return new UsageRecordingLlmProvider(provider, llmUsage, ids, { tenantId, operationType: TEMPLATE_EXTRACTION_OPERATION, promptId: "template-extractor" });
    } catch (error) {
      logger.warn("Template extraction LLM unavailable; using heuristic extraction", { tenantId, error: error instanceof Error ? error.message : String(error) });
      return null;
    }
  };
  const templateExtraction: ITemplateExtractionService = new FallbackTemplateExtractionService(
    [
      // v2 (default): outline pass over the whole document, then guidance per branch.
      // TEMPLATE_EXTRACTION_PROMPT=v1 restores the single-pass extractor for comparison.
      { name: "AI", extractor: process.env.TEMPLATE_EXTRACTION_PROMPT === "v1" ? new LlmTemplateExtractor(resolveTemplateLlm) : new TocTemplateExtractor(resolveTemplateLlm) },
      { name: "Heuristic", extractor: new HeuristicTemplateExtractor() },
    ],
    logger,
  );
  const structuredParser = new CompositeStructuredDocumentParser();
  const templateFiles = new StorageTemplateFileStore(storage);
  const checklistDetector = new StubChecklistDetector();
  const donorTemplateRenderer = new HttpDonorTemplateWorkerClient();
  const exportBuilder = new DefaultExportBuilder(storage, donorTemplateRenderer);

  const activityLinks = new ActivityLinkResolver(logframe);
  // Requests (Phase 28.3): the reconciler closes the ones the records show were met, and is told after the changes that meet them.
  const projectTasks = new PrismaProjectTaskRepository(prisma);
  const projectRoster = new PrismaProjectRoster(prisma);
  const notificationPreferences = new PrismaNotificationPreferences(prisma);
  // Tells one person: an in-app note always, an email only when their setting allows it.
  const personNotifier = new PersonNotifier(ids, notifications, notify, notificationPreferences);
  lateRefs.notifier = personNotifier;
  lateRefs.roster = projectRoster;
  const taskReconciler = new TaskReconciler(projectTasks, new PrismaTaskFactsReader(prisma), audits, clock);
  // The work plan: repositories, services and handlers are built in one module (see container/workplan-module.ts).
  const visibleProjects = new VisibleProjects(projects, projectMembers);
  const placeTree = createPlaceTreeModule({ prisma, ids, clock, audits, projects, visible: visibleProjects, places });
  const workplan = createWorkplanModule({ prisma, ids, clock, audits, logframe, indicators, indicatorUpdates, periods, projects, activities, activityLinks, taskReconciler, recordPlaces: placeTree.recordPlaces });
  const { plannedActivities, planRevisions, planContext, planLinks, automationSettings, beneficiaries: planBeneficiaries, beneficiaryLinks: planBeneficiaryLinks } = workplan;
  const runAutomations = new RunAutomationsHandler(projects, plannedActivities, new PrismaDeliveryFactsReader(prisma), automationSettings, new PrismaReminderAudience(prisma), new PrismaReminderLedger(prisma), personNotifier, automationSettings);
  const projectRisks = new PrismaProjectRiskRepository(prisma);
  const donorIndicatorMappings = new PrismaDonorIndicatorMappingRepository(prisma);
  const collectionFacts = new PrismaCollectionFactsReader(prisma);
  const entryDueDays = new PrismaEntryDueDays(prisma);
  const projectHealth = new ProjectHealthService(plannedActivities, new PrismaDeliveryFactsReader(prisma), collectionFacts);
  const riskTrendStore = new PrismaRiskTrendStore(prisma);
  const riskRefresh = new RefreshProjectRiskHandler(projects, projectHealth, checklist, periods, riskTrendStore, audits);
  const assignmentQueue = new AssignmentQueue([
    new PlanItemAssignmentSource(prisma), new TaskAssignmentSource(prisma), new ChecklistAssignmentSource(prisma), new ReportDeadlineAssignmentSource(prisma),
    new ActivityFixAssignmentSource(prisma), new EvidenceReviewAssignmentSource(prisma), new ActivityReviewAssignmentSource(prisma), new ValueReviewAssignmentSource(prisma), new RecordReviewAssignmentSource(prisma),
    new IndicatorValueAssignmentSource(collectionFacts), new RiskReviewAssignmentSource(prisma),
  ]);
  const evidenceLinker = new EvidenceLinkService(evidence, activities, indicatorUpdates, audits, taskReconciler, placeTree.recordPlaces);
  const indicatorAnalytics = new IndicatorAnalyticsService(periods, indicators, indicatorUpdates, logframe);
  const periodFinancials = new PrismaPeriodFinancialRepository(prisma);
  const financeInputs = new FinanceInputsService(reportingProfiles, periodFinancials);
  const reportPlanner = new InferredReportPlanner(ids);
  const evidencePackageBuilder = new EvidencePackageBuilder(evidence);
  const claimVerifier = new DeterministicClaimVerifier();
  const hashService = new Sha256HashService();
  const logframeVersioner = new LogframeVersioner(logframe, indicators, logframeVersions, hashService, ids);
  const verificationEvidencePolicy = new VerificationEvidencePolicy(indicators, reportingProfiles);
  const assertionExtractor = new DeterministicAssertionExtractor();
  const revisionService = new ReportRevisionService(reportRevisions, sections, hashService);
  const sectionRegenerationTracker = new InMemorySectionRegenerationTracker();
  const backgroundTasks = new Set<Promise<void>>();
  const runInBackground = (task: () => Promise<void>): void => {
    // Started inside a unit of work, a task waits for the commit: it must see what the request wrote, and it must
    // never hold on to a transaction that has closed.
    const start = (): void => {
      const running: Promise<void> = Promise.resolve()
        .then(() => task())
        .catch((error: unknown) => logger.error("Background task failed", { error: error instanceof Error ? error.message : String(error) }))
        .finally(() => backgroundTasks.delete(running));
      backgroundTasks.add(running);
    };
    UnitOfWork.afterCommit(start);
  };
  // Project setup wizard (Phase 36): the organisation must have AI on and have opted in (checked here) before any
  // document is read. The daily cap comes from the environment; 10 a day across the organisation by default.
  const resolveSetupLlm = async (tenantId: string, model?: string): Promise<ILLMProvider | null> => {
    try {
      const org = await organizations.findByTenant(TenantId.create(tenantId));
      if (!org.ok || !org.value?.aiEnabled || !org.value.setupAssistEnabled) return null;
      const resolved = await gateTenantLlm(await resolveTenantLlm(tenantId), tenantId, "project-setup");
      // A heavier model for the structural areas is used only with the same provider (its key and endpoint stay the organisation's).
      const pinned = (config?: Parameters<typeof createLLMProvider>[0]) => createLLMProvider(model ? { ...(config ?? {}), model } : config);
      const provider = resolved ? pinned(resolved) : process.env.LLM_PROVIDER ? pinned() : null;
      if (!provider || provider.name === "stub") return null;
      return new UsageRecordingLlmProvider(provider, llmUsage, ids, { tenantId, operationType: "SETUP_ASSIST", promptId: "project-setup" });
    } catch (error) {
      logger.warn("Project setup LLM unavailable", { tenantId, error: error instanceof Error ? error.message : String(error) });
      return null;
    }
  };
  const projectSetupWizard = createProjectSetupModule({
    prisma,
    ids,
    clock,
    audits,
    orgs: organizations,
    storage,
    documents: setupDocuments,
    parseUploadedFile: new ParseUploadedFileHandler(parser),
    llmFor: resolveSetupLlm,
    heavyModel: process.env.SETUP_HEAVY_MODEL?.trim() || undefined,
    placeLookupUrl: process.env.PLACE_LOOKUP_URL?.trim() || undefined,
    onProviderError: (info) => logger.warn("Project setup: the AI service refused a request", info),
    runInBackground,
    maxRunsPerDay: Number.parseInt(process.env.SETUP_ASSIST_RUNS_PER_DAY ?? "10", 10) || 10,
    // Enterprise has no daily document cap; any failure to read the plan keeps the cap.
    hasNoDailyCap: async (tenantId) => {
      const entitlement = await entitlements.resolve({ tenantId: tenantId.toString() }).catch(() => null);
      return !!entitlement?.ok && entitlement.value.planCode === "ENTERPRISE";
    },
    concurrency: Math.min(8, Math.max(1, Number.parseInt(process.env.SETUP_ASSIST_CONCURRENCY ?? "3", 10) || 3)),
    callTimeoutMs: Math.min(240_000, Math.max(15_000, Number.parseInt(process.env.SETUP_ASSIST_CALL_TIMEOUT_MS ?? "90000", 10) || 90_000)),
  });
  const unsupportedClaimProjector = new ChecklistUnsupportedClaimProjector(ids, checklist);
  const planDelivery = new PlanDeliveryService(plannedActivities, planRevisions);
  const adaptationRepo = new PrismaAdaptationRepository(prisma);
  const recordChunkBuilder = new RecordChunkBuilder(periods, projects, activities, indicators, indicatorUpdates, evidence, planDelivery, adaptationRepo);
  const lintGrounding = new LintGrounding(recordChunkBuilder, evidencePackageBuilder, financeInputs);
  const assuranceService = new ReportAssuranceService(ids, sections, drafts, reportRevisions, reportClaims, assertionExtractor, claimVerifier, indicatorAnalytics, evidencePackageBuilder, unsupportedClaimProjector, financeInputs, recordChunkBuilder);

  // Agent Memory (Phase 21) — this handler has zero knowledge of the feature
  // beyond invoking an injected hook after a MANUAL_EDIT revision commits
  // (see UpdateReportSectionHandler's constructor docs). The hook itself
  // re-checks both flags at call time (state can change between requests)
  // and is a deliberate no-op — never an error — when either is off.
  const memoryExtractor = new DeterministicMemoryExtractor();
  const extractAgentMemoryHandler = new ExtractAgentMemoryHandler(reportRevisions, sections, drafts, periods, memoryExtractor, agentMemory);
  const onManualEditCommitted = agentMemoryFlagEnabled
    ? async (input: { tenantId: TenantId; sectionId: string; revisionId: string }): Promise<void> => {
        const org = await organizations.findByTenant(input.tenantId);
        if (!org.ok || !org.value?.agentMemoryEnabled) return;
        const result = await extractAgentMemoryHandler.handle(input);
        if (!result.ok) {
          logger.warn("Agent Memory extraction failed", { sectionId: input.sectionId, error: result.error.message });
        }
      }
    : undefined;
  const updateReportSectionHandler = new UpdateReportSectionHandler(sections, drafts, revisionService, assuranceService, audits, onManualEditCommitted, runInBackground, sectionChartService);
  const claimSuggestionHandler = new GetClaimSuggestionHandler(reportClaims, drafts, indicatorAnalytics);
  const requirementResolver = new DeterministicRequirementResolver(ids, periods, requirementPacks, awardOverrides, reportPlans, resolvedRequirements);

  const detectMissingEvidenceHandler = new DetectMissingEvidenceHandler(ids, checklist, checklistDetector, periods, drafts, templates, indicatorUpdates, sections, activities, evidence, audits, indicatorAnalytics, financeInputs, indicators);
  // Reading the checklist or a period's readiness closes the items the data already satisfies: no manual scan needed.
  const checklistReconciler = new ChecklistReconciler(detectMissingEvidenceHandler);
  const calculateReadinessHandler = new CalculateReadinessHandler(periods, drafts, sections, indicators, indicatorUpdates, evidence, activities, checklist, templates, indicatorAnalytics, lintGrounding, checklistReconciler, audits, planDelivery);

  if (jobRegistrar?.register) {
    jobRegistrar.register(
      "checklist.generate",
      async (payload) => {
        const tenantId = String(payload.tenantId);
        const reportingPeriodId = String(payload.reportingPeriodId);
        const tenant = { toString: () => tenantId } as import("@donordesk/domain").TenantId;
        const systemCtx = {
          tenant: { tenantId: tenant, userId: "system", role: "ADMIN" as const },
          requestId: "system",
        } as import("@donordesk/application").AuthenticatedContext;
        try {
          await detectMissingEvidenceHandler.handle(systemCtx, reportingPeriodId);
        } catch (error) {
          logger.error("checklist.generate_failed", { reportingPeriodId, error: String(error) });
        }
      },
    );
  }

  const createExportHandler = new CreateExportHandler(ids, exports, projects, periods, drafts, sections, indicators, indicatorUpdates, activities, checklist, evidence, submissionSnapshots, exportBuilder, storage, audits, donorTemplateMappings, templates, reportClaims, reportArtifacts, logframeVersions);
  const templateExtractionRunner = new TemplateExtractionRunner(templates, templateExtraction, templateFiles, structuredParser, audits);
  const uploadTemplateHandler = new UploadTemplateHandler(ids, templates, templateFiles, templateExtractionRunner, runInBackground, audits);
  const parseTemplateFileHandler = new ParseTemplateFileHandler(structuredParser, templateFiles);
  const donorTemplateStructureParser = new MammothDonorTemplateStructureParser();
  const detectTemplateRegionsHandler = new DetectTemplateRegionsHandler(ids, templates, donorTemplateMappings, donorTemplateStructureParser, audits);
  const updateTemplateMappingHandler = new UpdateTemplateMappingHandler(donorTemplateMappings, audits);
  const approveTemplateMappingHandler = new ApproveTemplateMappingHandler(donorTemplateMappings, donorTemplateRenderer, storage, audits);
  const lockTemplateMappingHandler = new LockTemplateMappingHandler(periods, donorTemplateMappings, audits);
  const reportNotifier = new ReportNotifier(personNotifier, projects, projectMembers, webhookDispatcher);
  // The infographic handlers are built further down; approval reaches them through this late-bound hook.
  let autoRefreshInfographics: AutoRefreshInfographicsHandler | undefined;
  const approveReportHandler = new ApproveReportHandler(drafts, periods, checklist, reportClaims, sections, reportRevisions, resolvedRequirements, audits, indicatorAnalytics, lintGrounding, { profiles: reportingProfiles, projects, members: projectMembers }, reportNotifier, logframeVersions, { afterApproval: async (hookCtx, report) => autoRefreshInfographics?.afterApproval(hookCtx, report) });
  const defaultTemplateResolver = new DefaultTemplateResolver(templates, reportingProfiles);
  const closingPlanHandler = new PlanClosingReportHandler(projects, periods, drafts, indicators, indicatorUpdates, activities, reportingProfiles, templates, financeInputs, defaultTemplateResolver, projectMembers);
  const createReportingPeriodHandler = new CreateReportingPeriodHandler(ids, periods, projects, templates, projectSetup, reportingProfiles, readiness, audits, events, activities, defaultTemplateResolver);
  const ensureAutoPeriodHandler = new EnsureAutoPeriodHandler(projects, reportingProfiles, periods, createReportingPeriodHandler);

  const periodContextBuilder = new ReportGenerationContextBuilder(periods, projects, organizations, new PeriodTemplateResolver(templates, periods), indicatorUpdates, activities, indicatorAnalytics, evidencePackageBuilder, getReportDraftGenerator, financeInputs, evidence, planDelivery, reportingProfiles);
  const saveDashboard = new SaveDashboardHandler(ids, dashboards, visibleProjects, audits, clock);
  const placeResults = new GetProjectPlaceResultsHandler(projects, periods, indicators, indicatorUpdates, places);
  const listPlacesForExport = new ListPlacesHandler(places);
  const finance = createFinanceModule({ prisma, ids, clock, audits, projects, visible: visibleProjects, evidence });
  // Assessments and long surveys (Phase 62). The ordinary save, request and problem handlers are reached lazily: they are built below.
  const assessments = createAssessmentModule({
    memberParameters,
    prisma, ids, clock, audits, files: collectionFiles, storage, forms: collectionForms, records: collectionRecords, places, roster: projectRoster, notifier: personNotifier, parser,
    save: { handle: (ctx, input, formId) => handlers.saveCollectionForm.handle(ctx, input, formId) },
    tasks: { handle: (ctx, projectId, input) => handlers.createTask.handle(ctx, projectId, input) },
    risks: { handle: (ctx, projectId, input) => handlers.createRisk.handle(ctx, projectId, input) },
  });
  const datasetExtras = new DatasetExtrasService(workplan.handlers.listWorkPlan, activities, new PrismaBudgetRepository(prisma), placeResults, places, logframe, finance.handlers.getProjectFinance, visibleProjects, bookmarks, placeFlows);
  const countFacts = new CountFactsService(places, projects, datasetExtras, finance.fundings, finance.sources);
  const getProjectDataSheet = new GetProjectDataSheetHandler(periods, logframe, indicators, indicatorUpdates, financeInputs, periodFinancials, finance.registerFinanceRows);
  const visualReaders = createSourceReaders(datasetExtras);
  const dataAlerts = new PrismaDataAlertRepository(prisma);
  // Phase 54 datasets. The bulk indicator save and the canvas create are defined further down; the closures read them at request time.
  const datasets = createDatasetsModule({
    memberParameters,
    prisma, visible: visibleProjects, audit: audits, clock, ids, storage, places, indicators, updates: indicatorUpdates, periods, forms: { forms: collectionForms, records: collectionRecords, places, assignments: new PrismaCollectionAssignmentRepository(prisma) },
    lists: { lists: new PrismaListStore(prisma), entries: new PrismaEntryStore(prisma), rules: new PrismaListSettings(prisma).accessRules() },
    bulkSave: { handle: (ctx, input) => bulkUpsertIndicatorUpdates.handle(ctx, input) },
    createCanvas: { handle: (ctx, input) => createCanvasForDatasets.handle(ctx, input) },
  });
  const records = createRecordsModule({ prisma, ids, clock, audits, personNotifier, organizations, llmUsage, entitlements, workspaceLlm: resolveWorkspaceLlm });
  const meal = createMealModule({ prisma, ids, clock, audits, visible: visibleProjects, indicators, projects, dataSheet: getProjectDataSheet, members: projectMembers, users, personNotifier, organizations, llmUsage, entitlements, codingLlm: (tenantId) => resolveCodingLlm(tenantId) });
  const visualData = new VisualDataService(visualReaders, getProjectDataSheet, visibleProjects, processDataVersions, undefined, datasets.sources);
  const getProjectInfographicData = new GetProjectInfographicDataHandler(
    projects, periods, indicators, indicatorUpdates, financeInputs, periodFinancials,
    planBeneficiaries, planBeneficiaryLinks, plannedActivities, new PrismaDeliveryFactsReader(prisma), planContext, clock, reportingProfiles,
  );
  const infographicRepository = new PrismaInfographicRepository(prisma);
  const infographicRenderer = new InfographicComposerRenderer();
  const infographicBrand = new PrismaOrganizationBrandReader(prisma);
  const infographicAssets = new PrismaInfographicAssetRepository(prisma);
  const infographicBrandKits = new PrismaBrandKitRepository(prisma);
  const infographicUserTemplates = new PrismaInfographicUserTemplateRepository(prisma);
  const infographicShares = new PrismaInfographicShareRepository(prisma);
  const portfolioOverview = new GetPortfolioOverviewHandler(new VisibleProjects(projects, projectMembers), projectHealth, projectRisks, periods, clock);
  const getPortfolioInfographicData = new GetPortfolioInfographicDataHandler(portfolioOverview, clock);
  const infographicRender = new InfographicRenderService(getProjectInfographicData, getProjectDataSheet, infographicBrand, infographicBrandKits, infographicAssets, mediaReader, clock, getPortfolioInfographicData);
  const infographicNotifier = new InfographicNotifier(personNotifier, projects, projectMembers, users);
  const createInfographic = new CreateInfographicHandler(ids, infographicRepository, audits, clock, infographicUserTemplates);
  const updateInfographic = new UpdateInfographicHandler(infographicRepository, audits, clock);
  const listProjectInfographics = new ListProjectInfographicsHandler(infographicRepository);
  const getInfographic = new GetInfographicHandler(infographicRepository);
  const deleteInfographic = new DeleteInfographicHandler(infographicRepository, audits);
  autoRefreshInfographics = new AutoRefreshInfographicsHandler(infographicRepository, createInfographic, periods, infographicNotifier, audits);
  const canvasExports = new PrismaCanvasExportRepository(prisma);
  const canvasLinks = new PrismaCanvasShareLinkRepository(prisma);
  const canvasVersions = new PrismaCanvasVersionRepository(prisma);
  const canvasAi = new PrismaCanvasAiSetting(prisma);
  // A file holds a dataset block as the table the screen showed: it is read through the resolver, which is built further down.
  let resolveCanvasHandler: ResolveCanvasHandler | undefined;
  const canvasDataTables = dataTablesFrom({ handle: (ctx, id, options) => resolveCanvasHandler!.handle(ctx, id, options) });
  const canvasRender = { render: infographicRender, renderer: infographicRenderer, dataTables: canvasDataTables };
  const publishCanvas = new PublishCanvasHandler(canvases, canvasExports, canvasRender, storage, ids, audits, clock);
  const canvasAskProject = new AskProjectHandler(organizations, projects, visibleProjects, getProjectDataSheet, activities, evidence, llmUsage, audits, clock, (tenantId) => resolveAskLlm(tenantId), entitlements);
  const canvasAiText = new GetInfographicAiTextHandler(getProjectInfographicData, getProjectDataSheet, (tenantId) => resolveInfographicLlm(tenantId));
  const exportInfographic = new ExportInfographicHandler(infographicRepository, infographicRender, infographicRenderer, storage, ids, audits, clock);
  const listInfographicExports = new ListInfographicExportsHandler(infographicRepository);
  const getInfographicExportFile = new GetInfographicExportFileHandler(infographicRepository, storage);
  const previewCollectionTotals = new PreviewCollectionTotalsHandler(collectionForms, collectionRecords, indicators, periods);
  const autoReview = new AutoReviewService(indicatorUpdates, reportingProfiles, audits);
  const bulkUpsertIndicatorUpdates = new BulkUpsertIndicatorUpdatesHandler(ids, indicatorUpdates, indicators, periods, audits, evidenceLinker, taskReconciler, undefined, autoReview);
  const getDonorIndicatorMappingHandler = new GetDonorIndicatorMappingHandler(templates, indicators, donorIndicatorMappings);
  const sectionDataCharts = new SectionDataChartsHandler(sections, drafts, periods, reportArtifacts, getProjectDataSheet, ids, audits);
  const sectionInfographics = new SectionInfographicsHandler(sections, drafts, periods, reportArtifacts, infographicRepository, ids, audits);
  const listPeriodIndicators = new ListPeriodIndicatorsHandler(periods, logframe, indicators, indicatorUpdates, activities, projects, new PrismaEntryDueDays(prisma), clock);
  const setupAppliers = createSetupAppliers(() => ({
    importLogframe: handlers.importLogframe, importIndicators: handlers.importIndicators, createAllPeriods: handlers.createAllPeriods,
    importWorkPlan: handlers.importWorkPlan, importPlaces: handlers.importPlaces, createRisk: handlers.createRisk, listRisks: handlers.listRisks,
    listFundingSources: finance.handlers.listFundingSources, createFundingSource: finance.handlers.createFundingSource,
    addProjectFunding: finance.handlers.addProjectFunding, fundings: finance.fundings, projects,
    workspace: {
      // Only the folders hold periods back here; any other readiness gap is the periods' own refusal to report.
      stillPreparing: async (ctx, projectId) => {
        const r = await readiness.compute(projectId, ctx.tenant.tenantId);
        return r.ok && r.value.blockers.some((b) => b.code === "WORKSPACE_PENDING");
      },
    },
  }));
  const pendingMembers = new PrismaPendingMemberRepository(prisma);
  const launchStepDeps = (): LaunchStepDeps => ({
    setSimpleReview: handlers.setSimpleReview, setFrameworkVocabulary: handlers.setFrameworkVocabulary, setPeriodEntryWindow: handlers.setPeriodEntryWindow, listReportingPeriods: handlers.listReportingPeriods,
    listIndicators: handlers.listIndicators, createFormFromIndicator: handlers.createFormFromIndicator, inviteUser: handlers.inviteUser,
    listPendingInvitations: handlers.listPendingInvitations, assignProjectMember: handlers.assignProjectMember, setIndicatorOwner: handlers.setIndicatorOwner,
    listWorkPlan: handlers.listWorkPlan, assignPlannedActivity: handlers.assignPlannedActivity, addBudgetLine: handlers.addBudgetLine,
    getPlanItemBudget: handlers.getPlanItemBudget, applyDashboardTemplate: handlers.applyDashboardTemplate, updateProject: handlers.updateProject,
  });
  const setupLaunchSteps = createLaunchSteps(launchStepDeps, { users: createUserDirectory(users), libraryLinks: new IndicatorLibraryLinkWriter(indicators, audits), placeRecording: new IndicatorPlaceRecordingWriter(indicators, audits), pending: pendingMembers, now: () => clock.now(), newId: () => ids.generate() });
  const pendingMemberResolver = createPendingMemberResolver(launchStepDeps, pendingMembers, users, audits);
  // The sector library (phase 46) writes through the ordinary create handlers, so they are built once and shared.
  const createIndicatorHandler = new CreateIndicatorHandler(ids, indicators, audits);
  const createLogframeItemHandler = new CreateLogframeItemHandler(ids, logframe, audits);
  const createCanvasForDatasets = new CreateCanvasHandler(ids, canvases, visibleProjects, audits, clock);
  const sectorLibrary = createSectorLibraryModule({ prisma, clock, audits, logframe, indicators, createIndicator: createIndicatorHandler, createLogframeItem: createLogframeItemHandler });
  const handlers: Container["handlers"] = {
    ...workplan.handlers,
    ...finance.handlers,
    ...assessments.handlers,
    ...placeTree.handlers,
    ...meal.handlers,
    ...records.handlers,
    // The bulk save is read lazily so the save runs through the wrapped (atomic) handler like every other caller.
    ...createPlaceEntryHandlers({ projects, visible: visibleProjects, places, areas: placeTree.areas, links: placeTree.links, plan: plannedActivities, indicators, updates: indicatorUpdates, periods, bulk: { handle: (ctx, input) => handlers.bulkUpsertIndicatorUpdates.handle(ctx, input) } }),
    ...sectorLibrary.handlers,
    ...datasets.handlers,
    suggestPresenceRows: new SuggestPresenceRowsHandler(workplan.handlers.listWorkPlan, new ListProjectPeopleHandler(projectMembers, users)),
    signUp: new SignUpHandler(ids, organizations, users, auth, events, audits, provisionTenant),
    login: new LoginHandler(users, auth, audits, mfaService),
    completeMfaLogin: new CompleteMfaLoginHandler(users, auth, mfaService, audits),
    getMfaStatus: new GetMfaStatusHandler(users, organizations, process.env.AUTH_PROVIDER === "oidc"),
    beginMfaEnrollment: new BeginMfaEnrollmentHandler(users, mfaService),
    enableMfa: new EnableMfaHandler(users, mfaService, audits),
    disableMfa: new DisableMfaHandler(users, auth, mfaService, audits, organizations),
    resetUserMfa: new ResetUserMfaHandler(users, audits),
    googleSignIn: new GoogleSignInHandler(googleSignIn, users, organizations, auth, ids, audits, provisionTenant),
    inviteUser: new InviteUserHandler(ids, users, invitations, audits, notify, entitlements, projects, process.env.WEB_BASE_URL),
    listPendingInvitations: new ListPendingInvitationsHandler(invitations),
    acceptInvitation: new AcceptInvitationHandler(ids, users, invitations, auth, audits, entitlements, projectMembers, pendingMemberResolver),
    changeRole: new ChangeRoleHandler(users, audits, entitlements),
    setUserStatus: new SetUserStatusHandler(users, projectMembers, audits),
    cancelInvitation: new CancelInvitationHandler(invitations, audits),
    changePassword: new ChangePasswordHandler(users, auth, audits, clock),
    getMyProfile: new GetMyProfileHandler(users, userProfiles),
    updateMyProfile: new UpdateMyProfileHandler(users, userProfiles, audits),
    setMyAvatar: new SetMyAvatarHandler(userProfiles, new SharpImageNormalizer(), audits, clock),
    removeMyAvatar: new RemoveMyAvatarHandler(userProfiles, audits),
    getAvatar: new GetAvatarHandler(userProfiles),
    requestPasswordReset: new RequestPasswordResetHandler(
      ids, users, passwordResetTokens, passwordResetRateLimiter, audits, notify, clock,
      { webBaseUrl: process.env.WEB_BASE_URL ?? "http://localhost:3000" },
    ),
    confirmPasswordReset: new ConfirmPasswordResetHandler(users, passwordResetTokens, auth, audits, clock),
    updateOrganization: new UpdateOrganizationHandler(organizations, audits),
    updateOrganizationReportingDefaults: new UpdateOrganizationReportingDefaultsHandler(organizations, audits),
    updateAgentMemorySettings: new UpdateAgentMemorySettingsHandler(organizations, audits),
    updateAskSettings: new UpdateAskSettingsHandler(organizations, audits),
    updateMfaRequirement: new UpdateMfaRequirementHandler(organizations, users, audits, clock, process.env.AUTH_PROVIDER === "oidc"),
    listConnectors: new ListConnectorsHandler(dataConnectors, connectorSecrets),
    saveConnector: new SaveConnectorHandler(ids, collectionForms, dataConnectors, connectorSecrets, audits, clock),
    deleteConnector: new DeleteConnectorHandler(dataConnectors, audits),
    syncConnector: new SyncConnectorHandler(collectionForms, collectionRecords, dataConnectors, connectorSecrets, connectorHttp, audits, clock),
    askProject: new AskProjectHandler(organizations, projects, visibleProjects, getProjectDataSheet, activities, evidence, llmUsage, audits, clock, (tenantId) => resolveAskLlm(tenantId), entitlements),
    getAskAccess: new GetAskAccessHandler(organizations, entitlements),
    startSetupExtraction: projectSetupWizard.handlers.startSetupExtraction,
    getSetupProposal: projectSetupWizard.handlers.getSetupProposal,
    listSetupProposals: projectSetupWizard.handlers.listSetupProposals,
    editSetupProposal: projectSetupWizard.handlers.editSetupProposal,
    rerunSetupArea: projectSetupWizard.handlers.rerunSetupArea,
    setSetupDocumentKind: projectSetupWizard.handlers.setSetupDocumentKind,
    getSetupSourcePassage: projectSetupWizard.handlers.getSetupSourcePassage,
    discardSetupProposal: projectSetupWizard.handlers.discardSetupProposal,
    updateSetupAssistSettings: projectSetupWizard.handlers.updateSetupAssistSettings,
    startBlankSetup: projectSetupWizard.handlers.startBlankSetup,
    getSetupDraft: projectSetupWizard.handlers.getSetupDraft,
    editSetupDraft: projectSetupWizard.handlers.editSetupDraft,
    applyDefaultPack: projectSetupWizard.handlers.applyDefaultPack,
    listOrganisationPacks: projectSetupWizard.handlers.listOrganisationPacks,
    saveOrganisationPack: projectSetupWizard.handlers.saveOrganisationPack,
    removeOrganisationPack: projectSetupWizard.handlers.removeOrganisationPack,
    changeSetupResults: projectSetupWizard.handlers.changeSetupResults,
    addSetupLibrary: new AddSetupLibraryHandler(sectorLibrary.library, projectSetupWizard.handlers.changeSetupResults, clock),
    changeSetupPlaces: projectSetupWizard.handlers.changeSetupPlaces,
    changeSetupPlan: projectSetupWizard.handlers.changeSetupPlan,
    changeSetupFinance: projectSetupWizard.handlers.changeSetupFinance,
    changeSetupRisks: projectSetupWizard.handlers.changeSetupRisks,
    signOffSetup: projectSetupWizard.handlers.signOffSetup,
    // Apply (Phase 36.3) delegates to the ordinary handlers in this table, read when it runs (after their versioning wrappers).
    previewSetupApply: new PreviewSetupApplyHandler(projectSetupWizard.proposals, setupAppliers, clock),
    applySetupProposal: new ApplySetupProposalHandler(projectSetupWizard.proposals, projectSetupWizard.runs, setupAppliers, { handle: (ctx, input) => handlers.createProject.handle(ctx, input) }, setupDocuments, audits, clock, ids, new SetProjectDeadlineOffsetHandler(reportingProfiles, audits)),
    launchProject: new LaunchProjectHandler(projectSetupWizard.proposals, projectSetupWizard.runs, { handle: (ctx, id, input) => handlers.applySetupProposal.handle(ctx, id, input) }, organizations, createUserDirectory(users), setupLaunchSteps, audits, clock, ids),
    listPendingAgentMemory: new ListPendingAgentMemoryHandler(agentMemory),
    approveAgentMemory: new ApproveAgentMemoryHandler(agentMemory, audits),
    rejectAgentMemory: new RejectAgentMemoryHandler(agentMemory, audits),
    deactivateAgentMemory: new DeactivateAgentMemoryHandler(agentMemory, audits),
    connectGoogleDrive: new ConnectGoogleDriveHandler(
      googleDriveOAuth,
      organizations,
      async (tenantId, refreshToken) => googleDriveCredentials.save(tenantId, refreshToken),
      audits,
    ),
    linkGoogleDriveEvidence: new LinkGoogleDriveEvidenceHandler(ids, evidence, evidenceStorage, events, audits, evidenceLinker),
    listUsers: new ListUsersHandler(users),
    issueScimCredential: new IssueScimCredentialHandler(scimCredentials, ids, audits),
    listScimCredentials: new ListScimCredentialsHandler(scimCredentials),
    revokeScimCredential: new RevokeScimCredentialHandler(scimCredentials, audits),
    createProject: new CreateProjectHandler(ids, projects, projectSetup, reportingProfiles, organizations, projectWorkspace, events, audits, entitlements, projectMembers),
    createDemoProject: new CreateDemoProjectHandler(ids, projects, projectSetup, reportingProfiles, logframe, indicators, templates, audits, new DemoContentSeeder({
      acknowledgeSetup: { handle: (ctx, projectId) => handlers.acknowledgeProjectSetup.handle(ctx, projectId) },
      createPeriod: { handle: (ctx, input) => handlers.createReportingPeriod.handle(ctx, input) },
      createIndicatorValue: { handle: (ctx, input) => handlers.createIndicatorUpdate.handle(ctx, input) },
      verifyIndicatorValue: { handle: (ctx, id) => handlers.verifyIndicatorUpdate.handle(ctx, id) },
      createActivity: { handle: (ctx, input) => handlers.createActivityUpdate.handle(ctx, input as never) },
      reviewActivity: { handle: (ctx, id, decision) => handlers.reviewActivity.handle(ctx, id, decision) },
    })),
    deleteDemoProject: new DeleteDemoProjectHandler(projects, demoProjects, audits),
    updateProject: new UpdateProjectHandler(projects, periods, audits),
    archiveProject: new ArchiveProjectHandler(projects, audits),
    restoreProject: new RestoreProjectHandler(projects, audits, entitlements),
    listProjects: new ListProjectsHandler(projects, projectMembers),
    checkProjectCode: new CheckProjectCodeHandler(projects),
    getProject: new GetProjectHandler(projects),
    assignProjectMember: new AssignProjectMemberHandler(ids, projectMembers, projects, users, audits, notify),
    updateProjectMember: new UpdateProjectMemberHandler(projectMembers, audits),
    removeProjectMember: new RemoveProjectMemberHandler(projectMembers, audits),
    listProjectMembers: new ListProjectMembersHandler(projectMembers),
    getProjectSetup: new GetProjectSetupHandler(readiness),
    acknowledgeProjectSetup: new AcknowledgeProjectSetupHandler(projectSetup, readiness, audits),
    retryProjectWorkspace: new RetryProjectWorkspaceHandler(projectWorkspace, projects, projectSetup, events, audits),
    repairProjectWorkspace: new RepairProjectWorkspaceHandler(projectWorkspace, projects, projectSetup, audits),
    listWorkspaceFiles: new ListWorkspaceFilesHandler(projectWorkspace, projects),
    provisionTenantWorkspaces: new ProvisionTenantWorkspacesHandler(projectWorkspace, projects, projectSetup, events, audits),
    setupOrganisationFolders: new SetupOrganisationFoldersHandler(projectWorkspace, projects, audits),
    importDriveFile: new ImportDriveFileHandler(driveFileReader, parser, uploadTemplateHandler, new ImportLogframeHandler(ids, logframe, audits), audits, parseTemplateFileHandler),
    getReportingProfile: new GetReportingProfileHandler(reportingProfiles),
    upsertReportingProfile: new UpsertReportingProfileHandler(ids, reportingProfiles, templates, audits),
    uploadTemplate: uploadTemplateHandler,
    detectTemplateRegions: detectTemplateRegionsHandler,
    updateTemplateMapping: updateTemplateMappingHandler,
    approveTemplateMapping: approveTemplateMappingHandler,
    lockTemplateMapping: lockTemplateMappingHandler,
    updateTemplateSections: new UpdateTemplateSectionsHandler(templates, audits),
    deleteTemplate: new DeleteTemplateHandler(templates, reportingProfiles, audits),
    listTemplates: new ListTemplatesHandler(templates),
    getTemplate: new GetTemplateHandler(templates, templates),
    getTemplateVersion: new GetTemplateVersionHandler(templates),
    getTemplateOriginalFile: new GetTemplateOriginalFileHandler(templates, templateFiles),
    parseTemplateFile: parseTemplateFileHandler,
    updateTemplateRequirements: new UpdateTemplateRequirementsHandler(templates, audits),
    updateTemplateMetadata: new UpdateTemplateMetadataHandler(templates, audits),
    reextractTemplate: new ReextractTemplateHandler(templates, templateExtractionRunner, runInBackground, audits),
    markTemplateReviewed: new MarkTemplateReviewedHandler(templates, audits),
    setTemplateLibrary: new SetTemplateLibraryHandler(templates, audits),
    setTemplateDefault: new SetDefaultTemplateHandler(ids, templates, reportingProfiles, audits),
    listLibraryTemplates: new ListLibraryTemplatesHandler(templates),
    cloneTemplate: new CloneTemplateHandler(ids, templates, audits),
    previewTemplateBrief: new PreviewTemplateBriefHandler(templates, new NarratorBriefRenderer()),
    createLogframeItem: createLogframeItemHandler,
    updateLogframeItem: new UpdateLogframeItemHandler(logframe, audits),
    getFrameworkDocument: new GetFrameworkDocumentHandler(logframe, indicators, reportingProfiles),
    moveLogframeItem: new MoveLogframeItemHandler(logframe, audits),
    importLogframe: new ImportLogframeHandler(ids, logframe, audits),
    copyProjectSetup: new CopyProjectSetupHandler(projects, logframe, indicators, ids, audits),
    importIndicators: new ImportIndicatorsHandler(ids, logframe, indicators, audits),
    createIndicator: createIndicatorHandler,
    updateIndicatorSemantics: new UpdateIndicatorSemanticsHandler(indicators, audits),
    updateIndicator: new UpdateIndicatorHandler(indicators, indicatorUpdates, audits, { reader: new FrameworkApprovalReader(logframeVersions), guard: indicatorApprovalGuard }),
    moveIndicator: new MoveIndicatorHandler(indicators, logframe, indicatorApprovalGuard, audits),
    archiveIndicator: new ArchiveIndicatorHandler(indicators, indicatorUpdates, indicatorApprovalGuard, audits),
    restoreIndicator: new RestoreIndicatorHandler(indicators, audits),
    listLogframeVersions: new ListLogframeVersionsHandler(logframeVersions),
    getLogframeChanges: new GetLogframeChangesHandler(logframeVersions),
    approveLogframeVersion: new ApproveLogframeVersionHandler(logframeVersions, logframeVersioner, audits),
    listFunding: new ListFundingHandler(funding, new VisibleProjects(projects, projectMembers)),
    saveProgramme: new SaveProgrammeHandler(funding, ids, audits),
    saveGrant: new SaveGrantHandler(funding, ids, audits),
    placeProject: new PlaceProjectHandler(funding, projects, audits),
    listArchivedIndicators: new ListArchivedIndicatorsHandler(indicators),
    confirmIndicatorSemantics: new ConfirmIndicatorSemanticsHandler(indicators, audits),
    submitPeriodIndicatorUpdates: new SubmitPeriodIndicatorUpdatesHandler(indicatorUpdates, indicators, periods, activities, audits, { notify: personNotifier, projects, members: projectMembers }),
    setPeriodEntryWindow: new SetPeriodEntryWindowHandler(periods, audits),
    returnPeriodIndicatorUpdates: new ReturnPeriodIndicatorUpdatesHandler(indicatorUpdates, indicators, periods, activities, audits, personNotifier),
    verifyPeriodIndicatorUpdates: new VerifyPeriodIndicatorUpdatesHandler(indicatorUpdates, indicators, periods, activities, audits, verificationEvidencePolicy),
    parseUploadedFile: new ParseUploadedFileHandler(parser),
    exportOrganization: new ExportOrganizationHandler(new OrganizationExporter(prisma, storage), audits),
    listCollectionForms: new ListCollectionFormsHandler(collectionForms, collectionRecords),
    getCollectionForm: new GetCollectionFormHandler(collectionForms, collectionRecords),
    saveCollectionForm: new SaveCollectionFormHandler(ids, collectionForms, indicators, audits, clock),
    createFormFromIndicator: new CreateFormFromIndicatorHandler(indicators, { handle: (ctx, input, formId) => handlers.saveCollectionForm.handle(ctx, input, formId) }),
    setCollectionFormStatus: new SetCollectionFormStatusHandler(collectionForms, audits, clock),
    deleteDraftCollectionForm: new DeleteDraftCollectionFormHandler(collectionForms, audits),
    submitCollectionRecord: new SubmitCollectionRecordHandler(ids, collectionForms, collectionRecords, audits, clock, collectionFiles, assessments.recorder, lookupResolver, memberParameters),
    listCollectionRecords: new ListCollectionRecordsHandler(collectionForms, collectionRecords, async (tenantId) => {
      const listed = await users.listByTenant(tenantId);
      return new Map(listed.ok ? listed.value.map((u) => [u.id.toString(), u.name] as [string, string]) : []);
    }, places, collectionFiles, { entries: new PrismaEntryStore(prisma), rules: new PrismaListSettings(prisma).accessRules(), lists: new PrismaListStore(prisma) }, memberParameters),
    uploadCollectionFile: new UploadCollectionFileHandler(ids, collectionForms, collectionFiles, storage, clock),
    getCollectionFile: new GetCollectionFileHandler(collectionFiles, storage),
    getOfflinePack: new GetOfflinePackHandler(collectionForms, places, clock, { listEntries: new PackListEntries(new PrismaListStore(prisma), new PrismaEntryStore(prisma), new PrismaListSettings(prisma).accessRules()), indicators, periods, myWeek: new PrismaMyWeekReader(prisma), entryPlaces: { handle: (ctx, projectId) => handlers.listAgendaPlaces.handle(ctx, projectId) }, placeSheet: { handle: (ctx, input) => handlers.getPlaceSheet.handle(ctx, input) }, planPlaces: placeTree.links, assessments: assessments.pack }, memberParameters),
    listDashboards: new ListDashboardsHandler(dashboards),
    getDashboard: new GetDashboardHandler(dashboards),
    saveDashboard,
    addDashboardWidget: new AddDashboardWidgetHandler(ids, dashboards, visibleProjects, clock, audits, canvases),
    deleteDashboard: new DeleteDashboardHandler(dashboards, dashboardLinks, audits),
    getDashboardData: new GetDashboardDataHandler(dashboards, getProjectDataSheet, visibleProjects, datasetExtras),
    previewDashboardCharts: new PreviewDashboardChartsHandler(getProjectDataSheet, visibleProjects, datasetExtras),
    resolveDatasets: new ResolveDatasetsHandler(getProjectDataSheet, visibleProjects, datasetExtras),
    queryVisualData: new QueryVisualDataHandler(visualData),
    listMyAlerts: new ListMyAlertsHandler(dataAlerts),
    addAlert: new AddAlertHandler(ids, dataAlerts, getProjectDataSheet, audits, clock),
    removeAlert: new RemoveAlertHandler(dataAlerts, audits),
    runDataAlerts: new RunDataAlertsHandler(dataAlerts, getProjectDataSheet, personNotifier, clock),
    getVisualDataCatalogue: new GetVisualDataCatalogueHandler(visualReaders, datasets.sources),
    getVisualDataVersion: new GetVisualDataVersionHandler(processDataVersions, visibleProjects),
    listSavedCharts: new ListSavedChartsHandler(savedCharts, visibleProjects),
    listBookmarks: new ListBookmarksHandler(bookmarks),
    listHomePins: new ListHomePinsHandler(homePins, dashboards, featuredDashboards),
    setDashboardFeatured: new SetDashboardFeaturedHandler(ids, featuredDashboards, dashboards, audits, clock),
    isDashboardFeatured: new IsDashboardFeaturedHandler(featuredDashboards),
    listMapOverlays: new ListMapOverlaysHandler(mapOverlays),
    addMapOverlay: new AddMapOverlayHandler(ids, storage, mapOverlays, audits, clock),
    readMapOverlay: new ReadMapOverlayHandler(storage, mapOverlays),
    removeMapOverlay: new RemoveMapOverlayHandler(storage, mapOverlays, audits),
    addHomePin: new AddHomePinHandler(ids, homePins, dashboards, audits, clock),
    moveHomePin: new MoveHomePinHandler(homePins),
    removeHomePin: new RemoveHomePinHandler(homePins, audits),
    getHomeLayout: new GetHomeLayoutHandler(homeLayouts),
    saveHomeLayout: new SaveHomeLayoutHandler(ids, homeLayouts, audits, clock),
    resetHomeLayout: new ResetHomeLayoutHandler(homeLayouts, audits),
    listCanvases: new ListCanvasesHandler(canvases),
    getCanvas: new GetCanvasHandler(canvases),
    createCanvas: createCanvasForDatasets,
    saveCanvas: new SaveCanvasHandler(canvases, audits, clock, canvasVersions),
    deleteCanvas: new DeleteCanvasHandler(canvases, audits),
    duplicateCanvas: new DuplicateCanvasHandler(ids, canvases, audits, clock),
    convertDashboard: new ConvertDashboardHandler(dashboards, canvases, ids, audits, clock),
    convertInfographic: new ConvertInfographicHandler(infographicRepository, canvases, visibleProjects, ids, audits, clock),
    resolveCanvas: (resolveCanvasHandler = new ResolveCanvasHandler(canvases, new PreviewDashboardChartsHandler(getProjectDataSheet, visibleProjects, datasetExtras), getProjectDataSheet, getProjectInfographicData, visibleProjects, datasetExtras, getPortfolioInfographicData, countFacts, datasets.sources)),
    exportCanvas: new ExportCanvasHandler(canvases, infographicRender, infographicRenderer, canvasDataTables),
    buildDataWorkbook: new BuildDataWorkbookHandler(new ExcelTablesWorkbookWriter(), audits),
    publishCanvas,
    listCanvasExports: new ListCanvasExportsHandler(canvases, canvasExports),
    getCanvasExportFile: new GetCanvasExportFileHandler(canvases, canvasExports, storage),
    createCanvasShare: new CreateCanvasShareHandler(canvases, canvasExports, canvasLinks, ids, audits, clock),
    listCanvasShares: new ListCanvasSharesHandler(canvases, canvasLinks, clock),
    revokeCanvasShare: new RevokeCanvasShareHandler(canvases, canvasLinks, audits, clock),
    publicCanvas: new PublicCanvasHandler(canvases, getProjectDataSheet, getProjectInfographicData, datasetExtras, new ShareMapReader(new ListPlacesHandler(places), placeResults as never, workplan.handlers.listWorkPlan as never, projects), countFacts, datasets.sources),
    getCanvasShareFile: new GetCanvasShareFileHandler(canvasExports, storage),
    getPublicCanvasAsset: new GetPublicCanvasAssetHandler(canvases, infographicAssets, mediaReader),
    reviewCanvas: new ReviewCanvasHandler(canvases, audits, infographicNotifier),
    listCanvasVersions: new ListCanvasVersionsHandler(canvases, canvasVersions),
    draftCanvasText: new DraftCanvasTextHandler(canvasAi, canvasAiText, canvasAskProject),
    setCanvasSnapshots: new SetCanvasSnapshotsHandler(canvases, audits),
    runCanvasSnapshots: new RunCanvasSnapshotsHandler(canvases, publishCanvas, clock),
    listMyCanvasSubscriptions: new ListMyCanvasSubscriptionsHandler(canvasSubscriptions),
    subscribeToCanvas: new SubscribeToCanvasHandler(ids, canvasSubscriptions, canvases, audits, clock),
    unsubscribeFromCanvas: new UnsubscribeFromCanvasHandler(canvasSubscriptions, audits),
    runCanvasSubscriptions: new RunCanvasSubscriptionsHandler(canvasSubscriptions, canvases, personNotifier, clock),
    canvasPresence: new CanvasPresenceHandler(processPresence, new GetCanvasHandler(canvases), users),
    setCanvasAi: { handle: async (tenantId: string, enabled: boolean) => { await canvasAi.set(TenantId.create(tenantId), enabled); } },
    listSavedReports: new ListSavedReportsHandler(savedReports, visibleProjects),
    saveSavedReport: new SaveSavedReportHandler(ids, savedReports, visibleProjects, audits, clock),
    deleteSavedReport: new DeleteSavedReportHandler(savedReports, visibleProjects, audits),
    addBookmark: new AddBookmarkHandler(ids, bookmarks, audits, clock),
    removeBookmark: new RemoveBookmarkHandler(bookmarks, audits),
    listDashboardTemplates: new ListDashboardTemplatesHandler(dashboardTemplates),
    getDashboardTemplate: new GetDashboardTemplateHandler(dashboardTemplates),
    saveDashboardTemplate: new SaveDashboardTemplateHandler(ids, dashboardTemplates, audits, clock),
    deleteDashboardTemplate: new DeleteDashboardTemplateHandler(dashboardTemplates, audits),
    applyDashboardTemplate: new ApplyDashboardTemplateHandler(ids, dashboardTemplates, saveDashboard),
    getSavedChart: new GetSavedChartHandler(savedCharts, visibleProjects),
    saveSavedChart: new SaveSavedChartHandler(ids, savedCharts, visibleProjects, audits, clock),
    deleteSavedChart: new DeleteSavedChartHandler(savedCharts, visibleProjects, audits),
    getIndicatorValueHistory: new GetIndicatorValueHistoryHandler(indicatorUpdates, audits, users),
    createDashboardShare: new CreateDashboardShareHandler(ids, dashboards, dashboardLinks, audits, clock),
    listDashboardShares: new ListDashboardSharesHandler(dashboards, dashboardLinks, clock),
    revokeDashboardShare: new RevokeDashboardShareHandler(dashboards, dashboardLinks, audits, clock),
    publicDashboard: new PublicDashboardHandler(dashboards, getProjectDataSheet, datasetExtras, new ShareMapReader(new ListPlacesHandler(places), placeResults as never, workplan.handlers.listWorkPlan as never, projects)),
    publicDashboardMapResults: new PublicDashboardMapResultsHandler(dashboards, new ShareMapReader(new ListPlacesHandler(places), placeResults as never, workplan.handlers.listWorkPlan as never, projects)),
    reviewCollectionRecord: new ReviewCollectionRecordHandler(collectionRecords, audits, clock, collectionForms, memberParameters),
    setFormAccess: new SetFormAccessHandler(collectionForms, audits, clock),
    setFormLocks: new SetFormLocksHandler(collectionForms, audits, clock),
    findFormDuplicates: new FindFormDuplicatesHandler(collectionForms, collectionRecords, memberParameters),
    setFormAutomations: new SetFormAutomationsHandler(collectionForms, audits, clock),
    runFormAutomations: formAutomationRunner,
    getFormRecordHistory: new GetFormRecordHistoryHandler(collectionForms, collectionRecords, audits, users, memberParameters),
    mergeFormRecords: new MergeFormRecordsHandler(collectionForms, collectionRecords, audits, clock, memberParameters),
    listMemberParameters: new ListMemberParametersHandler(memberParameters),
    setMemberParameter: new SetMemberParameterHandler(memberParameters, projectMembers, audits),
    removeMemberParameter: new RemoveMemberParameterHandler(memberParameters, audits),
    checkFormRepeats: new CheckFormRepeatsHandler(collectionForms, collectionRecords),
    proposeFormFromXlsForm: new ProposeFormFromXlsFormHandler(new ExcelSheetsReader()),
    createCollectionLink: new CreateCollectionLinkHandler(ids, collectionForms, collectionLinks, audits, clock),
    listCollectionLinks: new ListCollectionLinksHandler(collectionLinks, clock),
    revokeCollectionLink: new RevokeCollectionLinkHandler(collectionLinks, audits, clock),
    publicCollectionForm: new PublicCollectionFormHandler(collectionForms),
    publicSubmitCollectionRecord: new PublicSubmitCollectionRecordHandler(ids, collectionForms, collectionRecords, audits, clock, collectionFiles, lookupResolver),
    previewCollectionTotals: previewCollectionTotals,
    applyCollectionTotals: new ApplyCollectionTotalsHandler(previewCollectionTotals, indicatorUpdates, bulkUpsertIndicatorUpdates),
    getCollectionSheetTemplate: new GetCollectionSheetTemplateHandler(collectionForms),
    importCollectionRecords: importCollectionRecords,
    listFormViews: new ListFormViewsHandler(formViews),
    saveFormView: new SaveFormViewHandler(ids, collectionForms, formViews, audits, clock),
    deleteFormView: new DeleteFormViewHandler(formViews),
    importFromApi: new ImportFromApiHandler(collectionForms, new SafeJsonFetch(connectorHttp), importCollectionRecords),
    listPlaces: new ListPlacesHandler(places),
    listPlaceFlows: new ListPlaceFlowsHandler(placeFlows, places),
    addPlaceFlow: new AddPlaceFlowHandler(ids, placeFlows, places, audits, clock),
    removePlaceFlow: new RemovePlaceFlowHandler(placeFlows, audits),
    createPlace: new CreatePlaceHandler(ids, places, audits),
    updatePlace: new UpdatePlaceHandler(places, audits),
    archivePlace: new ArchivePlaceHandler(places, audits),
    setPlaceGeometry: new SetPlaceGeometryHandler(places, storage, audits),
    clearPlaceGeometry: new ClearPlaceGeometryHandler(places, storage, audits),
    getPlaceGeometry: new GetPlaceGeometryHandler(places, storage),
    importPlaces: new ImportPlacesHandler(ids, places, audits),
    seedPlacesFromBoundaries: new SeedPlacesFromBoundariesHandler(ids, places, audits),
    resolvePlaces: new ResolvePlacesHandler(places),
    listUnconfirmedLocations: new ListUnconfirmedLocationsHandler(places, placeUsage),
    getProjectPlaceResults: placeResults,
    exportPlaces: new ExportPlacesHandler(listPlacesForExport, audits),
    exportPlaceResults: new ExportPlaceResultsHandler(placeResults, listPlacesForExport, audits),
    getProjectMapPoints: new GetProjectMapPointsHandler(plannedActivities, places),
    getOfflineBasemap: new GetOfflineBasemapHandler(offlineBasemap),
    getMapContext: new GetMapContextHandler(new PrismaMapContextRepository(prisma)),
    updateMapContext: new UpdateMapContextHandler(new PrismaMapContextRepository(prisma), audits),
    getFacilityTypes: new GetFacilityTypesHandler(new PrismaFacilityTypeRepository(prisma)),
    saveFacilityTypes: new SaveFacilityTypesHandler(new PrismaFacilityTypeRepository(prisma), audits),
    getFacilityRegistry: new GetFacilityRegistryHandler(places, new PrismaFacilityFieldRepository(prisma), new PrismaFacilityTypeRepository(prisma)),
    saveFacilityFields: new SaveFacilityFieldsHandler(new PrismaFacilityFieldRepository(prisma), new PrismaFacilityTypeRepository(prisma), audits),
    setFacilityDetails: facilityDetails,
    importFacilitySheet: new ImportFacilitySheetHandler(places, new PrismaFacilityFieldRepository(prisma), facilityDetails),
    analysePopulation: new AnalysePopulationHandler(populationGrids),
    createApiKey: new CreateApiKeyHandler(ids, apiKeys, audits, clock, nodeRandomBytes),
    listApiKeys: new ListApiKeysHandler(apiKeys, clock),
    revokeApiKey: new RevokeApiKeyHandler(apiKeys, audits, clock),
    createWebhook: new CreateWebhookEndpointHandler(ids, webhooks, audits, clock, nodeRandomBytes),
    listWebhooks: new ListWebhookEndpointsHandler(webhooks),
    updateWebhook: new UpdateWebhookEndpointHandler(webhooks, audits),
    deleteWebhook: new DeleteWebhookEndpointHandler(webhooks, audits),
    listWebhookDeliveries: new ListWebhookDeliveriesHandler(webhooks),
    listApiProjects: new ListApiProjectsHandler(projects),
    uploadMapLayer: new UploadMapLayerHandler(storage, mapLayers, audits),
    uploadBoundaryLayer: new UploadBoundaryLayerHandler(storage, boundaryLayers, audits),
    listBoundaryLayers: new ListBoundaryLayersHandler(boundaryLayers),
    readBoundaryLayer: new ReadBoundaryLayerHandler(storage, boundaryLayers),
    removeBoundaryLayer: new RemoveBoundaryLayerHandler(storage, boundaryLayers, audits),
    getMapLayer: new GetMapLayerHandler(mapLayers),
    readMapLayer: new ReadMapLayerHandler(storage, mapLayers),
    removeMapLayer: new RemoveMapLayerHandler(storage, mapLayers, audits),
    createIndicatorUpdate: new CreateIndicatorUpdateHandler(ids, indicatorUpdates, audits, indicators, periods, evidenceLinker, taskReconciler),
    bulkUpsertIndicatorUpdates,
    // Goes through the atomic createIndicatorUpdate by reference, so its write and audit row still commit together.
    quickEnterIndicatorValue: new QuickEnterIndicatorValueHandler(indicators, periods, indicatorUpdates, { handle: (ctx, input) => handlers.createIndicatorUpdate.handle(ctx, input) }, autoReview, audits),
    getProjectDataSheet,
    getProjectInfographicData,
    createInfographic,
    updateInfographic,
    listProjectInfographics,
    getInfographic,
    deleteInfographic,
    exportInfographic,
    listInfographicExports,
    getInfographicExportFile,
    previewInfographic: new PreviewInfographicHandler(infographicRepository, infographicRender, infographicRenderer),
    getInfographicSuggestions: new GetInfographicSuggestionsHandler(getProjectInfographicData, getProjectDataSheet),
    getInfographicAiText: new GetInfographicAiTextHandler(getProjectInfographicData, getProjectDataSheet, (tenantId) => resolveInfographicLlm(tenantId)),
    listInfographicTemplates: new ListInfographicTemplatesHandler(infographicUserTemplates),
    saveInfographicTemplate: new SaveInfographicTemplateHandler(infographicRepository, infographicUserTemplates, ids, audits, clock),
    deleteInfographicTemplate: new DeleteInfographicTemplateHandler(infographicUserTemplates, audits),
    uploadInfographicAsset: new UploadInfographicAssetHandler(infographicAssets, new SharpImageNormalizer(), storage, ids, audits, clock, mediaStore),
    listInfographicAssets: new ListInfographicAssetsHandler(infographicAssets),
    getInfographicAssetFile: new GetInfographicAssetFileHandler(infographicAssets, mediaReader),
    removeInfographicAsset: new RemoveInfographicAssetHandler(infographicAssets, audits, clock),
    getInfographicBrandKit: new GetBrandKitHandler(infographicBrandKits),
    saveInfographicBrandKit: new SaveBrandKitHandler(infographicBrandKits, infographicAssets, ids, audits),
    reviewInfographic: new InfographicReviewHandler(infographicRepository, infographicNotifier, audits, clock),
    createInfographicShareLink: new CreateInfographicShareLinkHandler(infographicRepository, infographicShares, ids, audits, clock),
    listInfographicShareLinks: new ListInfographicShareLinksHandler(infographicShares),
    revokeInfographicShareLink: new RevokeInfographicShareLinkHandler(infographicShares, audits, clock),
    generateInfographicVariants: new GenerateInfographicVariantsHandler(infographicRepository, createInfographic, getProjectInfographicData),
    importDataSheet: new ImportDataSheetHandler(getProjectDataSheet, bulkUpsertIndicatorUpdates),
    listPeriodIndicators,
    getIndicatorEntryFile: new GetIndicatorEntryFileHandler(listPeriodIndicators),
    parseIndicatorWorkbook: new ParseIndicatorWorkbookHandler(periods, indicators),
    parseIndicatorSheet: new ParseIndicatorSheetHandler(periods, indicators, sheetReader),
    verifyIndicatorUpdate: new VerifyIndicatorUpdateHandler(indicatorUpdates, audits, verificationEvidencePolicy),
    requestIndicatorUpdateCorrection: new RequestIndicatorUpdateCorrectionHandler(indicatorUpdates, audits),
    rejectIndicatorUpdate: new RejectIndicatorUpdateHandler(indicatorUpdates, audits),
    listIndicatorUpdates: new ListIndicatorUpdatesHandler(indicators, indicatorUpdates, periods),
    listLogframe: new ListLogframeHandler(logframe, indicators, activities),
    listIndicators: new ListIndicatorsHandler(indicators),
    uploadEvidence: new UploadEvidenceHandler(ids, evidence, evidenceStorage, events, audits, usageCounters, entitlements, evidenceLinker),
    importEvidence: new ImportEvidenceHandler(ids, evidence, activities, indicators, audits, evidenceLinker),
    suggestEvidenceTags: new SuggestEvidenceTagsHandler(evidence, evidenceTagger),
    acceptEvidenceTags: new AcceptEvidenceTagsHandler(evidence, audits),
    setEvidencePeriod: new SetEvidencePeriodHandler(evidence, periods, audits),
    persistEvidenceTags: new PersistEvidenceTagsHandler(evidence, audits, idempotency),
    verifyEvidence: new VerifyEvidenceHandler(evidence, audits),
    bulkVerifyEvidence: new BulkVerifyEvidenceHandler(new VerifyEvidenceHandler(evidence, audits)),
    searchEvidence: new SearchEvidenceHandler(evidence),
    getEvidence: new GetEvidenceHandler(evidence),
    createActivityUpdate: new CreateActivityUpdateHandler(ids, activities, audits, activityLinks, planLinks, taskReconciler, placeTree.recordPlaces),
    getPortfolioIndicators: new GetPortfolioIndicatorsHandler(projects, projectMembers, new PrismaPortfolioValueReader(prisma)),
    setWorkPlanningVisibility: new SetWorkPlanningVisibilityHandler(projects, audits),
    listProjectPeople: new ListProjectPeopleHandler(projectMembers, users),
    createTask: new CreateTaskHandler(ids, projectTasks, new PrismaTaskSubjectResolver(prisma), projectRoster, personNotifier, audits, clock),
    completeTask: new CompleteTaskHandler(projectTasks, audits, clock),
    cancelTask: new CancelTaskHandler(projectTasks, audits, clock),
    listAssignments: new ListAssignmentsHandler(assignmentQueue, taskReconciler, clock),
    listTeamWork: new ListTeamWorkHandler(assignmentQueue, taskReconciler, clock),
    setIndicatorOwner: new SetIndicatorOwnerHandler(indicators, projectRoster, audits),
    setPeriodOwner: new SetPeriodOwnerHandler(periods, projectRoster, audits),
    assignChecklistItem: new AssignChecklistItemHandler(checklist, projectRoster, personNotifier, audits),
    getDeliveryHealth: new GetDeliveryHealthHandler(projects, projectHealth, clock),
    getEntryDueDays: new GetEntryDueDaysHandler(entryDueDays),
    setEntryDueDays: new SetEntryDueDaysHandler(entryDueDays, audits),
    getPortfolioHealth: new GetPortfolioHealthHandler(new VisibleProjects(projects, projectMembers), projectHealth, clock),
    getDonorIndicatorMapping: getDonorIndicatorMappingHandler,
    reviewEvidence: new ReviewEvidenceHandler(evidence, audits, new PrismaEvidenceUseGuard(prisma)),
    recordAdaptation: new RecordAdaptationHandler(ids, adaptationRepo, audits, { planned: plannedActivities, indicators, periods }),
    updateAdaptation: new UpdateAdaptationHandler(adaptationRepo, audits, { planned: plannedActivities, indicators, periods }),
    listAdaptations: new ListAdaptationsHandler(adaptationRepo),
    getManagementReport: new GetManagementReportHandler(projects, projectHealth, getProjectDataSheet, projectRisks, periods, evidence, activities, clock, calculateReadinessHandler),
    setDonorIndicatorMapping: new SetDonorIndicatorMappingHandler(templates, indicators, donorIndicatorMappings, ids, audits),
    getPortfolioOverview: portfolioOverview,
    getPortfolioInfographicData,
    getRiskTrend: new GetRiskTrendHandler(riskTrendStore, projects),
    getActivityFileNeeds: new GetActivityFileNeedsHandler(activities, plannedActivities, evidence),
    createRisk: new CreateRiskHandler(ids, projectRisks, projectRoster, plannedActivities, personNotifier, audits, clock, logframe),
    updateRisk: new UpdateRiskHandler(projectRisks, projectRoster, personNotifier, audits, clock),
    closeRisk: new CloseRiskHandler(projectRisks, audits, clock),
    listRisks: new ListRisksHandler(projectRisks),
    planStorySuggestion: new GetPlanStorySuggestionHandler(periods, planDelivery),
    importActivities: new ImportActivitiesHandler(ids, activities, logframe, indicators, periods, audits),
    polishActivity: new PolishActivityHandler(activities, activityPolisher),
    reviewActivity: new ReviewActivityHandler(activities, audits, activityApprovalGuard, taskReconciler),
    resubmitActivity: new ResubmitActivityHandler(activities, audits),
    withdrawActivity: new WithdrawActivityHandler(activities, audits, activityApprovalGuard),
    restoreActivity: new RestoreActivityHandler(activities, audits),
    bulkReviewActivities: new BulkReviewActivitiesHandler(new ReviewActivityHandler(activities, audits)),
    listActivities: new ListActivitiesHandler(activities),
    getActivity: new GetActivityHandler(activities),
    updateActivity: new UpdateActivityHandler(activities, evidence, audits, activityLinks, planLinks),
    attachEvidence: new AttachEvidenceHandler(evidenceLinker),
    getPeriodOptions: new GetPeriodOptionsHandler(projects, periods, activities),
    getEvidenceSupport: new GetEvidenceSupportHandler(evidence, activities, indicators, indicatorUpdates, reportClaims, sections),
    suggestEvidenceLinks: new SuggestEvidenceLinksHandler(evidence, activities, indicators, indicatorUpdates),
    detachEvidence: new DetachEvidenceHandler(evidenceLinker),
    createReportingPeriod: createReportingPeriodHandler,
    planClosingReport: closingPlanHandler,
    startClosingReport: new StartClosingReportHandler(closingPlanHandler, createReportingPeriodHandler, reportingProfiles, detectMissingEvidenceHandler),
    ensureAutoPeriod: ensureAutoPeriodHandler,
    updateReportingPeriodStory: new UpdateReportingPeriodStoryHandler(periods, audits),
    updateReportingPeriodScope: new UpdateReportingPeriodScopeHandler(periods, drafts, sections, reportRevisions, activities, audits),
    cancelReportingPeriod: new CancelReportingPeriodHandler(periods, drafts, audits),
    markSummaryCurrent: new MarkSummaryCurrentHandler(sections, drafts, audits),
    confirmClaimMatchesIndicator: new ConfirmClaimMatchesIndicatorHandler(reportClaims, sections, drafts, indicatorAnalytics, new ResolveReportClaimHandler(reportClaims, audits, sections, assuranceService)),
    setStandingStatement: new SetStandingStatementHandler(ids, reportingProfiles, audits),
    setTemplateDefaultForType: new SetTemplateDefaultForTypeHandler(ids, reportingProfiles, templates, audits),
    setRequireSecondApprover: new SetRequireSecondApproverHandler(ids, reportingProfiles, audits),
    setRequireEvidenceForVerification: new SetRequireEvidenceForVerificationHandler(ids, reportingProfiles, audits),
    setSimpleReview: new SetSimpleReviewHandler(ids, reportingProfiles, audits),
    setFrameworkVocabulary: new SetFrameworkVocabularyHandler(ids, reportingProfiles, audits),
    getComplianceNotes: new GetComplianceNotesHandler(periodContextBuilder, periods, reportingProfiles),
    saveSectionNote: new SaveSectionNoteHandler(periodContextBuilder, periods, audits),
    restoreReportingPeriod: new RestoreReportingPeriodHandler(periods, drafts, audits),
    convertPeriodToFinal: new ConvertPeriodToFinalHandler(periods, drafts, audits),
    changePeriodTemplate: new ChangePeriodTemplateHandler(periods, drafts, templates, audits),
    getDefaultTemplates: new GetDefaultTemplatesHandler(defaultTemplateResolver),
    createAllPeriods: new CreateAllPeriodsHandler(projects, reportingProfiles, periods, createReportingPeriodHandler),
    getPeriodFinance: new GetPeriodFinanceHandler(periods, financeInputs, projects, periodFinancials),
    savePeriodFinance: new SavePeriodFinanceHandler(ids, periods, financeInputs, projects, periodFinancials, drafts, audits),
    previewPeriodFinanceImport: new PreviewPeriodFinanceImportHandler(periods, financeInputs, projects),
    verifyPeriodFinance: new VerifyPeriodFinanceHandler(periods, financeInputs, projects, periodFinancials, audits),
    importPeriodIndicatorValues: new ImportPeriodIndicatorValuesHandler(ids, indicators, indicatorUpdates, audits),
    proposeFieldReportExtraction: new ProposeFieldReportExtractionHandler(periodContextBuilder),
    applyFieldReportExtraction: new ApplyFieldReportExtractionHandler(ids, indicators, indicatorUpdates, activities, periods, audits),
    listReportingPeriods: new ListReportingPeriodsHandler(periods, calculateReadinessHandler, drafts),
    generateReportDraft: new GenerateReportDraftHandler(
      ids, periods, drafts, sections, projects, organizations, templates, indicatorUpdates, activities,
      reportPlanner, requirementResolver, indicatorAnalytics, evidencePackageBuilder, generationRuns, reportPlans,
      revisionService, assuranceService,
      getReportDraftGenerator, audits, entitlements, usageCounters, llmUsage, reportArtifacts, runInBackground, purchasedCreditPacks, financeInputs,
    ),
    getReportDraft: new GetReportDraftHandler(drafts, sections, reportClaims, reportRevisions, reportPlans, reportArtifacts, {
      evidenceDirectory: new PrismaEvidenceDirectory(prisma),
      inputsChangeReader: new PrismaReportInputsChangeReader(prisma),
      regenerationTracker: sectionRegenerationTracker,
      commentCounter: comments,
      reopenReader: {
        latestFor: async ({ draftId, projectId, tenantId }) => {
          const rows = await audits.listByTenant(tenantId, { projectId, eventType: "report.draft.reopened", limit: 100 });
          const row = rows.ok ? rows.value.filter((r) => r.entityId === draftId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0] : undefined;
          if (!row) return null;
          const read = (json: string | undefined): Record<string, unknown> => { try { return JSON.parse(json ?? "{}") as Record<string, unknown>; } catch { return {}; } };
          return { at: row.createdAt.toISOString(), byId: row.actorId, reason: String(read(row.newValue).reason ?? ""), previousStatus: String(read(row.oldValue).status ?? "") };
        },
      },
    }),
    getSmartReview: new GetSmartReviewHandler(drafts, approveReportHandler, reportClaims, sections),
    cancelReportGeneration: new CancelReportGenerationHandler(drafts, sections, audits),
    activateReportDraft: new ActivateReportDraftHandler(drafts, audits),
    getReportAssurance: new GetReportAssuranceHandler(drafts, sections, reportClaims, reportRevisions, resolvedRequirements),
    updateReportSection: updateReportSectionHandler,
    createReportSection: new CreateReportSectionHandler(ids, drafts, sections, audits),
    deleteReportSection: new DeleteReportSectionHandler(drafts, sections, reportClaims, reportRevisions, audits),
    reorderReportSections: new ReorderReportSectionsHandler(drafts, sections, audits),
    updateReportSectionChart: new UpdateReportSectionChartHandler(sections, audits),
    refreshSectionCharts: new RefreshSectionChartsHandler(sections, sectionChartService, audits),
    sectionDataCharts,
    sectionInfographics,
    reopenReport: new ReopenReportHandler(drafts, periods, audits),
    rewriteReportSection: new RewriteReportSectionHandler(
      ids, drafts, sections, periods, indicatorUpdates, activities, indicatorAnalytics, evidencePackageBuilder,
      getReportDraftGenerator, revisionService, assuranceService, generationRuns, audits, reportArtifacts,
    ),
    approveReportSection: new ApproveReportSectionHandler(sections, reportClaims, reportRevisions, audits),
    submitReportForReview: new SubmitReportForReviewHandler(drafts, audits, reportNotifier, periods),
    approveReport: approveReportHandler,
    rejectReport: new RejectReportHandler(drafts, audits, reportNotifier, periods),
    resolveReportClaim: new ResolveReportClaimHandler(reportClaims, audits, sections, assuranceService),
    resolveSectionFlags: new ResolveSectionFlagsHandler(sections, reportClaims, new ResolveReportClaimHandler(reportClaims, audits, sections, assuranceService), new ApproveReportSectionHandler(sections, reportClaims, reportRevisions, audits), audits),
    bulkResolveReportClaims: new BulkResolveReportClaimHandler(new ResolveReportClaimHandler(reportClaims, audits, sections, assuranceService)),
    reassessReportRevision: new ReassessReportRevisionHandler(sections, reportRevisions, assuranceService, audits),
    regenerateReportSection: new RegenerateReportSectionHandler(
      ids, drafts, sections, reportPlans, generationRuns,
      new ReportGenerationContextBuilder(periods, projects, organizations, new PeriodTemplateResolver(templates, periods), indicatorUpdates, activities, indicatorAnalytics, evidencePackageBuilder, getReportDraftGenerator, financeInputs, evidence, planDelivery, reportingProfiles),
      new SectionGenerationService(ids, llmUsage, revisionService, assuranceService, audits, reportArtifacts),
      sectionRegenerationTracker, new AiCreditGate(entitlements, llmUsage, audits, purchasedCreditPacks), audits, runInBackground,
    ),
    reopenReportClaim: new ReopenReportClaimHandler(reportClaims, sections, assuranceService, audits),
    getClaimSuggestion: claimSuggestionHandler,
    applyClaimSuggestion: new ApplyClaimSuggestionHandler(reportClaims, sections, claimSuggestionHandler, updateReportSectionHandler),
    listSectionRevisions: new ListSectionRevisionsHandler(sections, reportRevisions),
    resolveEffectiveRequirements: new ResolveEffectiveRequirementsHandler(requirementResolver, audits),
    upsertRequirementPack: new UpsertRequirementPackHandler(ids, requirementPacks, audits),
    activateRequirementPack: new ActivateRequirementPackHandler(requirementPacks, audits),
    listRequirementPacks: new ListRequirementPacksHandler(requirementPacks),
    upsertAwardOverride: new UpsertAwardOverrideHandler(ids, awardOverrides, audits),
    createSubmissionSnapshot: new CreateSubmissionSnapshotHandler(ids, drafts, sections, reportClaims, reportRevisions, resolvedRequirements, submissionSnapshots, periods, generationRuns, approveReportHandler, audits, events, requirementResolver),
    detectMissingEvidence: detectMissingEvidenceHandler,
    resolveChecklistItem: new ResolveChecklistItemHandler(checklist, audits),
    bulkResolveChecklist: new BulkResolveChecklistHandler(checklist, audits),
    listChecklist: new ListChecklistHandler(checklist, checklistReconciler),
    calculateReadiness: calculateReadinessHandler,
    recomputeReadiness: new RecomputeReadinessHandler(calculateReadinessHandler),
    generateChecklist: new GenerateChecklistHandler(detectMissingEvidenceHandler),
    createExport: createExportHandler,
    runExport: new RunExportHandler(createExportHandler),
    getExportPreflight: new GetExportPreflightHandler(periods, drafts, sections, indicatorUpdates, checklist, evidence, approveReportHandler, activities, sectionDataCharts, getDonorIndicatorMappingHandler),
    runReminders: new RunRemindersHandler(assignmentQueue, new PrismaReminderLedger(prisma), notificationPreferences, new PrismaReminderAudience(prisma), personNotifier, audits, clock, riskRefresh, runAutomations, new PrismaTrialStatus(entitlementGrants, entitlements, prisma)),
    getNotificationPreferences: new GetNotificationPreferencesHandler(notificationPreferences),
    updateNotificationPreferences: new UpdateNotificationPreferencesHandler(notificationPreferences, audits),
    addComment: new AddCommentHandler(ids, comments, audits, personNotifier, new PrismaCommentTargets(prisma)),
    resolveComment: new ResolveCommentHandler(comments, audits),
    reopenComment: new ReopenCommentHandler(comments, audits),
    listComments: new ListCommentsHandler(comments, users),
    listNotifications: new ListNotificationsHandler(notifications),
    markNotificationRead: new MarkNotificationReadHandler(notifications, audits),
    listAuditLog: new ListAuditLogHandler(audits, users),
    recordLegalConsent: new RecordLegalConsentHandler(audits),
    getLegalConsent: new GetLegalConsentHandler(audits),
    createCheckout: new CreateCheckoutHandler(billingProvider, organizations, billingSubscriptions, ids, audits),
    createTopupCheckout: new CreateTopupCheckoutHandler(billingProvider, organizations, entitlements, audits, purchasedCreditPacks),
    submitContactSalesInquiry: new SubmitContactSalesInquiryHandler(
      emailSender
        ? new EmailContactSalesNotifier(emailSender, process.env.SALES_INBOX_EMAIL ?? "support@donordesk.online")
        : new ConsoleContactSalesNotifier(logger),
      audits,
    ),
    submitNonprofitVerification: new SubmitNonprofitVerificationHandler(ids, nonprofitVerifications, audits),
    listPendingNonprofitVerifications: new ListPendingNonprofitVerificationsHandler(nonprofitVerifications),
    listCreditPacks: new ListCreditPacksHandler(purchasedCreditPacks),
    compCreditPack: new CompCreditPackHandler(purchasedCreditPacks, audits, clock),
    refundCreditPack: new RefundCreditPackHandler(purchasedCreditPacks, audits),
    approveNonprofitVerification: new ApproveNonprofitVerificationHandler(nonprofitVerifications, organizations, audits),
    rejectNonprofitVerification: new RejectNonprofitVerificationHandler(nonprofitVerifications, organizations, audits),
    createCustomerPortal: new CreateCustomerPortalHandler(billingProvider, billingSubscriptions, audits),
    getBillingSummary: new GetBillingSummaryHandler(entitlements),
    listAiSectionRuns: new ListAiSectionRunsHandler(llmUsage),
    processBillingWebhook: new ProcessBillingWebhookHandler(billingProvider, billingSubscriptions, billingInbox, billingSubscriptionSynchronizer, purchasedCreditPacks, audits),
    expireLocalTrials: new ExpireLocalTrialsHandler(entitlementGrants, audits, clock),
    reconcileBillingSubscriptions: new ReconcileBillingSubscriptionsHandler(billingProvider, billingSubscriptions, billingSubscriptionSynchronizer, clock, audits),
    runNonprofitStepUp: new RunNonprofitStepUpHandler(billingProvider, billingSubscriptions, billingSubscriptionSynchronizer, new PrismaReminderLedger(prisma), new PrismaTrialStatus(entitlementGrants, entitlements, prisma), personNotifier, audits, clock, new Set((process.env.NONPROFIT_STEPUP_EXEMPT_TENANTS ?? "").split(",").map((t) => t.trim()).filter(Boolean))),
    reconcileManagedStorageUsage: new ReconcileManagedStorageUsageHandler(usageCounters, evidence, clock, audits),
    releaseStaleUsageReservations: new ReleaseStaleUsageReservationsHandler(usageCounters, llmUsage, clock, audits),
    retryBillingInbox: new RetryBillingInboxHandler(billingProvider, billingSubscriptions, billingInbox, billingSubscriptionSynchronizer, clock, audits),
    runGrandfatherCreditCutover: new RunGrandfatherCreditCutoverHandler(billingSubscriptions, entitlementGrants, usageCounters, audits, clock, planCatalog),
    runGrandfatherByoLlm: new RunGrandfatherByoLlmHandler(platformLlmConfigs, entitlementGrants, entitlements, audits, clock, planCatalog),
  };

  // Every change to the results framework leaves a version behind (H-1). The project is found before the call, because
  // a delete removes the record it would be found by; versioning never fails the change itself.
  const versionError = (error: unknown) => logger.error("logframe.version_failed", { error: error instanceof Error ? error.message : String((error as { message?: string })?.message ?? error) });
  const tenantOf = (args: unknown[]) => (args[0] as { tenant: { tenantId: TenantId } }).tenant.tenantId;
  const projectInArg = (field: string) => (args: unknown[]) => (args[1] as Record<string, string | undefined>)[field];
  const projectOfItem = async (args: unknown[]) => {
    const found = await logframe.findById(args[1] as string, tenantOf(args));
    return found.ok ? found.value?.projectId : undefined;
  };
  const projectOfIndicator = (pick: (args: unknown[]) => string) => async (args: unknown[]) => {
    const found = await indicators.findById(pick(args), tenantOf(args));
    return found.ok ? found.value?.projectId : undefined;
  };
  const versioned = <H extends { handle: (...a: never[]) => Promise<Result<unknown, DomainError>> }>(handler: H, projectOf: (args: unknown[]) => Promise<string | undefined> | string | undefined): H =>
    withLogframeVersioning(handler, logframeVersioner, { projectOf, onError: versionError });
  versioned(handlers.createLogframeItem, projectInArg("projectId"));
  versioned(handlers.updateLogframeItem, projectOfItem);
  versioned(handlers.moveLogframeItem, projectOfItem);
  versioned(handlers.importLogframe, projectInArg("projectId"));
  versioned(handlers.copyProjectSetup, projectInArg("targetProjectId"));
  versioned(handlers.importIndicators, projectInArg("projectId"));
  versioned(handlers.createIndicator, projectInArg("projectId"));
  versioned(handlers.updateIndicatorSemantics, projectOfIndicator((a) => (a[1] as { indicatorId: string }).indicatorId));
  withLogframeVersioning(handlers.updateIndicator, logframeVersioner, { projectOf: projectOfIndicator((a) => (a[1] as { indicatorId: string }).indicatorId), reasonOf: (a) => (a[1] as { reason?: string }).reason?.trim() || undefined, onError: versionError });
  versioned(handlers.moveIndicator, projectOfIndicator((a) => (a[1] as { indicatorId: string }).indicatorId));
  versioned(handlers.archiveIndicator, projectOfIndicator((a) => a[1] as string));
  versioned(handlers.restoreIndicator, projectOfIndicator((a) => a[1] as string));

  // Sign-off, role and indicator-review use cases: the change and its audit row commit together or not at all.
  // Only short, database-only use cases belong here (see UnitOfWork): nothing that calls a model or a payment provider,
  // and nothing whose repository catches a database error and carries on.
  for (const name of ATOMIC_HANDLERS) unitOfWork.atomic(handlers[name]);


  return {
    prisma,
    settleBackgroundWork: async () => {
      while (backgroundTasks.size > 0) await Promise.allSettled([...backgroundTasks]);
    },
    auth, storage, evidenceStorage, googleDriveOAuth, googleDriveCredentials, driveFileReader, parser, logger, ids, clock, events, jobRetry, failedJobs, notify, jobQueue,
    evidenceTagger, activityPolisher, templateExtraction, structuredParser, templateFiles, checklistDetector, exportBuilder,
    organizations, users, invitations, passwordResetTokens, passwordResetRateLimiter, scimCredentials, webhookRunner, webhookDispatcher, apiKeyAuth,
    resolveInfographicShare: new ResolveInfographicShareHandler(infographicShares, infographicRepository, storage, clock),
    resolveCollectionLink: new ResolveCollectionLinkHandler(collectionLinks, clock),
    resolveFeedbackLink: meal.resolveFeedbackLink,
    resolveEntryLink: records.resolveEntryLink,
    publicFeedbackStatus: meal.publicFeedbackStatus,
    resolveDashboardShare: new ResolveDashboardShareHandler(dashboardLinks, clock),
    resolveCanvasShare: new ResolveCanvasShareHandler(canvasLinks, clock),
    projects, demoProjects, projectSetup, reportingProfiles, readiness, projectWorkspace, templates, logframe, indicators, indicatorUpdates, evidence, idempotency, requestIdempotency, activities,
    periods, drafts, sections, reportPlans, reportClaims, generationRuns, reportRevisions, reportArtifacts, agentMemory, submissionSnapshots, requirementPacks, awardOverrides, resolvedRequirements, donorTemplateMappings, checklist, exports, comments, notifications, audits, projectMembers,
    billingSubscriptions, entitlementGrants, usageCounters, billingInbox, trialIdentities, purchasedCreditPacks, llmUsage, planCatalog, billingProvider,
    handlers,
  };
}

function withTenantSession(databaseUrl: string, tenantId: string): string {
  if (!/^[A-Za-z0-9_-]{3,128}$/.test(tenantId)) throw new Error("Invalid tenant identifier");
  const url = new URL(databaseUrl);
  url.searchParams.set("options", `-c app.current_tenant=${tenantId}`);
  return url.toString();
}
