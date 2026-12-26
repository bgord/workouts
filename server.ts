import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { Hono } from "hono";
import { HTTP } from "+app";
import * as Exercises from "+exercises";
import type * as infra from "+infra";
import { languages } from "+languages";
import * as Measurements from "+measurements";
import * as Preferences from "+preferences";
import * as Statistics from "+statistics";
import type { BootstrapType } from "+infra/bootstrap";
import { host, localhost } from "+infra/config";

export function createServer({ Env, Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  const WeakETagExtractor = new bg.WeakETagExtractorHonoMiddleware({
    strategy: new bg.WeakETagExtractorHeaderStrategy(),
  });
  const CacheRepository = new bg.CacheRepositoryInMemoryAdapter({ type: "infinite" }, deps);
  const CacheResolver = new bg.CacheResolverReadThroughStrategy({ CacheRepository });

  const redactor = new bg.RedactorErrorStackHide();

  const OneRepEstimator = new Statistics.Services.OneRepEstimatorEpley();

  const origin = [localhost, host];

  const server = new Hono<infra.Config>()
    .basePath("/api")
    .use(
      ...bg.SetupHono.essentials(
        {
          csrf: { origin },
          cors: { origin },
          httpLogger: {
            skip: [
              "/api/translations",
              "/api/profile-avatar/get",
              "/api/auth/get-session",
              new URLPattern({ pathname: "/api/auth/reset-password/:token" }),
            ],
          },
          I18n: { languages, strategies: [new bg.LanguageDetectorCookieStrategy("language")] },
        },
        { ...Adapters.System, ...Tools, CacheResolver },
      ),
      WeakETagExtractor.handle(),
    )
    .use(Tools.ShieldSecurity.handle());

  // Exercises =============
  const exercises = new Hono<infra.Config>();

  exercises.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  exercises.get("/list", bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseList(Adapters.Exercises)));
  exercises.post(
    "/add",
    Tools.ShieldCaptcha.handle(),
    Tools.ShieldRateLimit.handle(),
    new bg.FileUploaderHonoMiddleware(
      {
        field: "file",
        maxSize: Exercises.VO.ExerciseImage.MaxSize,
        MimeRegistry: Exercises.VO.ExerciseImage.MimeRegistry,
      },
      { FileTypeDetector: new bg.FileTypeDetectorMagicBytesStrategy() },
    ).handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseAdd(deps)),
  );
  exercises.get("/:exerciseId", bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseGet(Adapters.Exercises)));
  exercises.delete(
    "/:exerciseId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseDelete(deps)),
  );
  exercises.patch(
    "/:exerciseId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseUpdate(deps)),
  );
  exercises.patch(
    "/:exerciseId/image",
    Tools.ShieldCaptcha.handle(),
    Tools.ShieldRateLimit.handle(),
    new bg.FileUploaderHonoMiddleware(
      {
        field: "file",
        maxSize: Exercises.VO.ExerciseImage.MaxSize,
        MimeRegistry: Exercises.VO.ExerciseImage.MimeRegistry,
      },
      { FileTypeDetector: new bg.FileTypeDetectorMagicBytesStrategy() },
    ).handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseImageChange(deps)),
  );
  exercises.get("/:exerciseId/image", bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseImageGet(deps)));
  exercises.patch(
    "/:exerciseId/load-step",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseLoadStepSet(deps)),
  );

  exercises.get(
    "/category/list",
    bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseCategoryList(Adapters.Exercises)),
  );
  exercises.post(
    "/category",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseCategoryAdd(deps)),
  );
  exercises.patch(
    "/category/:exerciseCategoryId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseCategoryRename(deps)),
  );
  exercises.delete(
    "/category/:exerciseCategoryId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseCategoryDelete(deps)),
  );
  exercises.post(
    "/category/assign",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseAssignCategory(deps)),
  );
  exercises.post(
    "/category/role-set",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseCategoryRoleSet(deps)),
  );
  exercises.post(
    "/category/unassign",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Exercises.ExerciseUnassignCategory(deps)),
  );

  server.route("/exercises", exercises);

  // Plans =================
  const plans = new Hono<infra.Config>();

  plans.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  plans.get("/list", bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanList(Adapters.Plans)));
  plans.get(
    "/exercise-catalog",
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanExerciseCatalog(Adapters.Plans)),
  );
  plans.get("/:planId", bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanGet(Adapters.Plans)));
  plans.query("/:planId/history", bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanHistoryGet(Adapters.Plans)));
  plans.post(
    "/create",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanCreate(deps)),
  );
  plans.post(
    "/:planId/section",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionCreate(deps)),
  );
  plans.post(
    "/:planId/section/:planSectionId/rename",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionRename(deps)),
  );
  plans.patch(
    "/:planId/section/:planSectionId/warmup",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionWarmupSet(deps)),
  );
  plans.patch(
    "/:planId/section/:planSectionId/cooldown",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionCooldownSet(deps)),
  );
  plans.delete(
    "/:planId/section/:planSectionId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionRemove(deps)),
  );
  plans.post(
    "/:planId/section/:planSectionId/movement",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionMovementAdd(deps)),
  );
  plans.post(
    "/:planId/section/:planSectionId/movement/:movementId/rename",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionMovementRename(deps)),
  );
  plans.patch(
    "/:planId/section/:planSectionId/movement/:movementId/position",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionMovementMove(deps)),
  );
  plans.delete(
    "/:planId/section/:planSectionId/movement/:movementId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionMovementRemove(deps)),
  );
  plans.post(
    "/:planId/section/:planSectionId/movement/:movementId/exercise-instruction",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionMovementExerciseInstructionAdd(deps)),
  );
  plans.patch(
    "/:planId/section/:planSectionId/movement/:movementId/exercise-instruction/:exerciseInstructionId/position",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionMovementExerciseInstructionMove(deps)),
  );
  plans.post(
    "/:planId/section/:planSectionId/exercise-instruction",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionExerciseInstructionAdd(deps)),
  );
  plans.patch(
    "/:planId/section/:planSectionId/exercise-instruction/:exerciseInstructionId/position",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionExerciseInstructionMove(deps)),
  );
  plans.patch(
    "/:planId/section/:planSectionId/exercise-instruction/:exerciseInstructionId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionExerciseInstructionUpdate(deps)),
  );
  plans.delete(
    "/:planId/section/:planSectionId/exercise-instruction/:exerciseInstructionId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanSectionExerciseInstructionRemove(deps)),
  );
  plans.post(
    "/:planId/archive",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanArchive(deps)),
  );
  plans.post(
    "/:planId/finalize",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanFinalize(deps)),
  );
  plans.post(
    "/:planId/restore",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanRestore(deps)),
  );
  plans.delete(
    "/:planId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanRemove(deps)),
  );
  plans.post(
    "/:planId/editing/enable",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanEditingEnable(deps)),
  );
  plans.post(
    "/:planId/rename",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanRename(deps)),
  );
  plans.patch(
    "/:planId/description",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Plans.PlanDescriptionSet(deps)),
  );

  server.route("/plans", plans);

  // Dashboard ==============
  const dashboard = new Hono<infra.Config>();

  dashboard.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  dashboard.get(
    "/",
    bg.EndpointHonoAdapter.adapt(
      HTTP.Dashboard.DashboardGet({ ...deps, ...Adapters.Workouts, ...Adapters.Measurements }),
    ),
  );

  server.route("/dashboard", dashboard);

  // Statistics =============
  const statistics = new Hono<infra.Config>();

  statistics.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  statistics.get(
    "/exercises/:exerciseId/performances",
    bg.EndpointHonoAdapter.adapt(
      HTTP.Statistics.ExercisePerformancesGet({
        ExercisePerformanceCalculator: new Statistics.Services.ExercisePerformanceCalculator({
          OneRepEstimator,
          ListExercisePerformancesOHQ: Adapters.Workouts.ListExercisePerformancesQuery,
        }),
      }),
    ),
  );

  server.route("/statistics", statistics);

  // Workouts =================
  const workouts = new Hono<infra.Config>();

  workouts.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  workouts.query(
    "/list",
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutList({ ...deps, ...Adapters.Workouts })),
  );
  workouts.get(
    "/export",
    Tools.ShieldRateLimit.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutExport({ ...deps, ...Adapters.Workouts })),
  );
  workouts.get("/:workoutId", bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutGet(Adapters.Workouts)));
  workouts.post(
    "/create",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutCreate(deps)),
  );
  workouts.patch(
    "/:workoutId/exercise/:workoutExerciseId/target",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutExerciseSetTarget(deps)),
  );
  workouts.patch(
    "/:workoutId/start",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutStart(deps)),
  );
  workouts.post(
    "/:workoutId/exercise",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutExerciseAdd(deps)),
  );
  workouts.delete(
    "/:workoutId/exercise/:workoutExerciseId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutExerciseRemove(deps)),
  );
  workouts.patch(
    "/:workoutId/exercise/:workoutExerciseId/position",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutExerciseMove(deps)),
  );
  workouts.delete(
    "/:workoutId/exercise/:workoutExerciseId/set/:loggedSetId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutSetRemove(deps)),
  );
  workouts.patch(
    "/:workoutId/exercise/:workoutExerciseId/set/:loggedSetId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutSetCorrect(deps)),
  );
  workouts.post(
    "/:workoutId/exercise/:workoutExerciseId/set",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutSetLog(deps)),
  );
  workouts.patch(
    "/:workoutId/complete",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutComplete(deps)),
  );
  workouts.delete(
    "/:workoutId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutDiscard(deps)),
  );
  workouts.patch(
    "/:workoutId/note",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutNoteSet(deps)),
  );
  workouts.patch(
    "/:workoutId/scheduled-for",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Workouts.WorkoutReschedule(deps)),
  );

  server.route("/workouts", workouts);

  // Body weight =================
  const measurements = new Hono<infra.Config>();

  measurements.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  // Body parts =================
  measurements.query(
    "/body-part/list",
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyPartList(Adapters.Measurements)),
  );
  measurements.get(
    "/body-part/export",
    Tools.ShieldRateLimit.handle(),
    bg.EndpointHonoAdapter.adapt(
      HTTP.Measurements.BodyPartMeasurementExport({ ...deps, ...Adapters.Measurements }),
    ),
  );
  measurements.get(
    "/body-part/import/template",
    Tools.ShieldRateLimit.handle(),
    bg.EndpointHonoAdapter.adapt(
      HTTP.Measurements.BodyPartMeasurementImportTemplate({ ...deps, ...Adapters.Measurements }),
    ),
  );
  measurements.post(
    "/body-part/import",
    Tools.ShieldCaptcha.handle(),
    Tools.ShieldRateLimit.handle(),
    new bg.FileUploaderHonoMiddleware(
      {
        field: "file",
        maxSize: Measurements.VO.BodyPartMeasurementImport.MaxSize,
        MimeRegistry: Measurements.VO.BodyPartMeasurementImport.MimeRegistry,
      },
      { FileTypeDetector: new bg.FileTypeDetectorTextStrategy(tools.Mimes.csv.mime) },
    ).handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyPartMeasurementImport(deps)),
  );
  measurements.post(
    "/body-part",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyPartDefine(deps)),
  );
  measurements.patch(
    "/body-part/:bodyPartId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyPartRename(deps)),
  );
  measurements.patch(
    "/body-part/:bodyPartId/description",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyPartDescriptionSet(deps)),
  );
  measurements.delete(
    "/body-part/:bodyPartId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyPartDelete(deps)),
  );
  measurements.post(
    "/body-part/:bodyPartId/measure",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyPartMeasure(deps)),
  );
  measurements.patch(
    "/body-part/measurement/:bodyPartMeasurementId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyPartMeasurementCorrect(deps)),
  );
  measurements.delete(
    "/body-part/measurement/:bodyPartMeasurementId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyPartMeasurementRemove(deps)),
  );
  // Body weight =================
  measurements.query(
    "/body-weight/list",
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyWeightMeasurementList(Adapters.Measurements)),
  );
  measurements.query(
    "/body-weight/chart",
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyWeightChartGet(Adapters.Measurements)),
  );
  measurements.get(
    "/body-weight/export",
    Tools.ShieldRateLimit.handle(),
    bg.EndpointHonoAdapter.adapt(
      HTTP.Measurements.BodyWeightMeasurementExport({ ...deps, ...Adapters.Measurements }),
    ),
  );
  measurements.post(
    "/body-weight/import",
    Tools.ShieldCaptcha.handle(),
    Tools.ShieldRateLimit.handle(),
    new bg.FileUploaderHonoMiddleware(
      {
        field: "file",
        maxSize: Measurements.VO.BodyWeightMeasurementImport.MaxSize,
        MimeRegistry: Measurements.VO.BodyWeightMeasurementImport.MimeRegistry,
      },
      { FileTypeDetector: new bg.FileTypeDetectorTextStrategy(tools.Mimes.csv.mime) },
    ).handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyWeightMeasurementImport(deps)),
  );
  measurements.post(
    "/body-weight/measure",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyWeightMeasure(deps)),
  );
  measurements.patch(
    "/body-weight/measurement/:bodyWeightMeasurementId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyWeightMeasurementCorrect(deps)),
  );
  measurements.delete(
    "/body-weight/measurement/:bodyWeightMeasurementId",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyWeightMeasurementRemove(deps)),
  );

  measurements.post(
    "/body-weight/measurement/:bodyWeightMeasurementId/reference",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.BodyWeightReferenceSet(deps)),
  );

  measurements.query(
    "/daily-steps/chart",
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.DailyStepsChartGet(Adapters.Measurements)),
  );
  measurements.get(
    "/daily-steps/export",
    Tools.ShieldRateLimit.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.DailyStepsExport({ ...deps, ...Adapters.Measurements })),
  );
  measurements.query(
    "/daily-steps/list",
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.DailyStepsList(Adapters.Measurements)),
  );
  measurements.post(
    "/daily-steps/import",
    Tools.ShieldCaptcha.handle(),
    Tools.ShieldRateLimit.handle(),
    new bg.FileUploaderHonoMiddleware(
      {
        field: "file",
        maxSize: Measurements.VO.DailyStepsImport.MaxSize,
        MimeRegistry: Measurements.VO.DailyStepsImport.MimeRegistry,
      },
      { FileTypeDetector: new bg.FileTypeDetectorTextStrategy(tools.Mimes.csv.mime) },
    ).handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.DailyStepsImport(deps)),
  );
  measurements.post(
    "/daily-steps/record",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.DailyStepsRecord(deps)),
  );
  measurements.post(
    "/daily-steps/goal",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.DailyStepsGoalSet(deps)),
  );
  measurements.delete(
    "/daily-steps/:day",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Measurements.DailyStepsRemove(deps)),
  );

  server.route("/measurements", measurements);

  // Probes =================
  server.get("/liveness", ...new bg.LivenessHonoHandler().handle());
  server.get(
    "/readiness",
    Tools.ShieldRateLimit.handle(),
    Tools.ShieldTimeout.handle(),
    ...new bg.ReadinessHonoHandler({ prerequisites: Tools.Prerequisites.readiness, redactor }).handle(),
  );
  server.get(
    "/healthcheck",
    Tools.ShieldBasicAuth.handle(),
    Tools.ShieldRateLimit.handle(),
    Tools.ShieldTimeout.handle(),
    ...new bg.HealthcheckHonoHandler(
      {
        Env: Env.type,
        prerequisites: [...Tools.Prerequisites.healthcheck, ...Tools.Prerequisites.runtime],
        redactor,
      },
      {
        ...Adapters.System,
        ...Tools,
        LoggerStatsProvider: Adapters.System.Logger,
        RuntimeStatsProvider: new bg.RuntimeStatsProviderSystemAdapter(Adapters.System),
      },
    ).handle(),
  );
  // =============================

  //Translations =================
  server.get("/translations", ...new bg.TranslationsHonoHandler(languages, Tools).handle());
  // =============================

  //Preferences =================
  server.post(
    "/preferences/user-language/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(bg.Preferences.HTTP.UpdateUserLanguage(deps)),
  );
  server.get(
    "/preferences/weekly-summary/get",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(
      bg.Preferences.HTTP.GetPreference(Preferences.VO.WeeklySummaryPreference, Adapters.Preferences),
    ),
  );
  server.post(
    "/preferences/weekly-summary/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(
      bg.Preferences.HTTP.UpdatePreference(Preferences.VO.WeeklySummaryPreference, deps),
    ),
  );
  server.post(
    "/preferences/profile-avatar/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    new bg.FileUploaderHonoMiddleware(
      {
        field: "file",
        maxSize: Preferences.VO.ProfileAvatar.MaxSize,
        MimeRegistry: Preferences.VO.ProfileAvatar.MimeRegistry,
      },
      { FileTypeDetector: new bg.FileTypeDetectorMagicBytesStrategy() },
    ).handle(),
    bg.EndpointHonoAdapter.adapt(bg.Preferences.HTTP.UpdateProfileAvatar(deps)),
  );
  server.get(
    "/profile-avatar/get",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(
      bg.Preferences.HTTP.GetProfileAvatar(Preferences.VO.ProfileAvatar, Adapters.System),
    ),
  );
  server.delete(
    "/preferences/profile-avatar",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(bg.Preferences.HTTP.RemoveProfileAvatar(deps)),
  );
  // =============================

  // Auth ========================
  server.on(["POST", "GET"], "/auth/*", async (c) => {
    const response = await Tools.Auth.config.handler(c.req.raw);

    if (
      c.req.method === "POST" &&
      c.req.path === "/api/auth/sign-out" &&
      [200, 302].includes(response.status)
    ) {
      return c.redirect("/public/login.html");
    }

    return response;
  });
  // =============================

  server.onError(HTTP.ErrorHandler.handle(Adapters.System));

  return server;
}
