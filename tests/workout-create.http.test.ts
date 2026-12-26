import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/workouts/create";

describe(`POST ${url}`, async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "POST" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - planId - missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(url, { method: "POST", body: JSON.stringify({}) }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("validation - planSectionId - missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "POST", body: JSON.stringify({ planId: mocks.planId }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("validation - scheduledFor - missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      {
        method: "POST",
        body: JSON.stringify({ planId: mocks.planId, planSectionId: mocks.planSectionId }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, tools.DayIsoIdError.Type);
  });

  test("validation - scheduledFor - invalid", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      {
        method: "POST",
        body: JSON.stringify({
          planId: mocks.planId,
          planSectionId: mocks.planSectionId,
          scheduledFor: "01-01-2025",
        }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, tools.DayIsoIdError.BadChars);
  });

  test("WorkoutPlanReady", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Plans.GetFinalizedPlanQuery, "execute")).mockResolvedValue(null);

    const response = await server.request(
      url,
      {
        method: "POST",
        body: JSON.stringify({
          planId: mocks.planId,
          planSectionId: mocks.planSectionId,
          scheduledFor: mocks.workoutScheduledFor,
        }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 404, "workout.plan.ready");
  });

  test("WorkoutPlanSectionReady", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Plans.GetFinalizedPlanQuery, "execute")).mockResolvedValue(mocks.plan);

    const response = await server.request(
      url,
      {
        method: "POST",
        body: JSON.stringify({
          planId: mocks.planId,
          planSectionId: mocks.thirdPlanSectionId,
          scheduledFor: mocks.workoutScheduledFor,
        }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 404, "workout.plan.section.ready");
  });

  test("WorkoutDraftLimitForOwner", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Plans.GetFinalizedPlanQuery, "execute")).mockResolvedValue(mocks.plan);
    spies
      .use(spyOn(di.Adapters.Workouts.GetWorkoutStatusForOwnerCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(4));

    const response = await server.request(
      url,
      {
        method: "POST",
        body: JSON.stringify({
          planId: mocks.planId,
          planSectionId: mocks.planSectionId,
          scheduledFor: mocks.workoutScheduledFor,
        }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "workout.draft.limit.for.owner");
  });

  test("WorkoutScheduledForIsWithinHorizon", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Plans.GetFinalizedPlanQuery, "execute")).mockResolvedValue(mocks.plan);
    spies
      .use(spyOn(di.Adapters.Workouts.GetWorkoutStatusForOwnerCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(
      url,
      {
        method: "POST",
        body: JSON.stringify({
          planId: mocks.planId,
          planSectionId: mocks.planSectionId,
          scheduledFor: "2999-12-31",
        }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "workout.scheduled.for.is.within.horizon");
  });

  test("WorkoutScheduledForIsWithinHorizon - past", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Plans.GetFinalizedPlanQuery, "execute")).mockResolvedValue(mocks.plan);
    spies
      .use(spyOn(di.Adapters.Workouts.GetWorkoutStatusForOwnerCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(
      url,
      {
        method: "POST",
        body: JSON.stringify({
          planId: mocks.planId,
          planSectionId: mocks.planSectionId,
          scheduledFor: "2000-01-01",
        }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "workout.scheduled.for.is.within.horizon");
  });

  test("happy path", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.System.IdProvider, "generate"))
      .mockReturnValueOnce(mocks.workoutId)
      .mockReturnValue(mocks.workoutExerciseId);
    spies.use(spyOn(di.Adapters.Plans.GetFinalizedPlanQuery, "execute")).mockResolvedValue(mocks.plan);
    spies
      .use(spyOn(di.Adapters.Workouts.GetWorkoutStatusForOwnerCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({
          planId: mocks.planId,
          planSectionId: mocks.planSectionId,
          scheduledFor: mocks.workoutScheduledFor,
        }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ id: mocks.workoutId });
    expect(eventStoreSave).toHaveBeenCalledWith([
      mocks.GenericWorkoutCreatedEvent,
      mocks.GenericWorkoutExerciseAddedEventMovement,
    ]);
  });

  test("happy path - every exercise of every movement in order", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.System.IdProvider, "generate"))
      .mockReturnValueOnce(mocks.workoutId)
      .mockReturnValue(mocks.workoutExerciseId);
    spies
      .use(spyOn(di.Adapters.Plans.GetFinalizedPlanQuery, "execute"))
      .mockResolvedValue(mocks.planWithTwoExerciseMovement);
    spies
      .use(spyOn(di.Adapters.Workouts.GetWorkoutStatusForOwnerCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({
          planId: mocks.planId,
          planSectionId: mocks.planSectionId,
          scheduledFor: mocks.workoutScheduledFor,
        }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ id: mocks.workoutId });
    expect(
      eventStoreSave.mock.calls[0]?.[0].map((event) =>
        event.name === "WORKOUT_EXERCISE_ADDED_EVENT"
          ? [event.payload.movementName, event.payload.exerciseId]
          : event.name,
      ),
    ).toEqual([
      "WORKOUT_CREATED_EVENT",
      [mocks.workoutMovementName, mocks.exerciseId],
      [mocks.workoutMovementName, mocks.anotherExerciseId],
      [mocks.anotherWorkoutMovementName, mocks.exerciseId],
    ]);
  });

  test("happy path - rir", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.System.IdProvider, "generate"))
      .mockReturnValueOnce(mocks.workoutId)
      .mockReturnValue(mocks.workoutExerciseId);
    spies.use(spyOn(di.Adapters.Plans.GetFinalizedPlanQuery, "execute")).mockResolvedValue(mocks.planWithRir);
    spies
      .use(spyOn(di.Adapters.Workouts.GetWorkoutStatusForOwnerCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({
          planId: mocks.planId,
          planSectionId: mocks.planSectionId,
          scheduledFor: mocks.workoutScheduledFor,
        }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([
      mocks.GenericWorkoutCreatedEvent,
      {
        ...mocks.GenericWorkoutExerciseAddedEventRir,
        payload: {
          ...mocks.GenericWorkoutExerciseAddedEventRir.payload,
          movementName: mocks.workoutMovementName,
        },
      },
    ]);
  });

  test("happy path - past scheduledFor", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.System.IdProvider, "generate"))
      .mockReturnValueOnce(mocks.workoutId)
      .mockReturnValue(mocks.workoutExerciseId);
    spies.use(spyOn(di.Adapters.Plans.GetFinalizedPlanQuery, "execute")).mockResolvedValue(mocks.plan);
    spies
      .use(spyOn(di.Adapters.Workouts.GetWorkoutStatusForOwnerCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({
          planId: mocks.planId,
          planSectionId: mocks.planSectionId,
          scheduledFor: mocks.pastWorkoutScheduledFor,
        }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([
      mocks.GenericWorkoutCreatedEventPast,
      mocks.GenericWorkoutExerciseAddedEventMovement,
    ]);
  });

  test("happy path - plan section filled to the limit", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.System.IdProvider, "generate"))
      .mockReturnValueOnce(mocks.workoutId)
      .mockReturnValue(mocks.workoutExerciseId);
    spies
      .use(spyOn(di.Adapters.Plans.GetFinalizedPlanQuery, "execute"))
      .mockResolvedValue(mocks.planWithSectionAtLimit);
    spies
      .use(spyOn(di.Adapters.Workouts.GetWorkoutStatusForOwnerCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({
          planId: mocks.planId,
          planSectionId: mocks.planSectionId,
          scheduledFor: mocks.workoutScheduledFor,
        }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave.mock.calls[0]?.[0]).toHaveLength(101);
  });

  test("happy path - at the limit", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.System.IdProvider, "generate"))
      .mockReturnValueOnce(mocks.workoutId)
      .mockReturnValue(mocks.workoutExerciseId);
    spies.use(spyOn(di.Adapters.Plans.GetFinalizedPlanQuery, "execute")).mockResolvedValue(mocks.plan);
    spies
      .use(spyOn(di.Adapters.Workouts.GetWorkoutStatusForOwnerCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(2));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({
          planId: mocks.planId,
          planSectionId: mocks.planSectionId,
          scheduledFor: mocks.workoutScheduledFor,
        }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([
      mocks.GenericWorkoutCreatedEvent,
      mocks.GenericWorkoutExerciseAddedEventMovement,
    ]);
  });
});
