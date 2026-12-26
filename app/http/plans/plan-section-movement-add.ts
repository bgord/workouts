import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Exercises from "+exercises";
import * as Plans from "+plans";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Plans.Commands.PlanSectionMovementAddCommandType>;
};

export const PlanSectionMovementAdd =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();
    const body = await context.request.json();

    const requesterId = context.identity.authenticatedUserId();
    const planId = v.parse(Plans.VO.PlanId, params["planId"]);
    const planSectionId = v.parse(Plans.VO.PlanSectionId, params["planSectionId"]);
    const movementId = v.parse(Plans.VO.MovementId, deps.IdProvider.generate());
    const movementName = v.parse(Plans.VO.MovementName, body["movementName"]);
    const exerciseInstruction = {
      id: v.parse(Plans.VO.ExerciseInstructionId, deps.IdProvider.generate()),
      exerciseId: v.parse(Exercises.VO.ExerciseId, body["exerciseId"]),
      sets: v.parse(Plans.VO.Sets, body["sets"]),
      reps: v.parse(Plans.VO.RepsRange, body["reps"]),
      progression: v.parse(Plans.VO.ProgressionMethod, body["progression"]),
      rir: v.parse(v.optional(Plans.VO.RirTarget), body["rir"] ?? undefined),
    };

    const command = bg.command(
      Plans.Commands.PlanSectionMovementAddCommand,
      {
        revision: context.middleware.revision.fromWeakETag(),
        payload: { planId, planSectionId, movementId, movementName, exerciseInstruction, requesterId },
      },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
