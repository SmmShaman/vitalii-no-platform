/**
 * Remotion Root -- registers all available compositions.
 *
 * Templates:
 *  - NewsVideoVertical   (1080x1920, 9:16)  -- static image + voiceover
 *  - NewsVideoHorizontal (1920x1080, 16:9)  -- static image + voiceover
 *  - DirectedVertical    (1080x1920, 9:16)  -- multi-scene, Claude-directed
 *  - DirectedHorizontal  (1920x1080, 16:9)  -- multi-scene, Claude-directed
 */
import React from "react";
import { Composition, Still } from "remotion";
import { loadFont } from "@remotion/google-fonts/Comfortaa";
import { NewsVideo } from "./compositions/NewsVideo";
import { DirectedNewsVideo } from "./compositions/DirectedNewsVideo";
import { DailyNewsShow } from "./compositions/DailyNewsShow";
import { ThumbnailHorizontal } from "./compositions/ThumbnailHorizontal";
import { ChartSheet, CHART_STAGE, type ChartSheetProps } from "./compositions/ChartSheet";
import { FeatureLLMFallback } from "./compositions/feature-demos/FeatureLLMFallback";
import { FeatureAgentSubmit } from "./compositions/feature-demos/FeatureAgentSubmit";
import { FeatureRoundRobinScraper } from "./compositions/feature-demos/FeatureRoundRobinScraper";
import { FeatureParticleBackground } from "./compositions/feature-demos/FeatureParticleBackground";
import { FeatureJobAnalyzer } from "./compositions/feature-demos/FeatureJobAnalyzer";
import { FeatureCoverLetter } from "./compositions/feature-demos/FeatureCoverLetter";
import { FeatureCvParser } from "./compositions/feature-demos/FeatureCvParser";
import { FeatureMetaClaw } from "./compositions/feature-demos/FeatureMetaClaw";
import { FeatureJobAura } from "./compositions/feature-demos/FeatureJobAura";
import { FeatureAutoApply } from "./compositions/feature-demos/FeatureAutoApply";
import { FeatureFinn2fa } from "./compositions/feature-demos/FeatureFinn2fa";
import { FeatureAutoRegister } from "./compositions/feature-demos/FeatureAutoRegister";
import { FeaturePreModeration } from "./compositions/feature-demos/FeaturePreModeration";
import { FeatureContentRewrite } from "./compositions/feature-demos/FeatureContentRewrite";
import { FeatureImagePrompt } from "./compositions/feature-demos/FeatureImagePrompt";
import { FeatureSocialTeasers } from "./compositions/feature-demos/FeatureSocialTeasers";
import { FeatureCommentReplies } from "./compositions/feature-demos/FeatureCommentReplies";
import { FeatureDupeDetection } from "./compositions/feature-demos/FeatureDupeDetection";
import { FeatureMultiLlm } from "./compositions/feature-demos/FeatureMultiLlm";
import { FeatureVideoFactory } from "./compositions/feature-demos/FeatureVideoFactory";
import { FeatureVideoFactoryV3 } from "./compositions/feature-demos/FeatureVideoFactoryV3";
import { FeatureSkyvernRecovery } from "./compositions/feature-demos/FeatureSkyvernRecovery";
import { FeatureFormMemory } from "./compositions/feature-demos/FeatureFormMemory";
import { FeatureNavigationGoals } from "./compositions/feature-demos/FeatureNavigationGoals";
import { FeatureSkyvernSliderPatch } from "./compositions/feature-demos/FeatureSkyvernSliderPatch";
import { FeatureFinnkodeRegex } from "./compositions/feature-demos/FeatureFinnkodeRegex";
import { FeatureNavPublicApi } from "./compositions/feature-demos/FeatureNavPublicApi";
import { FeatureLinkedinGuestApi } from "./compositions/feature-demos/FeatureLinkedinGuestApi";
import { FeatureCrossSourceDedupe } from "./compositions/feature-demos/FeatureCrossSourceDedupe";
import { FeatureVisualDirector } from "./compositions/feature-demos/FeatureVisualDirector";
import { FeatureDailyDigest } from "./compositions/feature-demos/FeatureDailyDigest";
import { FeatureAiThumbnails } from "./compositions/feature-demos/FeatureAiThumbnails";
import { FeatureNeuralTts } from "./compositions/feature-demos/FeatureNeuralTts";
import { FeatureCrossPlatformDistribution } from "./compositions/feature-demos/FeatureCrossPlatformDistribution";
import { FeatureLinkedinNativeUpload } from "./compositions/feature-demos/FeatureLinkedinNativeUpload";
import { FeatureInstagramPublishing } from "./compositions/feature-demos/FeatureInstagramPublishing";
import { FeatureSocialAnalyticsDashboard } from "./compositions/feature-demos/FeatureSocialAnalyticsDashboard";
import { FeatureShadowDom } from "./compositions/feature-demos/FeatureShadowDom";
import { FeatureTelegramFirstApply } from "./compositions/feature-demos/FeatureTelegramFirstApply";
import { FeatureJobLinkAnalysis } from "./compositions/feature-demos/FeatureJobLinkAnalysis";
import { FeatureInlineButtons } from "./compositions/feature-demos/FeatureInlineButtons";
import { FeatureSmartConfirmation } from "./compositions/feature-demos/FeatureSmartConfirmation";
import { FeatureHumanInLoopForms } from "./compositions/feature-demos/FeatureHumanInLoopForms";
import { FeaturePocketJobCard } from "./compositions/feature-demos/FeaturePocketJobCard";
import { FeatureDashboard } from "./compositions/feature-demos/FeatureDashboard";
import { FeatureRaceConditionPosting } from "./compositions/feature-demos/FeatureRaceConditionPosting";
import { FeatureTelegramModeration } from "./compositions/feature-demos/FeatureTelegramModeration";
import { FeatureCreativeBuilder } from "./compositions/feature-demos/FeatureCreativeBuilder";
import { FeatureAutonomousPublishing } from "./compositions/feature-demos/FeatureAutonomousPublishing";
import { FeatureMtkrutoVideo } from "./compositions/feature-demos/FeatureMtkrutoVideo";
import { FeatureSourceConsolidation } from "./compositions/feature-demos/FeatureSourceConsolidation";
import { FeatureEdgeFunctionsCost } from "./compositions/feature-demos/FeatureEdgeFunctionsCost";
import { FeatureCascadingImageProviders } from "./compositions/feature-demos/FeatureCascadingImageProviders";
import { FeatureJobMap } from "./compositions/feature-demos/FeatureJobMap";
import { FeatureJobTable } from "./compositions/feature-demos/FeatureJobTable";
import { FeatureJobTableStory } from "./compositions/feature-demos/FeatureJobTableStory";
import { FeatureJobExports } from "./compositions/feature-demos/FeatureJobExports";
import { FeatureCvEditor } from "./compositions/feature-demos/FeatureCvEditor";
import { FeatureTrilingualUx } from "./compositions/feature-demos/FeatureTrilingualUx";
import { FeatureLiveDashboard } from "./compositions/feature-demos/FeatureLiveDashboard";
import { FeatureRlsIsolation } from "./compositions/feature-demos/FeatureRlsIsolation";
import { FeatureParanoidIsolation } from "./compositions/feature-demos/FeatureParanoidIsolation";
import { FeatureCredentialVault } from "./compositions/feature-demos/FeatureCredentialVault";
import { FeatureAuthBypass } from "./compositions/feature-demos/FeatureAuthBypass";
import { FeatureDeployWorkflow } from "./compositions/feature-demos/FeatureDeployWorkflow";
import { FeatureScanScheduler } from "./compositions/feature-demos/FeatureScanScheduler";
import { FeatureTimeoutEscape } from "./compositions/feature-demos/FeatureTimeoutEscape";
import { FeatureSupabaseAllInOne } from "./compositions/feature-demos/FeatureSupabaseAllInOne";
import { FeatureCostTransparency } from "./compositions/feature-demos/FeatureCostTransparency";
import { FeatureDragDropPatch } from "./compositions/feature-demos/FeatureDragDropPatch";
import { FeatureScheduledPublishing } from "./compositions/feature-demos/FeatureScheduledPublishing";
import { FeatureSpamProtection } from "./compositions/feature-demos/FeatureSpamProtection";
import { FeatureBentoGridLayout } from "./compositions/feature-demos/FeatureBentoGridLayout";
import { FeatureLiquidFillAnimation } from "./compositions/feature-demos/FeatureLiquidFillAnimation";
import { FeatureProjectGridExplosion } from "./compositions/feature-demos/FeatureProjectGridExplosion";
import { FeatureMobileAppUx } from "./compositions/feature-demos/FeatureMobileAppUx";
import { FeatureInterceptingRoutes } from "./compositions/feature-demos/FeatureInterceptingRoutes";
import { FeatureAdvancedSearch } from "./compositions/feature-demos/FeatureAdvancedSearch";
import { FeatureGlassmorphismSystem } from "./compositions/feature-demos/FeatureGlassmorphismSystem";
import { FeatureMultilingualSeo } from "./compositions/feature-demos/FeatureMultilingualSeo";
import { FeatureDynamicOgImages } from "./compositions/feature-demos/FeatureDynamicOgImages";
import { FeatureGtmIntegrationHub } from "./compositions/feature-demos/FeatureGtmIntegrationHub";
import { FeatureCookieConsent } from "./compositions/feature-demos/FeatureCookieConsent";
import { FeatureGithubActionsOrchestration } from "./compositions/feature-demos/FeatureGithubActionsOrchestration";
import { FeatureNetlifyDeploySplit } from "./compositions/feature-demos/FeatureNetlifyDeploySplit";
import { FeatureApiRetryLogic } from "./compositions/feature-demos/FeatureApiRetryLogic";
import { FeatureNetlifyAutoDeploy } from "./compositions/feature-demos/FeatureNetlifyAutoDeploy";
import { FeatureGeminiSkillGuides } from "./compositions/feature-demos/FeatureGeminiSkillGuides";
import { FeatureLinkedinGuestScraper } from "./compositions/feature-demos/FeatureLinkedinGuestScraper";
import { FeatureBilingualCoverLetters } from "./compositions/feature-demos/FeatureBilingualCoverLetters";
import { FeatureBotTimeoutRecovery } from "./compositions/feature-demos/FeatureBotTimeoutRecovery";
import { FeatureGeminiFallbackRetry } from "./compositions/feature-demos/FeatureGeminiFallbackRetry";
import { FeatureGeminiCoverLetterFallback } from "./compositions/feature-demos/FeatureGeminiCoverLetterFallback";
import { FeatureManualMarkAsSent } from "./compositions/feature-demos/FeatureManualMarkAsSent";
import { FeatureClaudeCoverLetters } from "./compositions/feature-demos/FeatureClaudeCoverLetters";
import { FeatureGroqJobAnalysis } from "./compositions/feature-demos/FeatureGroqJobAnalysis";
import { FeatureClaudeSonnetSoknad } from "./compositions/feature-demos/FeatureClaudeSonnetSoknad";
import { FeatureLlama4MaverickAnalysis } from "./compositions/feature-demos/FeatureLlama4MaverickAnalysis";
import { FeatureAgentWrittenCoverLetters } from "./compositions/feature-demos/FeatureAgentWrittenCoverLetters";
import { FeatureAgentPlaywrightRouting } from "./compositions/feature-demos/FeatureAgentPlaywrightRouting";
import { FeatureCareerTrackScoring } from "./compositions/feature-demos/FeatureCareerTrackScoring";
import { FeatureNotificationGateUserCheck } from "./compositions/feature-demos/FeatureNotificationGateUserCheck";
import { FeatureOneButtonConfirm } from "./compositions/feature-demos/FeatureOneButtonConfirm";
import { FeatureFormFillCache } from "./compositions/feature-demos/FeatureFormFillCache";
import { FeatureTwoBotRouting } from "./compositions/feature-demos/FeatureTwoBotRouting";
import { FeatureAtsResolverFree } from "./compositions/feature-demos/FeatureAtsResolverFree";
import { FeatureLetterWrittenLast } from "./compositions/feature-demos/FeatureLetterWrittenLast";
import { FeatureReconGatedWake } from "./compositions/feature-demos/FeatureReconGatedWake";
import { FeatureStaleSweep } from "./compositions/feature-demos/FeatureStaleSweep";
import { FeaturePerSourceThreshold } from "./compositions/feature-demos/FeaturePerSourceThreshold";
import { FeatureDailyChain } from "./compositions/feature-demos/FeatureDailyChain";
import { FeatureCompanyBlocklist } from "./compositions/feature-demos/FeatureCompanyBlocklist";
import { FeatureLoginWallCheck } from "./compositions/feature-demos/FeatureLoginWallCheck";
import { FeatureOneButtonRecon } from "./compositions/feature-demos/FeatureOneButtonRecon";
import { FeaturePerPlatformConsent } from "./compositions/feature-demos/FeaturePerPlatformConsent";
import { FeatureTenTabDashboard } from "./compositions/feature-demos/FeatureTenTabDashboard";
import { FeatureRssTierSystem } from "./compositions/feature-demos/FeatureRssTierSystem";
import { FeatureSkillsReorder } from "./compositions/feature-demos/FeatureSkillsReorder";
import { FeatureTrilingualPipeline } from "./compositions/feature-demos/FeatureTrilingualPipeline";
import { FeatureNorwayDetection } from "./compositions/feature-demos/FeatureNorwayDetection";
import { FeatureSocialMetricsHub } from "./compositions/feature-demos/FeatureSocialMetricsHub";
import { FeatureAiFeatureMiner } from "./compositions/feature-demos/FeatureAiFeatureMiner";
import { FeatureDailySocialPush } from "./compositions/feature-demos/FeatureDailySocialPush";
import { FeatureMiniCaseStudies } from "./compositions/feature-demos/FeatureMiniCaseStudies";
import { FeatureGitCommitMiner } from "./compositions/feature-demos/FeatureGitCommitMiner";
import { FeatureSocialAutoPublisher } from "./compositions/feature-demos/FeatureSocialAutoPublisher";
import { FeatureGsapCityGrid } from "./compositions/feature-demos/FeatureGsapCityGrid";
import { FeatureAiCommitMiner } from "./compositions/feature-demos/FeatureAiCommitMiner";
import { FeatureSocialAutopilot } from "./compositions/feature-demos/FeatureSocialAutopilot";
import { FeatureDynamicSkillsMarquee } from "./compositions/feature-demos/FeatureDynamicSkillsMarquee";
import { FeatureTimeZoneTamer } from "./compositions/feature-demos/FeatureTimeZoneTamer";
import { FeatureMultiRepoScanner } from "./compositions/feature-demos/FeatureMultiRepoScanner";
import { FeatureLocalClockScheduling } from "./compositions/feature-demos/FeatureLocalClockScheduling";
import { FeatureTraceabilityScanner } from "./compositions/feature-demos/FeatureTraceabilityScanner";
import { FeatureTraceabilityScannerLive } from "./compositions/feature-demos/FeatureTraceabilityScannerLive";
import { FeatureRiskScoringVetoesSerialK03 } from "./compositions/feature-demos/FeatureRiskScoringVetoesSerialK03";
import { FeaturePaperModeSimulatesSlippageK02 } from "./compositions/feature-demos/FeaturePaperModeSimulatesSlippageK02";
import { FeatureBotRegistersOwnJobJ72 } from "./compositions/feature-demos/FeatureBotRegistersOwnJobJ72";
import { FeatureCancelledGameStaysCalendarC06 } from "./compositions/feature-demos/FeatureCancelledGameStaysCalendarC06";
import { FeatureMeetUpAt17B54 } from "./compositions/feature-demos/FeatureMeetUpAt17B54";
import { FeatureDemoClipsShowRealV33 } from "./compositions/feature-demos/FeatureDemoClipsShowRealV33";
import { FeatureButtonsTilesPressIntoV32 } from "./compositions/feature-demos/FeatureButtonsTilesPressIntoV32";
import { FeatureCrawlersSawEmptyShellV40 } from "./compositions/feature-demos/FeatureCrawlersSawEmptyShellV40";
import { FeatureLiveBadgeDrawsFlagV39 } from "./compositions/feature-demos/FeatureLiveBadgeDrawsFlagV39";
import { FeatureInstagramCaptionsGetAltV35 } from "./compositions/feature-demos/FeatureInstagramCaptionsGetAltV35";
import { FeatureDemoClipsRenderGithubV31 } from "./compositions/feature-demos/FeatureDemoClipsRenderGithubV31";
import { FeatureAiFeaturePosts } from "./compositions/feature-demos/FeatureAiFeaturePosts";
import { FeatureMultiRepoSync } from "./compositions/feature-demos/FeatureMultiRepoSync";
import { FeatureTelegramVideoStealth } from "./compositions/feature-demos/FeatureTelegramVideoStealth";
import { FeatureDualLocaleScheduling } from "./compositions/feature-demos/FeatureDualLocaleScheduling";
import { FeatureRepoAutoDiscovery } from "./compositions/feature-demos/FeatureRepoAutoDiscovery";
import { FeatureDateSpecificPublishing } from "./compositions/feature-demos/FeatureDateSpecificPublishing";
import { FeatureGeminiClaudeCascade } from "./compositions/feature-demos/FeatureGeminiClaudeCascade";
import { FeatureKeyPhraseCallouts } from "./compositions/feature-demos/FeatureKeyPhraseCallouts";
import { FeatureLinkedinTokenMonitor } from "./compositions/feature-demos/FeatureLinkedinTokenMonitor";
import { FeatureExponentialBackoffFetch } from "./compositions/feature-demos/FeatureExponentialBackoffFetch";
import { FeatureDualPlatformTokenMonitor } from "./compositions/feature-demos/FeatureDualPlatformTokenMonitor";
import { FeatureManualVisualDirectives } from "./compositions/feature-demos/FeatureManualVisualDirectives";
import { FeatureVisualEffectLibraryExpansion } from "./compositions/feature-demos/FeatureVisualEffectLibraryExpansion";
import { FeatureRssQualityGate } from "./compositions/feature-demos/FeatureRssQualityGate";
import { FeatureEnforcedPublishCaps } from "./compositions/feature-demos/FeatureEnforcedPublishCaps";
import { FeatureTelegramFetchOrSkip } from "./compositions/feature-demos/FeatureTelegramFetchOrSkip";
import { FeatureGeminiPreScreen } from "./compositions/feature-demos/FeatureGeminiPreScreen";
import { FeatureOpenrouterImageBudget } from "./compositions/feature-demos/FeatureOpenrouterImageBudget";
import { FeatureTelegramCreditStrip } from "./compositions/feature-demos/FeatureTelegramCreditStrip";
import { FeaturePortfolioAutoDeploy } from "./compositions/feature-demos/FeaturePortfolioAutoDeploy";
import { FeatureLinkedinPostingsGetGradedJ74 } from "./compositions/feature-demos/FeatureLinkedinPostingsGetGradedJ74";
import { FeatureUnmaskingLinkedinSHiddenJ73 } from "./compositions/feature-demos/FeatureUnmaskingLinkedinSHiddenJ73";
import { FeatureNightlyClipFactoryRotatesV37 } from "./compositions/feature-demos/FeatureNightlyClipFactoryRotatesV37";
import { FeatureHeadersHeroTextBurstsV36 } from "./compositions/feature-demos/FeatureHeadersHeroTextBurstsV36";
import { FeatureKnowingPlatformBeforeWakingJ77 } from "./compositions/feature-demos/FeatureKnowingPlatformBeforeWakingJ77";
import { FeatureFillAgentRotatesOwnJ76 } from "./compositions/feature-demos/FeatureFillAgentRotatesOwnJ76";
import { FeatureFillAgentWakesButtonJ75 } from "./compositions/feature-demos/FeatureFillAgentWakesButtonJ75";
import { FeatureNoMoreRawLinksV34 } from "./compositions/feature-demos/FeatureNoMoreRawLinksV34";
import { FeatureBoundedAutoReconEndingJ71 } from "./compositions/feature-demos/FeatureBoundedAutoReconEndingJ71";
import { FeaturePagesSilentLoopDoublesV29 } from "./compositions/feature-demos/FeaturePagesSilentLoopDoublesV29";
import { FeatureQuestionMarkWasBlinkingB56 } from "./compositions/feature-demos/FeatureQuestionMarkWasBlinkingB56";
import { FeatureKidsReadEnglishTheyB55 } from "./compositions/feature-demos/FeatureKidsReadEnglishTheyB55";
import { FeatureNoMoreLoopingPictureV28 } from "./compositions/feature-demos/FeatureNoMoreLoopingPictureV28";
import { FeatureEightTradingAgentsShareK01 } from "./compositions/feature-demos/FeatureEightTradingAgentsShareK01";
import { FeatureKlientsLoginChecksYourK06 } from "./compositions/feature-demos/FeatureKlientsLoginChecksYourK06";
import { FeatureKlientScansBusinesssWholeK05 } from "./compositions/feature-demos/FeatureKlientScansBusinesssWholeK05";
import { FeatureKlientPutsEveryLocalK04 } from "./compositions/feature-demos/FeatureKlientPutsEveryLocalK04";
import { FeatureClaudeProxyTrustsSharedG04 } from "./compositions/feature-demos/FeatureClaudeProxyTrustsSharedG04";
import { FeatureVideoDigestWentSilentV30 } from "./compositions/feature-demos/FeatureVideoDigestWentSilentV30";
import { FeatureVideoStagingRouletteKillingV27 } from "./compositions/feature-demos/FeatureVideoStagingRouletteKillingV27";
import { FeatureCardExplainsIdeaBeforeB53 } from "./compositions/feature-demos/FeatureCardExplainsIdeaBeforeB53";
import { FeatureLiveVisitorBadgeWasV38 } from "./compositions/feature-demos/FeatureLiveVisitorBadgeWasV38";
import { FeatureWallCardStopsBeingB52 } from "./compositions/feature-demos/FeatureWallCardStopsBeingB52";
import { FeatureTvWallTeachesWeeksB51 } from "./compositions/feature-demos/FeatureTvWallTeachesWeeksB51";
import { FeatureTeachingLetterKidsActuallyB50 } from "./compositions/feature-demos/FeatureTeachingLetterKidsActuallyB50";
import { FeatureGrammarStopsBeingTypedB49 } from "./compositions/feature-demos/FeatureGrammarStopsBeingTypedB49";
import { FeatureEveryBotFailureSaidC05 } from "./compositions/feature-demos/FeatureEveryBotFailureSaidC05";
import { FeatureAppThoughtWasTeachingB48 } from "./compositions/feature-demos/FeatureAppThoughtWasTeachingB48";
import { FeatureKioskWallStopsRecitingB47 } from "./compositions/feature-demos/FeatureKioskWallStopsRecitingB47";
import { FeatureAppRemembersWhatAlreadyB46 } from "./compositions/feature-demos/FeatureAppRemembersWhatAlreadyB46";
import { FeatureInterviewCoachRunsOwnG03 } from "./compositions/feature-demos/FeatureInterviewCoachRunsOwnG03";
import { FeatureGrammarDrillsNorwegianPwaM21 } from "./compositions/feature-demos/FeatureGrammarDrillsNorwegianPwaM21";
import { FeatureMiniVitaliiNoTurnsM20 } from "./compositions/feature-demos/FeatureMiniVitaliiNoTurnsM20";
import { FeatureNewLessonFormatTurnsM25 } from "./compositions/feature-demos/FeatureNewLessonFormatTurnsM25";
import { FeatureMiniVitaliiNoUpgradesM22 } from "./compositions/feature-demos/FeatureMiniVitaliiNoUpgradesM22";
import { FeatureGrammarDrillsTeachWordsM24 } from "./compositions/feature-demos/FeatureGrammarDrillsTeachWordsM24";
import { FeatureNetlifyBlockedAccountOverP70 } from "./compositions/feature-demos/FeatureNetlifyBlockedAccountOverP70";
import { FeatureRunnerStoppedAskingEveryM26 } from "./compositions/feature-demos/FeatureRunnerStoppedAskingEveryM26";
import { FeatureNetlifyBlockedWholeAccountJ78 } from "./compositions/feature-demos/FeatureNetlifyBlockedWholeAccountJ78";
import { FeatureAndroidAppInstallsOwnG18 } from "./compositions/feature-demos/FeatureAndroidAppInstallsOwnG18";
import { FeaturePlacesRoutePassesButG17 } from "./compositions/feature-demos/FeaturePlacesRoutePassesButG17";
import { FeaturePlacesNightlyRouteStopG16 } from "./compositions/feature-demos/FeaturePlacesNightlyRouteStopG16";
import { FeatureHomeAgentSurvivesOwnG15 } from "./compositions/feature-demos/FeatureHomeAgentSurvivesOwnG15";
import { FeatureCopyPromptPasteOutsideM27 } from "./compositions/feature-demos/FeatureCopyPromptPasteOutsideM27";
import { FeatureGuideRewritesPlacesStoryG19 } from "./compositions/feature-demos/FeatureGuideRewritesPlacesStoryG19";
import { FeatureClickProjectSeeNewestP72 } from "./compositions/feature-demos/FeatureClickProjectSeeNewestP72";
import { FeatureProjectsWindowFinallyFillsP71 } from "./compositions/feature-demos/FeatureProjectsWindowFinallyFillsP71";
import { FeatureNothingNewRoadGuideG24 } from "./compositions/feature-demos/FeatureNothingNewRoadGuideG24";
import { FeatureKartverketsPlaceNamesAlongG23 } from "./compositions/feature-demos/FeatureKartverketsPlaceNamesAlongG23";
import { FeatureTempoLadderNorwegianSentencesM29 } from "./compositions/feature-demos/FeatureTempoLadderNorwegianSentencesM29";
import { FeatureRetiredAgentsGet403G25 } from "./compositions/feature-demos/FeatureRetiredAgentsGet403G25";
import { FeatureOneTapSignZeroB64 } from "./compositions/feature-demos/FeatureOneTapSignZeroB64";
import { FeatureUnknownFaceUsedMeanB66 } from "./compositions/feature-demos/FeatureUnknownFaceUsedMeanB66";
import { FeatureOneKidFinishesEveryoneB65 } from "./compositions/feature-demos/FeatureOneKidFinishesEveryoneB65";
import { FeatureFirst20SecondsUsedP75 } from "./compositions/feature-demos/FeatureFirst20SecondsUsedP75";
import { FeatureFirst20SecondsUsedP75Motion } from "./compositions/feature-demos/FeatureFirst20SecondsUsedP75Motion";
import { FeatureAfterTestComesBackB123 } from "./compositions/feature-demos/FeatureAfterTestComesBackB123";
import { FeatureSecondBlindOpinionChatgptK37 } from "./compositions/feature-demos/FeatureSecondBlindOpinionChatgptK37";
import { FeaturePrintableA4ReportTurnsD21 } from "./compositions/feature-demos/FeaturePrintableA4ReportTurnsD21";
import { FeatureRemoteControlPageParentsB122 } from "./compositions/feature-demos/FeatureRemoteControlPageParentsB122";
import { FeatureEveryGenerationAttemptShowsK44 } from "./compositions/feature-demos/FeatureEveryGenerationAttemptShowsK44";
import { FeatureKlientsCardTabsShowK42 } from "./compositions/feature-demos/FeatureKlientsCardTabsShowK42";
import { FeatureBeforeRedrawingAnythingCodexK41 } from "./compositions/feature-demos/FeatureBeforeRedrawingAnythingCodexK41";
import { FeatureKlientsDirectorCanReadK36 } from "./compositions/feature-demos/FeatureKlientsDirectorCanReadK36";
import { FeatureKlientsCampaignsSplitIntoK35 } from "./compositions/feature-demos/FeatureKlientsCampaignsSplitIntoK35";
import { FeatureKlientLetsYouParkK33 } from "./compositions/feature-demos/FeatureKlientLetsYouParkK33";
import { FeatureKlientCanActuallySendK32 } from "./compositions/feature-demos/FeatureKlientCanActuallySendK32";
import { FeatureKlientLetsYouPreviewK24 } from "./compositions/feature-demos/FeatureKlientLetsYouPreviewK24";
import { FeatureClickingSendOneFirmK27 } from "./compositions/feature-demos/FeatureClickingSendOneFirmK27";
import { FeatureKlientsFirmCardShrinksK30 } from "./compositions/feature-demos/FeatureKlientsFirmCardShrinksK30";
import { FeatureKlientsDirectorWatchesEveryK29 } from "./compositions/feature-demos/FeatureKlientsDirectorWatchesEveryK29";
import { FeatureEveryFirmsPublicPageK28 } from "./compositions/feature-demos/FeatureEveryFirmsPublicPageK28";
import { FeatureKlientsCampaignTextsCanK26 } from "./compositions/feature-demos/FeatureKlientsCampaignTextsCanK26";
import { FeatureKlientsFreeGiftPageK25 } from "./compositions/feature-demos/FeatureKlientsFreeGiftPageK25";
import { FeatureKlientsCampaignReviewAsksK23 } from "./compositions/feature-demos/FeatureKlientsCampaignReviewAsksK23";
import { FeatureKlientsImageReviewerJudgesK22 } from "./compositions/feature-demos/FeatureKlientsImageReviewerJudgesK22";
import { FeatureKlientsFirmCardBecomesK21 } from "./compositions/feature-demos/FeatureKlientsFirmCardBecomesK21";
import { FeatureKlientsFullRunMakesK20 } from "./compositions/feature-demos/FeatureKlientsFullRunMakesK20";
import { FeatureChildsOwnArchiveFinishedB28 } from "./compositions/feature-demos/FeatureChildsOwnArchiveFinishedB28";
import { FeatureSplitWordLearnWordB27 } from "./compositions/feature-demos/FeatureSplitWordLearnWordB27";
import { FeatureGhostInterviewerCanListenG31 } from "./compositions/feature-demos/FeatureGhostInterviewerCanListenG31";
import { FeatureGhostInterviewerLocksDoorG30 } from "./compositions/feature-demos/FeatureGhostInterviewerLocksDoorG30";
import { FeatureHubCrawlableListingRealV19 } from "./compositions/feature-demos/FeatureHubCrawlableListingRealV19";
import { FeatureBankedTimeResetTimeB36 } from "./compositions/feature-demos/FeatureBankedTimeResetTimeB36";
import { FeatureVerifyBeforeYouShowV21 } from "./compositions/feature-demos/FeatureVerifyBeforeYouShowV21";
import { FeatureEveryGetsSilentLoopingV20 } from "./compositions/feature-demos/FeatureEveryGetsSilentLoopingV20";
import { FeatureLowSugarSirenFlashesD18 } from "./compositions/feature-demos/FeatureLowSugarSirenFlashesD18";
import { FeatureSpareAndroidTvStickD17 } from "./compositions/feature-demos/FeatureSpareAndroidTvStickD17";
import { FeatureSixthAgentEditsEveryB105 } from "./compositions/feature-demos/FeatureSixthAgentEditsEveryB105";
import { FeatureTwoKidsOneRemoteB100 } from "./compositions/feature-demos/FeatureTwoKidsOneRemoteB100";
import { FeatureKidAsksQuestionVoiceB99 } from "./compositions/feature-demos/FeatureKidAsksQuestionVoiceB99";
import { FeaturePracticeCardUsedAskB93 } from "./compositions/feature-demos/FeaturePracticeCardUsedAskB93";
import { FeatureHomeworkStopsBeingOwnB95 } from "./compositions/feature-demos/FeatureHomeworkStopsBeingOwnB95";
import { FeatureScenesLearnWhenSkipB94 } from "./compositions/feature-demos/FeatureScenesLearnWhenSkipB94";
import { FeatureSchoolLettersComeAsB83 } from "./compositions/feature-demos/FeatureSchoolLettersComeAsB83";
import { FeatureGeofenceDadsPhoneClocksB82 } from "./compositions/feature-demos/FeatureGeofenceDadsPhoneClocksB82";
import { FeatureCalendarStripGrowsUpB40 } from "./compositions/feature-demos/FeatureCalendarStripGrowsUpB40";
import { FeatureKiosksEmptyWeekFillsB39 } from "./compositions/feature-demos/FeatureKiosksEmptyWeekFillsB39";
import { FeaturePostsGoNativeVideoV23 } from "./compositions/feature-demos/FeaturePostsGoNativeVideoV23";
import { Feature150DemoClipsRenderV22 } from "./compositions/feature-demos/Feature150DemoClipsRenderV22";
import { FeatureSecondVisualLanguageDemosV24 } from "./compositions/feature-demos/FeatureSecondVisualLanguageDemosV24";
import { FeatureSandboxWhereNothingCountsB43 } from "./compositions/feature-demos/FeatureSandboxWhereNothingCountsB43";
import { FeatureGradesBumpThemselvesFirstB45 } from "./compositions/feature-demos/FeatureGradesBumpThemselvesFirstB45";
import { FeatureNorwegianSchoolCurriculumBackboneB44 } from "./compositions/feature-demos/FeatureNorwegianSchoolCurriculumBackboneB44";
import { FeatureFullPreReaderCurriculumB42 } from "./compositions/feature-demos/FeatureFullPreReaderCurriculumB42";
import { FeatureManagedDatabaseDiedBoytasksB41 } from "./compositions/feature-demos/FeatureManagedDatabaseDiedBoytasksB41";
import { FeatureOneVoiceCommandCreatesC07 } from "./compositions/feature-demos/FeatureOneVoiceCommandCreatesC07";
import { FeatureTriedThreeTickerStylesB78 } from "./compositions/feature-demos/FeatureTriedThreeTickerStylesB78";
import { FeatureFamilyDnsGuardKeepsG27 } from "./compositions/feature-demos/FeatureFamilyDnsGuardKeepsG27";
import { FeatureCalendarBotLearnedNorwegianC08 } from "./compositions/feature-demos/FeatureCalendarBotLearnedNorwegianC08";
import { FeatureEveryParentOverrideExpiresB76 } from "./compositions/feature-demos/FeatureEveryParentOverrideExpiresB76";
import { FeatureArtemsBloodSugarRidesB75 } from "./compositions/feature-demos/FeatureArtemsBloodSugarRidesB75";
import { FeatureRotatedMacAddressUsedG26 } from "./compositions/feature-demos/FeatureRotatedMacAddressUsedG26";
import { FeatureGuideVitaliiNoTurnsG05 } from "./compositions/feature-demos/FeatureGuideVitaliiNoTurnsG05";
import { FeatureBersFourKidsFinallyB74 } from "./compositions/feature-demos/FeatureBersFourKidsFinallyB74";
import { FeatureBlogWriterHasMemoryP79 } from "./compositions/feature-demos/FeatureBlogWriterHasMemoryP79";
import { FeatureOneButtonShutsYoutubeB73 } from "./compositions/feature-demos/FeatureOneButtonShutsYoutubeB73";
import { FeatureKidReflashedTvAppB72 } from "./compositions/feature-demos/FeatureKidReflashedTvAppB72";
import { FeatureSugarHubCanFixD15 } from "./compositions/feature-demos/FeatureSugarHubCanFixD15";
import { FeatureNewSugarHubFinallyD14 } from "./compositions/feature-demos/FeatureNewSugarHubFinallyD14";
import { FeatureTechnicalAlarmsGoTheirP81 } from "./compositions/feature-demos/FeatureTechnicalAlarmsGoTheirP81";
import { FeatureBlogNewsRewritesRunP80 } from "./compositions/feature-demos/FeatureBlogNewsRewritesRunP80";
import { FeatureAnyPhoneBecomesDrawingB57 } from "./compositions/feature-demos/FeatureAnyPhoneBecomesDrawingB57";
import { FeatureAppKeepsNarratingEvenG07 } from "./compositions/feature-demos/FeatureAppKeepsNarratingEvenG07";
import { FeatureEveryStreetNameBecomesG06 } from "./compositions/feature-demos/FeatureEveryStreetNameBecomesG06";
import { FeatureTopicLessonsFollowCoverageM23 } from "./compositions/feature-demos/FeatureTopicLessonsFollowCoverageM23";
import { FeatureOneSentenceFlashPlaysG08 } from "./compositions/feature-demos/FeatureOneSentenceFlashPlaysG08";
import { FeatureStopCarLongEnoughG09 } from "./compositions/feature-demos/FeatureStopCarLongEnoughG09";
import { FeatureElvarikaLeftManagedSupabaseE01 } from "./compositions/feature-demos/FeatureElvarikaLeftManagedSupabaseE01";
import { FeatureNorwegianNamesInsideUkrainianG10 } from "./compositions/feature-demos/FeatureNorwegianNamesInsideUkrainianG10";
import { FeatureOneVpsRunnerReplacedE03 } from "./compositions/feature-demos/FeatureOneVpsRunnerReplacedE03";
import { FeatureElvarikaRealAndroidAppE02 } from "./compositions/feature-demos/FeatureElvarikaRealAndroidAppE02";
import { FeatureEveryDemoVideoGetsD02 } from "./compositions/feature-demos/FeatureEveryDemoVideoGetsD02";
import { FeatureFamilyGuardKnowsWhichG14 } from "./compositions/feature-demos/FeatureFamilyGuardKnowsWhichG14";
import { FeatureEveryStorySaysHouseG22 } from "./compositions/feature-demos/FeatureEveryStorySaysHouseG22";
import { FeatureMuseumArchivesAlongRouteG21 } from "./compositions/feature-demos/FeatureMuseumArchivesAlongRouteG21";
import { FeatureFarm500MetersOffG20 } from "./compositions/feature-demos/FeatureFarm500MetersOffG20";
import { FeatureOneCatalog23EffectsP73 } from "./compositions/feature-demos/FeatureOneCatalog23EffectsP73";
import { FeatureOneShowUsedSameP74 } from "./compositions/feature-demos/FeatureOneShowUsedSameP74";
import { FeatureOnlyAppsCountAsB69 } from "./compositions/feature-demos/FeatureOnlyAppsCountAsB69";
import { FeatureGeminiOutageBlankedOutP78 } from "./compositions/feature-demos/FeatureGeminiOutageBlankedOutP78";
import { FeatureNewsImagesWereSecretlyP77 } from "./compositions/feature-demos/FeatureNewsImagesWereSecretlyP77";
import { FeatureArtemsInsulinCalculatorRemembersD04 } from "./compositions/feature-demos/FeatureArtemsInsulinCalculatorRemembersD04";
import { FeatureEveryFoodArtemsGameD08 } from "./compositions/feature-demos/FeatureEveryFoodArtemsGameD08";
import { FeatureFiveNewMiniLessonsD07 } from "./compositions/feature-demos/FeatureFiveNewMiniLessonsD07";
import { FeatureCalculatorRefusesDoseUntilD09 } from "./compositions/feature-demos/FeatureCalculatorRefusesDoseUntilD09";
import { FeatureProductNamesWereNorwegianD13 } from "./compositions/feature-demos/FeatureProductNamesWereNorwegianD13";
import { FeatureDoseCalculatorWasThreeD12 } from "./compositions/feature-demos/FeatureDoseCalculatorWasThreeD12";
import { FeatureEveryNumberDoseCalculatorD11 } from "./compositions/feature-demos/FeatureEveryNumberDoseCalculatorD11";
import { FeatureAndroidAppNoLongerD10 } from "./compositions/feature-demos/FeatureAndroidAppNoLongerD10";
import { FeatureNovorapidButtonAsksWhatD06 } from "./compositions/feature-demos/FeatureNovorapidButtonAsksWhatD06";
import { FeatureRealHovorkaModelTurnsD03 } from "./compositions/feature-demos/FeatureRealHovorkaModelTurnsD03";
import { FeatureDemoClipsGetDigestsP76 } from "./compositions/feature-demos/FeatureDemoClipsGetDigestsP76";
import { FeatureVacationModeKidsKeepB70 } from "./compositions/feature-demos/FeatureVacationModeKidsKeepB70";
import { FeatureInsteadWaitingCameraKioskB68 } from "./compositions/feature-demos/FeatureInsteadWaitingCameraKioskB68";
import { FeatureParentsPhoneUnlocksYoutubeB71 } from "./compositions/feature-demos/FeatureParentsPhoneUnlocksYoutubeB71";
import { FeatureChildNoDailyTasksB67 } from "./compositions/feature-demos/FeatureChildNoDailyTasksB67";
import { FeatureNoRecordingAppSpeaksB63 } from "./compositions/feature-demos/FeatureNoRecordingAppSpeaksB63";
import { FeatureFamilyLinkKilledChromeB62 } from "./compositions/feature-demos/FeatureFamilyLinkKilledChromeB62";
import { FeatureRealSettingsScreenBuiltB61 } from "./compositions/feature-demos/FeatureRealSettingsScreenBuiltB61";
import { FeatureAutoUpdateActuallyInstallsB60 } from "./compositions/feature-demos/FeatureAutoUpdateActuallyInstallsB60";
import { FeatureCallsRingThroughVoiceB59 } from "./compositions/feature-demos/FeatureCallsRingThroughVoiceB59";
import { FeatureHoldPillSecondPlayerM28 } from "./compositions/feature-demos/FeatureHoldPillSecondPlayerM28";
import { FeatureOneTapAnywhereBlocksG13 } from "./compositions/feature-demos/FeatureOneTapAnywhereBlocksG13";
import { FeatureStickGuardCameraSnapshotsB58 } from "./compositions/feature-demos/FeatureStickGuardCameraSnapshotsB58";
import { FeatureMissedEndStoryGuideG12 } from "./compositions/feature-demos/FeatureMissedEndStoryGuideG12";
import { FeatureWhenRoadGoesQuietG11 } from "./compositions/feature-demos/FeatureWhenRoadGoesQuietG11";
import { FeatureKiosksSugarBadgeJustD16 } from "./compositions/feature-demos/FeatureKiosksSugarBadgeJustD16";
import { FeatureArtemsSugarChartMovesB77 } from "./compositions/feature-demos/FeatureArtemsSugarChartMovesB77";
import { FeatureVideoDigestWritesItselfV26 } from "./compositions/feature-demos/FeatureVideoDigestWritesItselfV26";
import { Feature10ClipsGoDarkV25 } from "./compositions/feature-demos/Feature10ClipsGoDarkV25";
import { FeaturePointCameraAtTextbookB81 } from "./compositions/feature-demos/FeaturePointCameraAtTextbookB81";
import { FeatureKioskScreenStopsGuessingB80 } from "./compositions/feature-demos/FeatureKioskScreenStopsGuessingB80";
import { FeaturePeSwimmingDaysLoseB84 } from "./compositions/feature-demos/FeaturePeSwimmingDaysLoseB84";
import { FeatureElvarikasBackendRefillsCreditsE06 } from "./compositions/feature-demos/FeatureElvarikasBackendRefillsCreditsE06";
import { FeatureOneAudioPlayerFollowsE05 } from "./compositions/feature-demos/FeatureOneAudioPlayerFollowsE05";
import { FeatureTvWallGetsOptB92 } from "./compositions/feature-demos/FeatureTvWallGetsOptB92";
import { FeatureHeadlessClaudeDirectsTvB91 } from "./compositions/feature-demos/FeatureHeadlessClaudeDirectsTvB91";
import { FeatureBlindViewerChecksEveryB98 } from "./compositions/feature-demos/FeatureBlindViewerChecksEveryB98";
import { FeatureNineNewTeachingEffectsB97 } from "./compositions/feature-demos/FeatureNineNewTeachingEffectsB97";
import { FeatureFiveNewLessonCardsB96 } from "./compositions/feature-demos/FeatureFiveNewLessonCardsB96";
import { FeatureFourSecondCrashesWipedB111 } from "./compositions/feature-demos/FeatureFourSecondCrashesWipedB111";
import { FeatureTimesUpUsedThrowB110 } from "./compositions/feature-demos/FeatureTimesUpUsedThrowB110";
import { FeatureLessonCardsStopFakingB109 } from "./compositions/feature-demos/FeatureLessonCardsStopFakingB109";
import { FeatureEveryStageUsedGuessB114 } from "./compositions/feature-demos/FeatureEveryStageUsedGuessB114";
import { FeatureFilmingLiveSiteInsteadD01 } from "./compositions/feature-demos/FeatureFilmingLiveSiteInsteadD01";
import { FeatureNoMoreGoogleRoundG29 } from "./compositions/feature-demos/FeatureNoMoreGoogleRoundG29";
import { FeatureGhostInterviewerInstallsLikeG28 } from "./compositions/feature-demos/FeatureGhostInterviewerInstallsLikeG28";
import { FeatureNightRunnerWritesMathB117 } from "./compositions/feature-demos/FeatureNightRunnerWritesMathB117";
import { FeatureKlientsMapUsedBeK07 } from "./compositions/feature-demos/FeatureKlientsMapUsedBeK07";
import { FeatureTvClockUsedShowD19 } from "./compositions/feature-demos/FeatureTvClockUsedShowD19";
import { FeatureAfterCrownedEmojiStoodB118 } from "./compositions/feature-demos/FeatureAfterCrownedEmojiStoodB118";
import { FeatureEveryInterviewSessionLeavesG32 } from "./compositions/feature-demos/FeatureEveryInterviewSessionLeavesG32";
import { FeatureGuitarThatsReallyPlayedB116 } from "./compositions/feature-demos/FeatureGuitarThatsReallyPlayedB116";
import { FeatureForgotClockOutFixB115 } from "./compositions/feature-demos/FeatureForgotClockOutFixB115";
import { FeatureWorkAheadWatchUninterruptedB35 } from "./compositions/feature-demos/FeatureWorkAheadWatchUninterruptedB35";
import { FeatureRightsCleanAiRollV18 } from "./compositions/feature-demos/FeatureRightsCleanAiRollV18";
import { FeatureKlientsAgentsGradeEveryK10 } from "./compositions/feature-demos/FeatureKlientsAgentsGradeEveryK10";
import { FeatureKlientKeepsLast10K09 } from "./compositions/feature-demos/FeatureKlientKeepsLast10K09";
import { FeatureEveryColumnKlientsBusinessK08 } from "./compositions/feature-demos/FeatureEveryColumnKlientsBusinessK08";
import { FeatureHoldAnswerListeningGateB30 } from "./compositions/feature-demos/FeatureHoldAnswerListeningGateB30";
import { FeatureTwoPhonesPlayBattleshipB120 } from "./compositions/feature-demos/FeatureTwoPhonesPlayBattleshipB120";
import { FeatureKiosksBoardLearned000B119 } from "./compositions/feature-demos/FeatureKiosksBoardLearned000B119";
import { FeatureCheckerUsedRunAfterB113 } from "./compositions/feature-demos/FeatureCheckerUsedRunAfterB113";
import { FeatureNewListenButtonTurnsB121 } from "./compositions/feature-demos/FeatureNewListenButtonTurnsB121";
import { FeatureEveryWallLessonWasB112 } from "./compositions/feature-demos/FeatureEveryWallLessonWasB112";
import { FeatureKlientsClientCardFollowsK13 } from "./compositions/feature-demos/FeatureKlientsClientCardFollowsK13";
import { FeatureKlientsCampaignPromptsWrittenK19 } from "./compositions/feature-demos/FeatureKlientsCampaignPromptsWrittenK19";
import { FeatureKlientsBrandGuideWrittenK18 } from "./compositions/feature-demos/FeatureKlientsBrandGuideWrittenK18";
import { FeatureKlientsIdentityGateCatchesK17 } from "./compositions/feature-demos/FeatureKlientsIdentityGateCatchesK17";
import { FeatureKlientsAnalysisPicksOneK12 } from "./compositions/feature-demos/FeatureKlientsAnalysisPicksOneK12";
import { FeatureKlientGivesEveryFirmK11 } from "./compositions/feature-demos/FeatureKlientGivesEveryFirmK11";
import { FeatureHittingBackMidBonusB26 } from "./compositions/feature-demos/FeatureHittingBackMidBonusB26";
import { FeatureParentPassExpiresEvenB25 } from "./compositions/feature-demos/FeatureParentPassExpiresEvenB25";
import { FeatureTvBadgeStoppedBlinkingB24 } from "./compositions/feature-demos/FeatureTvBadgeStoppedBlinkingB24";
import { FeatureCabinetTracksWhichTermsK16 } from "./compositions/feature-demos/FeatureCabinetTracksWhichTermsK16";
import { FeaturePublicPricePageExistsK15 } from "./compositions/feature-demos/FeaturePublicPricePageExistsK15";
import { FeatureEveryPriceCabinetLeadsK14 } from "./compositions/feature-demos/FeatureEveryPriceCabinetLeadsK14";
import { FeatureWhenOneLlmPoolV12 } from "./compositions/feature-demos/FeatureWhenOneLlmPoolV12";
import { FeatureExplainerVideosStopPaddingB108 } from "./compositions/feature-demos/FeatureExplainerVideosStopPaddingB108";
import { FeatureSeventhAgentFactChecksB107 } from "./compositions/feature-demos/FeatureSeventhAgentFactChecksB107";
import { FeatureNoTwoFilmsAtB106 } from "./compositions/feature-demos/FeatureNoTwoFilmsAtB106";
import { FeatureExplainerVideosDrawRealB104 } from "./compositions/feature-demos/FeatureExplainerVideosDrawRealB104";
import { FeatureAdminCanSwitchExplainerB103 } from "./compositions/feature-demos/FeatureAdminCanSwitchExplainerB103";
import { FeatureKidsCanAskExplainerB102 } from "./compositions/feature-demos/FeatureKidsCanAskExplainerB102";
import { FeatureKidsSeeHowManyB101 } from "./compositions/feature-demos/FeatureKidsSeeHowManyB101";
import { FeatureParentsCouldntSeeBonusB23 } from "./compositions/feature-demos/FeatureParentsCouldntSeeBonusB23";
import { FeatureLettersFollowHisOwnB90 } from "./compositions/feature-demos/FeatureLettersFollowHisOwnB90";
import { FeatureTvWallWalksThroughB89 } from "./compositions/feature-demos/FeatureTvWallWalksThroughB89";
import { FeatureHomeworkPointsStraightPageB88 } from "./compositions/feature-demos/FeatureHomeworkPointsStraightPageB88";
import { FeatureElvarikasInterfaceGetsRealE04 } from "./compositions/feature-demos/FeatureElvarikasInterfaceGetsRealE04";
import { FeatureDadsRealGpsHoursB87 } from "./compositions/feature-demos/FeatureDadsRealGpsHoursB87";
import { FeatureEverySchoolSubjectDayB86 } from "./compositions/feature-demos/FeatureEverySchoolSubjectDayB86";
import { FeatureTapKioskCalendarOpensB85 } from "./compositions/feature-demos/FeatureTapKioskCalendarOpensB85";
import { FeatureFourKidsOneBankidB79 } from "./compositions/feature-demos/FeatureFourKidsOneBankidB79";
import { FeatureSpendingLimitsCheckedBeforeK39 } from "./compositions/feature-demos/FeatureSpendingLimitsCheckedBeforeK39";
import { Feature10000TokenPhotoK38 } from "./compositions/feature-demos/Feature10000TokenPhotoK38";
import { FeatureGoogleCalendarMirroredServerC04 } from "./compositions/feature-demos/FeatureGoogleCalendarMirroredServerC04";
import { FeatureFourTvZonesOneB38 } from "./compositions/feature-demos/FeatureFourTvZonesOneB38";
import { FeatureEnding6971LoopB37 } from "./compositions/feature-demos/FeatureEnding6971LoopB37";
import { FeatureOneGrammarBankFitB34 } from "./compositions/feature-demos/FeatureOneGrammarBankFitB34";
import { FeatureDictateLetterYourOwnK43 } from "./compositions/feature-demos/FeatureDictateLetterYourOwnK43";
import { FeatureTradeCardBeforeEveryK40 } from "./compositions/feature-demos/FeatureTradeCardBeforeEveryK40";
import { FeatureLiveTabWatchingEveryB33 } from "./compositions/feature-demos/FeatureLiveTabWatchingEveryB33";
import { FeatureWatchTimeListStoppedB32 } from "./compositions/feature-demos/FeatureWatchTimeListStoppedB32";
import { FeatureOneTapTvUnlockB31 } from "./compositions/feature-demos/FeatureOneTapTvUnlockB31";
import { FeatureThreeFirmsBurned43K46 } from "./compositions/feature-demos/FeatureThreeFirmsBurned43K46";
import { FeatureOneFirmSent150K45 } from "./compositions/feature-demos/FeatureOneFirmSent150K45";
import { FeatureBlockedTvStoppedAskingB125 } from "./compositions/feature-demos/FeatureBlockedTvStoppedAskingB125";
import { FeatureMathStoryProblemsStoppedB124 } from "./compositions/feature-demos/FeatureMathStoryProblemsStoppedB124";
import { FeatureBridgeRemembersFiveYearsD20 } from "./compositions/feature-demos/FeatureBridgeRemembersFiveYearsD20";

// Load Comfortaa globally — must happen at module level before any render
const { fontFamily } = loadFont();
// Re-export so components can reference if needed
export { fontFamily };

const LEGACY_PROPS = {
  videoSrc: "",
  imageSrc: "",
  voiceoverSrc: "",
  subtitles: [] as { text: string; startTime: number; endTime: number }[],
  headline: "Breaking News",
  originalVideoDurationInSeconds: 30,
  muteOriginalAudio: false,
};

const DIRECTED_PROPS = {
  scenes: [] as any[],
  voiceoverSrc: "",
  subtitles: [] as { text: string; startTime: number; endTime: number }[],
  totalDurationSeconds: 30,
};

const DAILY_SHOW_PROPS = {
  date: "",
  showTitle: "Daglig Nyhetsoppdatering",
  language: "no",
  showType: "daily" as "daily" | "custom",
  segments: [] as any[],
  voiceoverSrc: "",
  subtitles: [] as { text: string; startTime: number; endTime: number }[],
  totalDurationSeconds: 120,
  introDurationSeconds: 4,
  outroDurationSeconds: 4,
  dividerDurationSeconds: 3.5,
  accentColor: "#FF7A00",
  roundupHeadlines: [] as { text: string; category: string }[],
  roundupVoiceoverSrc: "",
  roundupDurationSeconds: 0,
  overflowCount: 0,
  overflowVoiceoverSrc: "",
  overflowDurationSeconds: 0,
  bgmSrc: "",
  bgmVolume: 0.3,
  bgmDuckVolume: 0.1,
  transitionSfxSrc: "",
};

const THUMBNAIL_PROPS = {
  date: "",
  headlines: [] as { text: string; category: string }[],
  articleCount: 0,
  accentColor: "#FF7A00",
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* ── Legacy: single-scene templates ── */}
      <Composition
        id="NewsVideoVertical"
        component={NewsVideo as React.FC}
        durationInFrames={30 * 30}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={LEGACY_PROPS}
        calculateMetadata={({ props }) => {
          const seconds = Math.max(
            (props as typeof LEGACY_PROPS).originalVideoDurationInSeconds,
            10,
          );
          return { durationInFrames: Math.ceil(seconds * 30) };
        }}
      />
      <Composition
        id="NewsVideoHorizontal"
        component={NewsVideo as React.FC}
        durationInFrames={30 * 30}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={LEGACY_PROPS}
        calculateMetadata={({ props }) => {
          const seconds = Math.max(
            (props as typeof LEGACY_PROPS).originalVideoDurationInSeconds,
            10,
          );
          return { durationInFrames: Math.ceil(seconds * 30) };
        }}
      />

      {/* ── Digest charts, one per frame, drawn and checked before the render ── */}
      <Composition
        id="ChartSheet"
        component={ChartSheet as React.FC}
        durationInFrames={CHART_STAGE.durationInFrames}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ charts: [] } as ChartSheetProps}
        calculateMetadata={({ props }) => ({
          // Freeze cannot go past the composition's end, so it is never shorter than one stage
          durationInFrames: Math.max(CHART_STAGE.durationInFrames, (props as ChartSheetProps).charts.length),
        })}
      />

      {/* ── Multi-scene: Claude-directed templates ── */}
      <Composition
        id="DirectedVertical"
        component={DirectedNewsVideo as React.FC}
        durationInFrames={30 * 30}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={DIRECTED_PROPS}
        calculateMetadata={({ props }) => {
          const seconds = Math.max(
            (props as typeof DIRECTED_PROPS).totalDurationSeconds,
            10,
          );
          return { durationInFrames: Math.ceil(seconds * 30) };
        }}
      />
      <Composition
        id="DirectedHorizontal"
        component={DirectedNewsVideo as React.FC}
        durationInFrames={30 * 30}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={DIRECTED_PROPS}
        calculateMetadata={({ props }) => {
          const seconds = Math.max(
            (props as typeof DIRECTED_PROPS).totalDurationSeconds,
            10,
          );
          return { durationInFrames: Math.ceil(seconds * 30) };
        }}
      />
      {/* ── Daily News Show ── */}
      <Composition
        id="DailyNewsShowVertical"
        component={DailyNewsShow as React.FC}
        durationInFrames={120 * 30}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={DAILY_SHOW_PROPS}
        calculateMetadata={({ props }) => {
          const seconds = Math.max(
            (props as typeof DAILY_SHOW_PROPS).totalDurationSeconds,
            10,
          );
          return { durationInFrames: Math.ceil(seconds * 30) };
        }}
      />
      <Composition
        id="DailyNewsShowHorizontal"
        component={DailyNewsShow as React.FC}
        durationInFrames={120 * 30}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={DAILY_SHOW_PROPS}
        calculateMetadata={({ props }) => {
          const seconds = Math.max(
            (props as typeof DAILY_SHOW_PROPS).totalDurationSeconds,
            10,
          );
          return { durationInFrames: Math.ceil(seconds * 30) };
        }}
      />
      {/* ── Feature schema demos (silent looping diagrams for /features) ── */}
      <Composition
        id="FeatureLLMFallback"
        component={FeatureLLMFallback}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureAgentSubmit"
        component={FeatureAgentSubmit}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureRoundRobinScraper"
        component={FeatureRoundRobinScraper}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureParticleBackground"
        component={FeatureParticleBackground}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureJobAnalyzer"
        component={FeatureJobAnalyzer}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureCoverLetter"
        component={FeatureCoverLetter}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureCvParser"
        component={FeatureCvParser}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureMetaClaw"
        component={FeatureMetaClaw}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureJobAura"
        component={FeatureJobAura}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureAutoApply"
        component={FeatureAutoApply}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureFinn2fa"
        component={FeatureFinn2fa}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureAutoRegister"
        component={FeatureAutoRegister}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeaturePreModeration"
        component={FeaturePreModeration}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureContentRewrite"
        component={FeatureContentRewrite}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureImagePrompt"
        component={FeatureImagePrompt}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureSocialTeasers"
        component={FeatureSocialTeasers}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureCommentReplies"
        component={FeatureCommentReplies}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureDupeDetection"
        component={FeatureDupeDetection}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureMultiLlm"
        component={FeatureMultiLlm}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureVideoFactory"
        component={FeatureVideoFactory}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureVideoFactoryV3"
        component={FeatureVideoFactoryV3}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSkyvernRecovery"
        component={FeatureSkyvernRecovery}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureFormMemory"
        component={FeatureFormMemory}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureNavigationGoals"
        component={FeatureNavigationGoals}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureSkyvernSliderPatch"
        component={FeatureSkyvernSliderPatch}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureFinnkodeRegex"
        component={FeatureFinnkodeRegex}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureNavPublicApi"
        component={FeatureNavPublicApi}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureLinkedinGuestApi"
        component={FeatureLinkedinGuestApi}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureCrossSourceDedupe"
        component={FeatureCrossSourceDedupe}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureVisualDirector"
        component={FeatureVisualDirector}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureDailyDigest"
        component={FeatureDailyDigest}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureAiThumbnails"
        component={FeatureAiThumbnails}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureNeuralTts"
        component={FeatureNeuralTts}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureCrossPlatformDistribution"
        component={FeatureCrossPlatformDistribution}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureLinkedinNativeUpload"
        component={FeatureLinkedinNativeUpload}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureInstagramPublishing"
        component={FeatureInstagramPublishing}
        // Voice-synced clip: length comes from the measured voiceover, not the
        // 15 s loop default. Changing the VO means recomputing this.
        durationInFrames={907}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureSocialAnalyticsDashboard"
        component={FeatureSocialAnalyticsDashboard}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureShadowDom"
        component={FeatureShadowDom}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureTelegramFirstApply"
        component={FeatureTelegramFirstApply}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureJobLinkAnalysis"
        component={FeatureJobLinkAnalysis}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureInlineButtons"
        component={FeatureInlineButtons}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureSmartConfirmation"
        component={FeatureSmartConfirmation}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureHumanInLoopForms"
        component={FeatureHumanInLoopForms}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeaturePocketJobCard"
        component={FeaturePocketJobCard}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureDashboard"
        component={FeatureDashboard}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureRaceConditionPosting"
        component={FeatureRaceConditionPosting}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureTelegramModeration"
        component={FeatureTelegramModeration}
        durationInFrames={1002}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureCreativeBuilder"
        component={FeatureCreativeBuilder}
        durationInFrames={982}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureAutonomousPublishing"
        component={FeatureAutonomousPublishing}
        durationInFrames={939}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureMtkrutoVideo"
        component={FeatureMtkrutoVideo}
        durationInFrames={874}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureSourceConsolidation"
        component={FeatureSourceConsolidation}
        durationInFrames={889}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureEdgeFunctionsCost"
        component={FeatureEdgeFunctionsCost}
        durationInFrames={815}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureCascadingImageProviders"
        component={FeatureCascadingImageProviders}
        durationInFrames={954}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureJobMap"
        component={FeatureJobMap}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureJobTable"
        component={FeatureJobTable}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureJobTableStory"
        component={FeatureJobTableStory}
        durationInFrames={1620}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureJobExports"
        component={FeatureJobExports}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureCvEditor"
        component={FeatureCvEditor}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureTrilingualUx"
        component={FeatureTrilingualUx}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureLiveDashboard"
        component={FeatureLiveDashboard}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureRlsIsolation"
        component={FeatureRlsIsolation}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureParanoidIsolation"
        component={FeatureParanoidIsolation}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureCredentialVault"
        component={FeatureCredentialVault}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureAuthBypass"
        component={FeatureAuthBypass}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureDeployWorkflow"
        component={FeatureDeployWorkflow}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureScanScheduler"
        component={FeatureScanScheduler}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureTimeoutEscape"
        component={FeatureTimeoutEscape}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureSupabaseAllInOne"
        component={FeatureSupabaseAllInOne}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureCostTransparency"
        component={FeatureCostTransparency}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureDragDropPatch"
        component={FeatureDragDropPatch}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureScheduledPublishing"
        component={FeatureScheduledPublishing}
        durationInFrames={917}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureSpamProtection"
        component={FeatureSpamProtection}
        durationInFrames={955}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureBentoGridLayout"
        component={FeatureBentoGridLayout}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureLiquidFillAnimation"
        component={FeatureLiquidFillAnimation}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureProjectGridExplosion"
        component={FeatureProjectGridExplosion}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureMobileAppUx"
        component={FeatureMobileAppUx}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureInterceptingRoutes"
        component={FeatureInterceptingRoutes}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureAdvancedSearch"
        component={FeatureAdvancedSearch}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureGlassmorphismSystem"
        component={FeatureGlassmorphismSystem}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureMultilingualSeo"
        component={FeatureMultilingualSeo}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureDynamicOgImages"
        component={FeatureDynamicOgImages}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureGtmIntegrationHub"
        component={FeatureGtmIntegrationHub}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureCookieConsent"
        component={FeatureCookieConsent}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureGithubActionsOrchestration"
        component={FeatureGithubActionsOrchestration}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureNetlifyDeploySplit"
        component={FeatureNetlifyDeploySplit}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureApiRetryLogic"
        component={FeatureApiRetryLogic}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNetlifyAutoDeploy"
        component={FeatureNetlifyAutoDeploy}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGeminiSkillGuides"
        component={FeatureGeminiSkillGuides}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureLinkedinGuestScraper"
        component={FeatureLinkedinGuestScraper}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureBilingualCoverLetters"
        component={FeatureBilingualCoverLetters}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureBotTimeoutRecovery"
        component={FeatureBotTimeoutRecovery}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGeminiFallbackRetry"
        component={FeatureGeminiFallbackRetry}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGeminiCoverLetterFallback"
        component={FeatureGeminiCoverLetterFallback}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureManualMarkAsSent"
        component={FeatureManualMarkAsSent}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureClaudeCoverLetters"
        component={FeatureClaudeCoverLetters}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGroqJobAnalysis"
        component={FeatureGroqJobAnalysis}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureClaudeSonnetSoknad"
        component={FeatureClaudeSonnetSoknad}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureLlama4MaverickAnalysis"
        component={FeatureLlama4MaverickAnalysis}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAgentWrittenCoverLetters"
        component={FeatureAgentWrittenCoverLetters}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAgentPlaywrightRouting"
        component={FeatureAgentPlaywrightRouting}
        durationInFrames={938}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureCareerTrackScoring"
        component={FeatureCareerTrackScoring}
        durationInFrames={898}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureParentsCouldntSeeBonusB23"
        component={FeatureParentsCouldntSeeBonusB23}
        durationInFrames={924}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNotificationGateUserCheck"
        component={FeatureNotificationGateUserCheck}
        durationInFrames={979}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneButtonConfirm"
        component={FeatureOneButtonConfirm}
        durationInFrames={973}
        fps={30}
        width={1280}
        height={720}
      />


      <Composition
        id="FeatureFormFillCache"
        component={FeatureFormFillCache}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTwoBotRouting"
        component={FeatureTwoBotRouting}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAtsResolverFree"
        component={FeatureAtsResolverFree}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureLetterWrittenLast"
        component={FeatureLetterWrittenLast}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureReconGatedWake"
        component={FeatureReconGatedWake}
        durationInFrames={1002}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureStaleSweep"
        component={FeatureStaleSweep}
        durationInFrames={1078}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePerSourceThreshold"
        component={FeaturePerSourceThreshold}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureDailyChain"
        component={FeatureDailyChain}
        durationInFrames={913}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureCompanyBlocklist"
        component={FeatureCompanyBlocklist}
        durationInFrames={893}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureLoginWallCheck"
        component={FeatureLoginWallCheck}
        durationInFrames={1021}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneButtonRecon"
        component={FeatureOneButtonRecon}
        durationInFrames={999}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePerPlatformConsent"
        component={FeaturePerPlatformConsent}
        durationInFrames={952}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTenTabDashboard"
        component={FeatureTenTabDashboard}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureRssTierSystem"
        component={FeatureRssTierSystem}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSkillsReorder"
        component={FeatureSkillsReorder}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTrilingualPipeline"
        component={FeatureTrilingualPipeline}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNorwayDetection"
        component={FeatureNorwayDetection}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSocialMetricsHub"
        component={FeatureSocialMetricsHub}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAiFeatureMiner"
        component={FeatureAiFeatureMiner}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureDailySocialPush"
        component={FeatureDailySocialPush}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureMiniCaseStudies"
        component={FeatureMiniCaseStudies}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGitCommitMiner"
        component={FeatureGitCommitMiner}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSocialAutoPublisher"
        component={FeatureSocialAutoPublisher}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGsapCityGrid"
        component={FeatureGsapCityGrid}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAiCommitMiner"
        component={FeatureAiCommitMiner}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSocialAutopilot"
        component={FeatureSocialAutopilot}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureDynamicSkillsMarquee"
        component={FeatureDynamicSkillsMarquee}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTimeZoneTamer"
        component={FeatureTimeZoneTamer}
        durationInFrames={1002}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureMultiRepoScanner"
        component={FeatureMultiRepoScanner}
        durationInFrames={883}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureLocalClockScheduling"
        component={FeatureLocalClockScheduling}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTraceabilityScanner"
        component={FeatureTraceabilityScanner}
        durationInFrames={891}
        fps={30}
        width={1280}
        height={720}
      />

      {/* p61 PILOT (2026-09-06): same voice and beat windows, real UI recordings inside. */}
      <Composition
        id="FeatureTraceabilityScannerLive"
        component={FeatureTraceabilityScannerLive}
        durationInFrames={891}
        fps={30}
        width={1280}
        height={720}
      />

      {/* v33 / v32 (2026-09-07): first features rendered by the factory from scratch, live UI. */}
      <Composition
        id="FeatureDemoClipsShowRealV33"
        component={FeatureDemoClipsShowRealV33}
        durationInFrames={989}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureButtonsTilesPressIntoV32"
        component={FeatureButtonsTilesPressIntoV32}
        durationInFrames={951}
        fps={30}
        width={1280}
        height={720}
      />

      {/* v40 (2026-09-18): zoom-in archetype, mint mood, live SSR-fix recordings. */}
      <Composition
        id="FeatureCrawlersSawEmptyShellV40"
        component={FeatureCrawlersSawEmptyShellV40}
        durationInFrames={959}
        fps={30}
        width={1280}
        height={720}
      />

      {/* v39 (2026-09-18): card-deck archetype, sand mood, deck absorbed into the real fix commit. */}
      <Composition
        id="FeatureLiveBadgeDrawsFlagV39"
        component={FeatureLiveBadgeDrawsFlagV39}
        durationInFrames={854}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureInstagramCaptionsGetAltV35"
        component={FeatureInstagramCaptionsGetAltV35}
        durationInFrames={949}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureDemoClipsRenderGithubV31"
        component={FeatureDemoClipsRenderGithubV31}
        durationInFrames={941}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAiFeaturePosts"
        component={FeatureAiFeaturePosts}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureMultiRepoSync"
        component={FeatureMultiRepoSync}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTelegramVideoStealth"
        component={FeatureTelegramVideoStealth}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureDualLocaleScheduling"
        component={FeatureDualLocaleScheduling}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureRepoAutoDiscovery"
        component={FeatureRepoAutoDiscovery}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureDateSpecificPublishing"
        component={FeatureDateSpecificPublishing}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGeminiClaudeCascade"
        component={FeatureGeminiClaudeCascade}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKeyPhraseCallouts"
        component={FeatureKeyPhraseCallouts}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureLinkedinTokenMonitor"
        component={FeatureLinkedinTokenMonitor}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureExponentialBackoffFetch"
        component={FeatureExponentialBackoffFetch}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureDualPlatformTokenMonitor"
        component={FeatureDualPlatformTokenMonitor}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureManualVisualDirectives"
        component={FeatureManualVisualDirectives}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureVisualEffectLibraryExpansion"
        component={FeatureVisualEffectLibraryExpansion}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureRssQualityGate"
        component={FeatureRssQualityGate}
        durationInFrames={958}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEnforcedPublishCaps"
        component={FeatureEnforcedPublishCaps}
        durationInFrames={877}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTelegramFetchOrSkip"
        component={FeatureTelegramFetchOrSkip}
        durationInFrames={986}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGeminiPreScreen"
        component={FeatureGeminiPreScreen}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOpenrouterImageBudget"
        component={FeatureOpenrouterImageBudget}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTelegramCreditStrip"
        component={FeatureTelegramCreditStrip}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePortfolioAutoDeploy"
        component={FeaturePortfolioAutoDeploy}
        durationInFrames={871}
        fps={30}
        width={1280}
        height={720}
      />

      {/* Wave B (2026-09-08): voice-synced, real UI recordings inside. */}
      <Composition
        id="FeatureLinkedinPostingsGetGradedJ74"
        component={FeatureLinkedinPostingsGetGradedJ74}
        durationInFrames={1159}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureUnmaskingLinkedinSHiddenJ73"
        component={FeatureUnmaskingLinkedinSHiddenJ73}
        durationInFrames={1086}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNightlyClipFactoryRotatesV37"
        component={FeatureNightlyClipFactoryRotatesV37}
        durationInFrames={982}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureHeadersHeroTextBurstsV36"
        component={FeatureHeadersHeroTextBurstsV36}
        durationInFrames={993}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKnowingPlatformBeforeWakingJ77"
        component={FeatureKnowingPlatformBeforeWakingJ77}
        durationInFrames={1084}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFillAgentRotatesOwnJ76"
        component={FeatureFillAgentRotatesOwnJ76}
        durationInFrames={1057}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFillAgentWakesButtonJ75"
        component={FeatureFillAgentWakesButtonJ75}
        durationInFrames={857}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNoMoreRawLinksV34"
        component={FeatureNoMoreRawLinksV34}
        durationInFrames={1024}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureRiskScoringVetoesSerialK03"
        component={FeatureRiskScoringVetoesSerialK03}
        durationInFrames={856}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePaperModeSimulatesSlippageK02"
        component={FeaturePaperModeSimulatesSlippageK02}
        durationInFrames={802}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureBotRegistersOwnJobJ72"
        component={FeatureBotRegistersOwnJobJ72}
        durationInFrames={846}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureCancelledGameStaysCalendarC06"
        component={FeatureCancelledGameStaysCalendarC06}
        durationInFrames={935}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureMeetUpAt17B54"
        component={FeatureMeetUpAt17B54}
        durationInFrames={912}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureBoundedAutoReconEndingJ71"
        component={FeatureBoundedAutoReconEndingJ71}
        durationInFrames={888}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePagesSilentLoopDoublesV29"
        component={FeaturePagesSilentLoopDoublesV29}
        durationInFrames={816}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureQuestionMarkWasBlinkingB56"
        component={FeatureQuestionMarkWasBlinkingB56}
        durationInFrames={948}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKidsReadEnglishTheyB55"
        component={FeatureKidsReadEnglishTheyB55}
        durationInFrames={1003}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNoMoreLoopingPictureV28"
        component={FeatureNoMoreLoopingPictureV28}
        durationInFrames={907}
        fps={30}
        width={1280}
        height={720}
      />

      {/* ── Thumbnail (Still) ── */}
      <Still
        id="ThumbnailHorizontal"
        component={ThumbnailHorizontal as React.FC}
        width={1280}
        height={720}
        defaultProps={THUMBNAIL_PROPS}
      />
      <Composition
        id="FeatureEightTradingAgentsShareK01"
        component={FeatureEightTradingAgentsShareK01}
        durationInFrames={933}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureKlientsLoginChecksYourK06"
        component={FeatureKlientsLoginChecksYourK06}
        durationInFrames={899}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureKlientScansBusinesssWholeK05"
        component={FeatureKlientScansBusinesssWholeK05}
        durationInFrames={997}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FeatureKlientPutsEveryLocalK04"
        component={FeatureKlientPutsEveryLocalK04}
        durationInFrames={935}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureClaudeProxyTrustsSharedG04"
        component={FeatureClaudeProxyTrustsSharedG04}
        durationInFrames={799}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureVideoDigestWentSilentV30"
        component={FeatureVideoDigestWentSilentV30}
        durationInFrames={929}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureVideoStagingRouletteKillingV27"
        component={FeatureVideoStagingRouletteKillingV27}
        durationInFrames={981}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureCardExplainsIdeaBeforeB53"
        component={FeatureCardExplainsIdeaBeforeB53}
        durationInFrames={1028}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureLiveVisitorBadgeWasV38"
        component={FeatureLiveVisitorBadgeWasV38}
        durationInFrames={905}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureWallCardStopsBeingB52"
        component={FeatureWallCardStopsBeingB52}
        durationInFrames={910}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTvWallTeachesWeeksB51"
        component={FeatureTvWallTeachesWeeksB51}
        durationInFrames={836}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTeachingLetterKidsActuallyB50"
        component={FeatureTeachingLetterKidsActuallyB50}
        durationInFrames={835}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGrammarStopsBeingTypedB49"
        component={FeatureGrammarStopsBeingTypedB49}
        durationInFrames={968}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryBotFailureSaidC05"
        component={FeatureEveryBotFailureSaidC05}
        durationInFrames={937}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAppThoughtWasTeachingB48"
        component={FeatureAppThoughtWasTeachingB48}
        durationInFrames={925}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKioskWallStopsRecitingB47"
        component={FeatureKioskWallStopsRecitingB47}
        durationInFrames={873}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAppRemembersWhatAlreadyB46"
        component={FeatureAppRemembersWhatAlreadyB46}
        durationInFrames={948}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNewLessonFormatTurnsM25"
        component={FeatureNewLessonFormatTurnsM25}
        durationInFrames={891}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureInterviewCoachRunsOwnG03"
        component={FeatureInterviewCoachRunsOwnG03}
        durationInFrames={930}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGrammarDrillsNorwegianPwaM21"
        component={FeatureGrammarDrillsNorwegianPwaM21}
        durationInFrames={911}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureMiniVitaliiNoTurnsM20"
        component={FeatureMiniVitaliiNoTurnsM20}
        durationInFrames={858}
        fps={30}
        width={1280}
        height={720}
      />


      <Composition
        id="FeatureMiniVitaliiNoUpgradesM22"
        component={FeatureMiniVitaliiNoUpgradesM22}
        durationInFrames={930}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGrammarDrillsTeachWordsM24"
        component={FeatureGrammarDrillsTeachWordsM24}
        durationInFrames={938}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNetlifyBlockedAccountOverP70"
        component={FeatureNetlifyBlockedAccountOverP70}
        durationInFrames={925}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureRunnerStoppedAskingEveryM26"
        component={FeatureRunnerStoppedAskingEveryM26}
        durationInFrames={971}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNetlifyBlockedWholeAccountJ78"
        component={FeatureNetlifyBlockedWholeAccountJ78}
        durationInFrames={962}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAndroidAppInstallsOwnG18"
        component={FeatureAndroidAppInstallsOwnG18}
        durationInFrames={858}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePlacesRoutePassesButG17"
        component={FeaturePlacesRoutePassesButG17}
        durationInFrames={982}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePlacesNightlyRouteStopG16"
        component={FeaturePlacesNightlyRouteStopG16}
        durationInFrames={941}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureHomeAgentSurvivesOwnG15"
        component={FeatureHomeAgentSurvivesOwnG15}
        durationInFrames={932}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureCopyPromptPasteOutsideM27"
        component={FeatureCopyPromptPasteOutsideM27}
        durationInFrames={929}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGuideRewritesPlacesStoryG19"
        component={FeatureGuideRewritesPlacesStoryG19}
        durationInFrames={897}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureClickProjectSeeNewestP72"
        component={FeatureClickProjectSeeNewestP72}
        durationInFrames={1022}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureProjectsWindowFinallyFillsP71"
        component={FeatureProjectsWindowFinallyFillsP71}
        durationInFrames={922}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNothingNewRoadGuideG24"
        component={FeatureNothingNewRoadGuideG24}
        durationInFrames={879}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKartverketsPlaceNamesAlongG23"
        component={FeatureKartverketsPlaceNamesAlongG23}
        durationInFrames={891}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTempoLadderNorwegianSentencesM29"
        component={FeatureTempoLadderNorwegianSentencesM29}
        durationInFrames={1000}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureRetiredAgentsGet403G25"
        component={FeatureRetiredAgentsGet403G25}
        durationInFrames={949}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneTapSignZeroB64"
        component={FeatureOneTapSignZeroB64}
        durationInFrames={855}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureUnknownFaceUsedMeanB66"
        component={FeatureUnknownFaceUsedMeanB66}
        durationInFrames={898}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneKidFinishesEveryoneB65"
        component={FeatureOneKidFinishesEveryoneB65}
        durationInFrames={828}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFirst20SecondsUsedP75"
        component={FeatureFirst20SecondsUsedP75}
        durationInFrames={972}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFirst20SecondsUsedP75Motion"
        component={FeatureFirst20SecondsUsedP75Motion}
        durationInFrames={972}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAfterTestComesBackB123"
        component={FeatureAfterTestComesBackB123}
        durationInFrames={995}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSecondBlindOpinionChatgptK37"
        component={FeatureSecondBlindOpinionChatgptK37}
        durationInFrames={937}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePrintableA4ReportTurnsD21"
        component={FeaturePrintableA4ReportTurnsD21}
        durationInFrames={824}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureRemoteControlPageParentsB122"
        component={FeatureRemoteControlPageParentsB122}
        durationInFrames={826}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryGenerationAttemptShowsK44"
        component={FeatureEveryGenerationAttemptShowsK44}
        durationInFrames={836}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsCardTabsShowK42"
        component={FeatureKlientsCardTabsShowK42}
        durationInFrames={1004}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureBeforeRedrawingAnythingCodexK41"
        component={FeatureBeforeRedrawingAnythingCodexK41}
        durationInFrames={848}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsDirectorCanReadK36"
        component={FeatureKlientsDirectorCanReadK36}
        durationInFrames={910}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsCampaignsSplitIntoK35"
        component={FeatureKlientsCampaignsSplitIntoK35}
        durationInFrames={962}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureClickingSendOneFirmK27"
        component={FeatureClickingSendOneFirmK27}
        durationInFrames={870}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsFirmCardShrinksK30"
        component={FeatureKlientsFirmCardShrinksK30}
        durationInFrames={935}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsDirectorWatchesEveryK29"
        component={FeatureKlientsDirectorWatchesEveryK29}
        durationInFrames={950}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryFirmsPublicPageK28"
        component={FeatureEveryFirmsPublicPageK28}
        durationInFrames={912}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsCampaignTextsCanK26"
        component={FeatureKlientsCampaignTextsCanK26}
        durationInFrames={952}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsFreeGiftPageK25"
        component={FeatureKlientsFreeGiftPageK25}
        durationInFrames={891}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientLetsYouPreviewK24"
        component={FeatureKlientLetsYouPreviewK24}
        durationInFrames={825}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsCampaignReviewAsksK23"
        component={FeatureKlientsCampaignReviewAsksK23}
        durationInFrames={898}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsImageReviewerJudgesK22"
        component={FeatureKlientsImageReviewerJudgesK22}
        durationInFrames={927}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsFirmCardBecomesK21"
        component={FeatureKlientsFirmCardBecomesK21}
        durationInFrames={1058}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsFullRunMakesK20"
        component={FeatureKlientsFullRunMakesK20}
        durationInFrames={931}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureChildsOwnArchiveFinishedB28"
        component={FeatureChildsOwnArchiveFinishedB28}
        durationInFrames={802}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSplitWordLearnWordB27"
        component={FeatureSplitWordLearnWordB27}
        durationInFrames={966}
        fps={30}
        width={1280}
        height={720}
      />


      <Composition
        id="FeatureGhostInterviewerCanListenG31"
        component={FeatureGhostInterviewerCanListenG31}
        durationInFrames={894}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGhostInterviewerLocksDoorG30"
        component={FeatureGhostInterviewerLocksDoorG30}
        durationInFrames={966}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureHubCrawlableListingRealV19"
        component={FeatureHubCrawlableListingRealV19}
        durationInFrames={973}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureBankedTimeResetTimeB36"
        component={FeatureBankedTimeResetTimeB36}
        durationInFrames={933}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureVerifyBeforeYouShowV21"
        component={FeatureVerifyBeforeYouShowV21}
        durationInFrames={925}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryGetsSilentLoopingV20"
        component={FeatureEveryGetsSilentLoopingV20}
        durationInFrames={861}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureLowSugarSirenFlashesD18"
        component={FeatureLowSugarSirenFlashesD18}
        durationInFrames={930}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSpareAndroidTvStickD17"
        component={FeatureSpareAndroidTvStickD17}
        durationInFrames={955}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSixthAgentEditsEveryB105"
        component={FeatureSixthAgentEditsEveryB105}
        durationInFrames={922}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTwoKidsOneRemoteB100"
        component={FeatureTwoKidsOneRemoteB100}
        durationInFrames={850}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKidAsksQuestionVoiceB99"
        component={FeatureKidAsksQuestionVoiceB99}
        durationInFrames={959}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePracticeCardUsedAskB93"
        component={FeaturePracticeCardUsedAskB93}
        durationInFrames={935}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureHomeworkStopsBeingOwnB95"
        component={FeatureHomeworkStopsBeingOwnB95}
        durationInFrames={977}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureScenesLearnWhenSkipB94"
        component={FeatureScenesLearnWhenSkipB94}
        durationInFrames={958}
        fps={30}
        width={1280}
        height={720}
      />



      <Composition
        id="FeatureSchoolLettersComeAsB83"
        component={FeatureSchoolLettersComeAsB83}
        durationInFrames={889}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGeofenceDadsPhoneClocksB82"
        component={FeatureGeofenceDadsPhoneClocksB82}
        durationInFrames={950}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureCalendarStripGrowsUpB40"
        component={FeatureCalendarStripGrowsUpB40}
        durationInFrames={852}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKiosksEmptyWeekFillsB39"
        component={FeatureKiosksEmptyWeekFillsB39}
        durationInFrames={952}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePostsGoNativeVideoV23"
        component={FeaturePostsGoNativeVideoV23}
        durationInFrames={869}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="Feature150DemoClipsRenderV22"
        component={Feature150DemoClipsRenderV22}
        durationInFrames={851}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGradesBumpThemselvesFirstB45"
        component={FeatureGradesBumpThemselvesFirstB45}
        durationInFrames={887}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNorwegianSchoolCurriculumBackboneB44"
        component={FeatureNorwegianSchoolCurriculumBackboneB44}
        durationInFrames={973}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFullPreReaderCurriculumB42"
        component={FeatureFullPreReaderCurriculumB42}
        durationInFrames={898}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureManagedDatabaseDiedBoytasksB41"
        component={FeatureManagedDatabaseDiedBoytasksB41}
        durationInFrames={961}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneVoiceCommandCreatesC07"
        component={FeatureOneVoiceCommandCreatesC07}
        durationInFrames={951}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTriedThreeTickerStylesB78"
        component={FeatureTriedThreeTickerStylesB78}
        durationInFrames={886}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryParentOverrideExpiresB76"
        component={FeatureEveryParentOverrideExpiresB76}
        durationInFrames={951}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureArtemsBloodSugarRidesB75"
        component={FeatureArtemsBloodSugarRidesB75}
        durationInFrames={889}
        fps={30}
        width={1280}
        height={720}
      />



      <Composition
        id="FeatureTechnicalAlarmsGoTheirP81"
        component={FeatureTechnicalAlarmsGoTheirP81}
        durationInFrames={958}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureBlogNewsRewritesRunP80"
        component={FeatureBlogNewsRewritesRunP80}
        durationInFrames={890}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneSentenceFlashPlaysG08"
        component={FeatureOneSentenceFlashPlaysG08}
        durationInFrames={977}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureStopCarLongEnoughG09"
        component={FeatureStopCarLongEnoughG09}
        durationInFrames={899}
        fps={30}
        width={1280}
        height={720}
      />


      <Composition
        id="FeatureElvarikaLeftManagedSupabaseE01"
        component={FeatureElvarikaLeftManagedSupabaseE01}
        durationInFrames={964}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNorwegianNamesInsideUkrainianG10"
        component={FeatureNorwegianNamesInsideUkrainianG10}
        durationInFrames={987}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryDemoVideoGetsD02"
        component={FeatureEveryDemoVideoGetsD02}
        durationInFrames={873}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFamilyGuardKnowsWhichG14"
        component={FeatureFamilyGuardKnowsWhichG14}
        durationInFrames={811}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryStorySaysHouseG22"
        component={FeatureEveryStorySaysHouseG22}
        durationInFrames={963}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureMuseumArchivesAlongRouteG21"
        component={FeatureMuseumArchivesAlongRouteG21}
        durationInFrames={932}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFarm500MetersOffG20"
        component={FeatureFarm500MetersOffG20}
        durationInFrames={950}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneCatalog23EffectsP73"
        component={FeatureOneCatalog23EffectsP73}
        durationInFrames={997}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneShowUsedSameP74"
        component={FeatureOneShowUsedSameP74}
        durationInFrames={925}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOnlyAppsCountAsB69"
        component={FeatureOnlyAppsCountAsB69}
        durationInFrames={897}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGeminiOutageBlankedOutP78"
        component={FeatureGeminiOutageBlankedOutP78}
        durationInFrames={871}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNewsImagesWereSecretlyP77"
        component={FeatureNewsImagesWereSecretlyP77}
        durationInFrames={797}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureArtemsInsulinCalculatorRemembersD04"
        component={FeatureArtemsInsulinCalculatorRemembersD04}
        durationInFrames={954}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryFoodArtemsGameD08"
        component={FeatureEveryFoodArtemsGameD08}
        durationInFrames={821}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFiveNewMiniLessonsD07"
        component={FeatureFiveNewMiniLessonsD07}
        durationInFrames={880}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureCalculatorRefusesDoseUntilD09"
        component={FeatureCalculatorRefusesDoseUntilD09}
        durationInFrames={866}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureProductNamesWereNorwegianD13"
        component={FeatureProductNamesWereNorwegianD13}
        durationInFrames={894}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureDoseCalculatorWasThreeD12"
        component={FeatureDoseCalculatorWasThreeD12}
        durationInFrames={879}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryNumberDoseCalculatorD11"
        component={FeatureEveryNumberDoseCalculatorD11}
        durationInFrames={927}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAndroidAppNoLongerD10"
        component={FeatureAndroidAppNoLongerD10}
        durationInFrames={793}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNovorapidButtonAsksWhatD06"
        component={FeatureNovorapidButtonAsksWhatD06}
        durationInFrames={899}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureRealHovorkaModelTurnsD03"
        component={FeatureRealHovorkaModelTurnsD03}
        durationInFrames={873}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureDemoClipsGetDigestsP76"
        component={FeatureDemoClipsGetDigestsP76}
        durationInFrames={950}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureVacationModeKidsKeepB70"
        component={FeatureVacationModeKidsKeepB70}
        durationInFrames={1003}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureInsteadWaitingCameraKioskB68"
        component={FeatureInsteadWaitingCameraKioskB68}
        durationInFrames={872}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureParentsPhoneUnlocksYoutubeB71"
        component={FeatureParentsPhoneUnlocksYoutubeB71}
        durationInFrames={898}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureChildNoDailyTasksB67"
        component={FeatureChildNoDailyTasksB67}
        durationInFrames={935}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNoRecordingAppSpeaksB63"
        component={FeatureNoRecordingAppSpeaksB63}
        durationInFrames={850}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFamilyLinkKilledChromeB62"
        component={FeatureFamilyLinkKilledChromeB62}
        durationInFrames={805}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureRealSettingsScreenBuiltB61"
        component={FeatureRealSettingsScreenBuiltB61}
        durationInFrames={938}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAutoUpdateActuallyInstallsB60"
        component={FeatureAutoUpdateActuallyInstallsB60}
        durationInFrames={1020}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureCallsRingThroughVoiceB59"
        component={FeatureCallsRingThroughVoiceB59}
        durationInFrames={903}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureHoldPillSecondPlayerM28"
        component={FeatureHoldPillSecondPlayerM28}
        durationInFrames={811}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneTapAnywhereBlocksG13"
        component={FeatureOneTapAnywhereBlocksG13}
        durationInFrames={904}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureStickGuardCameraSnapshotsB58"
        component={FeatureStickGuardCameraSnapshotsB58}
        durationInFrames={953}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureMissedEndStoryGuideG12"
        component={FeatureMissedEndStoryGuideG12}
        durationInFrames={942}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureWhenRoadGoesQuietG11"
        component={FeatureWhenRoadGoesQuietG11}
        durationInFrames={1006}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneVpsRunnerReplacedE03"
        component={FeatureOneVpsRunnerReplacedE03}
        durationInFrames={973}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureElvarikaRealAndroidAppE02"
        component={FeatureElvarikaRealAndroidAppE02}
        durationInFrames={994}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAnyPhoneBecomesDrawingB57"
        component={FeatureAnyPhoneBecomesDrawingB57}
        durationInFrames={873}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTopicLessonsFollowCoverageM23"
        component={FeatureTopicLessonsFollowCoverageM23}
        durationInFrames={901}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAppKeepsNarratingEvenG07"
        component={FeatureAppKeepsNarratingEvenG07}
        durationInFrames={1057}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryStreetNameBecomesG06"
        component={FeatureEveryStreetNameBecomesG06}
        durationInFrames={908}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneButtonShutsYoutubeB73"
        component={FeatureOneButtonShutsYoutubeB73}
        durationInFrames={900}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKidReflashedTvAppB72"
        component={FeatureKidReflashedTvAppB72}
        durationInFrames={920}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSugarHubCanFixD15"
        component={FeatureSugarHubCanFixD15}
        durationInFrames={936}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNewSugarHubFinallyD14"
        component={FeatureNewSugarHubFinallyD14}
        durationInFrames={972}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKiosksSugarBadgeJustD16"
        component={FeatureKiosksSugarBadgeJustD16}
        durationInFrames={883}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureArtemsSugarChartMovesB77"
        component={FeatureArtemsSugarChartMovesB77}
        durationInFrames={868}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureVideoDigestWritesItselfV26"
        component={FeatureVideoDigestWritesItselfV26}
        durationInFrames={946}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="Feature10ClipsGoDarkV25"
        component={Feature10ClipsGoDarkV25}
        durationInFrames={874}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureBersFourKidsFinallyB74"
        component={FeatureBersFourKidsFinallyB74}
        durationInFrames={999}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureBlogWriterHasMemoryP79"
        component={FeatureBlogWriterHasMemoryP79}
        durationInFrames={878}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFamilyDnsGuardKeepsG27"
        component={FeatureFamilyDnsGuardKeepsG27}
        durationInFrames={902}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureCalendarBotLearnedNorwegianC08"
        component={FeatureCalendarBotLearnedNorwegianC08}
        durationInFrames={904}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureRotatedMacAddressUsedG26"
        component={FeatureRotatedMacAddressUsedG26}
        durationInFrames={871}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGuideVitaliiNoTurnsG05"
        component={FeatureGuideVitaliiNoTurnsG05}
        durationInFrames={927}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSecondVisualLanguageDemosV24"
        component={FeatureSecondVisualLanguageDemosV24}
        durationInFrames={990}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSandboxWhereNothingCountsB43"
        component={FeatureSandboxWhereNothingCountsB43}
        durationInFrames={931}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePointCameraAtTextbookB81"
        component={FeaturePointCameraAtTextbookB81}
        durationInFrames={883}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKioskScreenStopsGuessingB80"
        component={FeatureKioskScreenStopsGuessingB80}
        durationInFrames={992}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePeSwimmingDaysLoseB84"
        component={FeaturePeSwimmingDaysLoseB84}
        durationInFrames={821}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureElvarikasBackendRefillsCreditsE06"
        component={FeatureElvarikasBackendRefillsCreditsE06}
        durationInFrames={831}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneAudioPlayerFollowsE05"
        component={FeatureOneAudioPlayerFollowsE05}
        durationInFrames={906}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTvWallGetsOptB92"
        component={FeatureTvWallGetsOptB92}
        durationInFrames={936}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureHeadlessClaudeDirectsTvB91"
        component={FeatureHeadlessClaudeDirectsTvB91}
        durationInFrames={808}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureBlindViewerChecksEveryB98"
        component={FeatureBlindViewerChecksEveryB98}
        durationInFrames={931}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNineNewTeachingEffectsB97"
        component={FeatureNineNewTeachingEffectsB97}
        durationInFrames={871}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFiveNewLessonCardsB96"
        component={FeatureFiveNewLessonCardsB96}
        durationInFrames={814}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFourSecondCrashesWipedB111"
        component={FeatureFourSecondCrashesWipedB111}
        durationInFrames={901}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTimesUpUsedThrowB110"
        component={FeatureTimesUpUsedThrowB110}
        durationInFrames={916}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureLessonCardsStopFakingB109"
        component={FeatureLessonCardsStopFakingB109}
        durationInFrames={978}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryStageUsedGuessB114"
        component={FeatureEveryStageUsedGuessB114}
        durationInFrames={933}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFilmingLiveSiteInsteadD01"
        component={FeatureFilmingLiveSiteInsteadD01}
        durationInFrames={914}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNoMoreGoogleRoundG29"
        component={FeatureNoMoreGoogleRoundG29}
        durationInFrames={938}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGhostInterviewerInstallsLikeG28"
        component={FeatureGhostInterviewerInstallsLikeG28}
        durationInFrames={893}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNightRunnerWritesMathB117"
        component={FeatureNightRunnerWritesMathB117}
        durationInFrames={1078}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsMapUsedBeK07"
        component={FeatureKlientsMapUsedBeK07}
        durationInFrames={913}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTvClockUsedShowD19"
        component={FeatureTvClockUsedShowD19}
        durationInFrames={897}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAfterCrownedEmojiStoodB118"
        component={FeatureAfterCrownedEmojiStoodB118}
        durationInFrames={971}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryInterviewSessionLeavesG32"
        component={FeatureEveryInterviewSessionLeavesG32}
        durationInFrames={860}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGuitarThatsReallyPlayedB116"
        component={FeatureGuitarThatsReallyPlayedB116}
        durationInFrames={919}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureForgotClockOutFixB115"
        component={FeatureForgotClockOutFixB115}
        durationInFrames={958}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureWorkAheadWatchUninterruptedB35"
        component={FeatureWorkAheadWatchUninterruptedB35}
        durationInFrames={920}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureRightsCleanAiRollV18"
        component={FeatureRightsCleanAiRollV18}
        durationInFrames={912}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsAgentsGradeEveryK10"
        component={FeatureKlientsAgentsGradeEveryK10}
        durationInFrames={954}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientKeepsLast10K09"
        component={FeatureKlientKeepsLast10K09}
        durationInFrames={955}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryColumnKlientsBusinessK08"
        component={FeatureEveryColumnKlientsBusinessK08}
        durationInFrames={911}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureHoldAnswerListeningGateB30"
        component={FeatureHoldAnswerListeningGateB30}
        durationInFrames={973}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTwoPhonesPlayBattleshipB120"
        component={FeatureTwoPhonesPlayBattleshipB120}
        durationInFrames={945}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKiosksBoardLearned000B119"
        component={FeatureKiosksBoardLearned000B119}
        durationInFrames={1042}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureCheckerUsedRunAfterB113"
        component={FeatureCheckerUsedRunAfterB113}
        durationInFrames={844}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNewListenButtonTurnsB121"
        component={FeatureNewListenButtonTurnsB121}
        durationInFrames={946}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryWallLessonWasB112"
        component={FeatureEveryWallLessonWasB112}
        durationInFrames={926}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsClientCardFollowsK13"
        component={FeatureKlientsClientCardFollowsK13}
        durationInFrames={961}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsCampaignPromptsWrittenK19"
        component={FeatureKlientsCampaignPromptsWrittenK19}
        durationInFrames={905}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsBrandGuideWrittenK18"
        component={FeatureKlientsBrandGuideWrittenK18}
        durationInFrames={862}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsIdentityGateCatchesK17"
        component={FeatureKlientsIdentityGateCatchesK17}
        durationInFrames={834}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientsAnalysisPicksOneK12"
        component={FeatureKlientsAnalysisPicksOneK12}
        durationInFrames={1034}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientGivesEveryFirmK11"
        component={FeatureKlientGivesEveryFirmK11}
        durationInFrames={959}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureHittingBackMidBonusB26"
        component={FeatureHittingBackMidBonusB26}
        durationInFrames={994}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureParentPassExpiresEvenB25"
        component={FeatureParentPassExpiresEvenB25}
        durationInFrames={986}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTvBadgeStoppedBlinkingB24"
        component={FeatureTvBadgeStoppedBlinkingB24}
        durationInFrames={925}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureCabinetTracksWhichTermsK16"
        component={FeatureCabinetTracksWhichTermsK16}
        durationInFrames={1028}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeaturePublicPricePageExistsK15"
        component={FeaturePublicPricePageExistsK15}
        durationInFrames={915}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEveryPriceCabinetLeadsK14"
        component={FeatureEveryPriceCabinetLeadsK14}
        durationInFrames={901}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureWhenOneLlmPoolV12"
        component={FeatureWhenOneLlmPoolV12}
        durationInFrames={1004}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureExplainerVideosStopPaddingB108"
        component={FeatureExplainerVideosStopPaddingB108}
        durationInFrames={889}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSeventhAgentFactChecksB107"
        component={FeatureSeventhAgentFactChecksB107}
        durationInFrames={852}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureNoTwoFilmsAtB106"
        component={FeatureNoTwoFilmsAtB106}
        durationInFrames={870}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureExplainerVideosDrawRealB104"
        component={FeatureExplainerVideosDrawRealB104}
        durationInFrames={957}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureAdminCanSwitchExplainerB103"
        component={FeatureAdminCanSwitchExplainerB103}
        durationInFrames={964}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKidsCanAskExplainerB102"
        component={FeatureKidsCanAskExplainerB102}
        durationInFrames={901}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKidsSeeHowManyB101"
        component={FeatureKidsSeeHowManyB101}
        durationInFrames={810}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureLettersFollowHisOwnB90"
        component={FeatureLettersFollowHisOwnB90}
        durationInFrames={968}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTvWallWalksThroughB89"
        component={FeatureTvWallWalksThroughB89}
        durationInFrames={935}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureHomeworkPointsStraightPageB88"
        component={FeatureHomeworkPointsStraightPageB88}
        durationInFrames={1074}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureElvarikasInterfaceGetsRealE04"
        component={FeatureElvarikasInterfaceGetsRealE04}
        durationInFrames={1011}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureDadsRealGpsHoursB87"
        component={FeatureDadsRealGpsHoursB87}
        durationInFrames={957}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEverySchoolSubjectDayB86"
        component={FeatureEverySchoolSubjectDayB86}
        durationInFrames={863}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTapKioskCalendarOpensB85"
        component={FeatureTapKioskCalendarOpensB85}
        durationInFrames={913}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFourKidsOneBankidB79"
        component={FeatureFourKidsOneBankidB79}
        durationInFrames={968}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureSpendingLimitsCheckedBeforeK39"
        component={FeatureSpendingLimitsCheckedBeforeK39}
        durationInFrames={1033}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientLetsYouParkK33"
        component={FeatureKlientLetsYouParkK33}
        durationInFrames={892}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureKlientCanActuallySendK32"
        component={FeatureKlientCanActuallySendK32}
        durationInFrames={872}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="Feature10000TokenPhotoK38"
        component={Feature10000TokenPhotoK38}
        durationInFrames={951}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureGoogleCalendarMirroredServerC04"
        component={FeatureGoogleCalendarMirroredServerC04}
        durationInFrames={933}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureFourTvZonesOneB38"
        component={FeatureFourTvZonesOneB38}
        durationInFrames={881}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureEnding6971LoopB37"
        component={FeatureEnding6971LoopB37}
        durationInFrames={1043}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneGrammarBankFitB34"
        component={FeatureOneGrammarBankFitB34}
        durationInFrames={900}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureDictateLetterYourOwnK43"
        component={FeatureDictateLetterYourOwnK43}
        durationInFrames={889}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureTradeCardBeforeEveryK40"
        component={FeatureTradeCardBeforeEveryK40}
        durationInFrames={952}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureLiveTabWatchingEveryB33"
        component={FeatureLiveTabWatchingEveryB33}
        durationInFrames={861}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureWatchTimeListStoppedB32"
        component={FeatureWatchTimeListStoppedB32}
        durationInFrames={954}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneTapTvUnlockB31"
        component={FeatureOneTapTvUnlockB31}
        durationInFrames={854}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureThreeFirmsBurned43K46"
        component={FeatureThreeFirmsBurned43K46}
        durationInFrames={966}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureOneFirmSent150K45"
        component={FeatureOneFirmSent150K45}
        durationInFrames={991}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureBlockedTvStoppedAskingB125"
        component={FeatureBlockedTvStoppedAskingB125}
        durationInFrames={845}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureMathStoryProblemsStoppedB124"
        component={FeatureMathStoryProblemsStoppedB124}
        durationInFrames={963}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="FeatureBridgeRemembersFiveYearsD20"
        component={FeatureBridgeRemembersFiveYearsD20}
        durationInFrames={990}
        fps={30}
        width={1280}
        height={720}
      />

    </>
  );
};
