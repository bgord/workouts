import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import { and, asc, eq, ne, notExists } from "drizzle-orm";
import * as v from "valibot";
import * as Auth from "+auth";
import * as Plans from "+plans";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<
    | Plans.Events.PlanSectionMovementAddedEventType
    | Plans.Events.PlanSectionMovementRenamedEventType
    | Plans.Events.PlanSectionMovementMovedEventType
    | Plans.Events.PlanSectionMovementRemovedEventType
    | Plans.Events.PlanSectionExerciseInstructionAddedEventType
    | Plans.Events.PlanSectionExerciseInstructionMovedEventType
    | Plans.Events.PlanSectionExerciseInstructionRemovedEventType
    | Plans.Events.PlanSectionRemovedEventType
    | Plans.Events.PlanRemovedEventType
    | Auth.Events.AccountDeletedEventType
  >;
  EventHandler: bg.EventHandlerStrategy;
};

export class PlanSectionMovementsProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Plans.Events.PLAN_SECTION_MOVEMENT_ADDED_EVENT,
      deps.EventHandler.handle(this.onPlanSectionMovementAddedEvent.bind(this)),
    );
    deps.EventBus.on(
      Plans.Events.PLAN_SECTION_MOVEMENT_RENAMED_EVENT,
      deps.EventHandler.handle(this.onPlanSectionMovementRenamedEvent.bind(this)),
    );
    deps.EventBus.on(
      Plans.Events.PLAN_SECTION_MOVEMENT_MOVED_EVENT,
      deps.EventHandler.handle(this.onPlanSectionMovementMovedEvent.bind(this)),
    );
    deps.EventBus.on(
      Plans.Events.PLAN_SECTION_MOVEMENT_REMOVED_EVENT,
      deps.EventHandler.handle(this.onPlanSectionMovementRemovedEvent.bind(this)),
    );
    deps.EventBus.on(
      Plans.Events.PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT,
      deps.EventHandler.handle(this.onPlanSectionExerciseInstructionAddedEvent.bind(this)),
    );
    deps.EventBus.on(
      Plans.Events.PLAN_SECTION_EXERCISE_INSTRUCTION_MOVED_EVENT,
      deps.EventHandler.handle(this.onPlanSectionExerciseInstructionMovedEvent.bind(this)),
    );
    deps.EventBus.on(
      Plans.Events.PLAN_SECTION_EXERCISE_INSTRUCTION_REMOVED_EVENT,
      deps.EventHandler.handle(this.onPlanSectionExerciseInstructionRemovedEvent.bind(this)),
    );
    deps.EventBus.on(
      Plans.Events.PLAN_SECTION_REMOVED_EVENT,
      deps.EventHandler.handle(this.onPlanSectionRemovedEvent.bind(this)),
    );
    deps.EventBus.on(
      Plans.Events.PLAN_REMOVED_EVENT,
      deps.EventHandler.handle(this.onPlanRemovedEvent.bind(this)),
    );
    deps.EventBus.on(
      Auth.Events.ACCOUNT_DELETED_EVENT,
      deps.EventHandler.handle(this.onAccountDeletedEvent.bind(this)),
    );
  }

  async onPlanSectionMovementAddedEvent(event: Plans.Events.PlanSectionMovementAddedEventType) {
    await this.append(event, event.payload.movementName);
  }

  async onPlanSectionMovementRenamedEvent(event: Plans.Events.PlanSectionMovementRenamedEventType) {
    await db
      .update(Schema.planSectionMovements)
      .set({ name: event.payload.movementName, updatedAt: event.createdAt })
      .where(eq(Schema.planSectionMovements.id, event.payload.movementId));
  }

  async onPlanSectionMovementMovedEvent(event: Plans.Events.PlanSectionMovementMovedEventType) {
    await this.move(event, event.payload.movementId);
  }

  async onPlanSectionMovementRemovedEvent(event: Plans.Events.PlanSectionMovementRemovedEventType) {
    await db
      .delete(Schema.planSectionMovements)
      .where(eq(Schema.planSectionMovements.id, event.payload.movementId));

    await this.reposition(await this.siblings(event.payload.planSectionId), event.createdAt);
  }

  // An exercise instruction added on its own opens a movement named after its exercise
  async onPlanSectionExerciseInstructionAddedEvent(
    event: Plans.Events.PlanSectionExerciseInstructionAddedEventType,
  ) {
    const siblings = await this.siblings(event.payload.planSectionId);

    if (siblings.includes(event.payload.movementId)) return;

    const [exercise] = await db
      .select({ name: Schema.exercises.name })
      .from(Schema.exercises)
      .where(eq(Schema.exercises.id, event.payload.exerciseInstruction.exerciseId));

    await this.append(event, v.parse(Plans.VO.MovementName, exercise?.name));
  }

  async onPlanSectionExerciseInstructionMovedEvent(
    event: Plans.Events.PlanSectionExerciseInstructionMovedEventType,
  ) {
    const [exerciseInstruction] = await db
      .select({ movementId: Schema.planSectionExerciseInstructions.movementId })
      .from(Schema.planSectionExerciseInstructions)
      .where(eq(Schema.planSectionExerciseInstructions.id, event.payload.exerciseInstructionId));

    if (exerciseInstruction) await this.move(event, exerciseInstruction.movementId);
  }

  // Projectors handle an event concurrently, so the removed exercise instruction may still be in the table
  async onPlanSectionExerciseInstructionRemovedEvent(
    event: Plans.Events.PlanSectionExerciseInstructionRemovedEventType,
  ) {
    const remaining = db
      .select({ id: Schema.planSectionExerciseInstructions.id })
      .from(Schema.planSectionExerciseInstructions)
      .where(
        and(
          eq(Schema.planSectionExerciseInstructions.movementId, Schema.planSectionMovements.id),
          ne(Schema.planSectionExerciseInstructions.id, event.payload.exerciseInstructionId),
        ),
      );

    await db
      .delete(Schema.planSectionMovements)
      .where(
        and(eq(Schema.planSectionMovements.planSectionId, event.payload.planSectionId), notExists(remaining)),
      );

    await this.reposition(await this.siblings(event.payload.planSectionId), event.createdAt);
  }

  async onPlanSectionRemovedEvent(event: Plans.Events.PlanSectionRemovedEventType) {
    await db
      .delete(Schema.planSectionMovements)
      .where(eq(Schema.planSectionMovements.planSectionId, event.payload.planSectionId));
  }

  async onPlanRemovedEvent(event: Plans.Events.PlanRemovedEventType) {
    await db
      .delete(Schema.planSectionMovements)
      .where(eq(Schema.planSectionMovements.planId, event.payload.planId));
  }

  async onAccountDeletedEvent(event: Auth.Events.AccountDeletedEventType) {
    await db
      .delete(Schema.planSectionMovements)
      .where(eq(Schema.planSectionMovements.userId, event.payload.userId));
  }

  private async append(
    event:
      | Plans.Events.PlanSectionMovementAddedEventType
      | Plans.Events.PlanSectionExerciseInstructionAddedEventType,
    name: Plans.VO.MovementNameType,
  ) {
    const siblings = await this.siblings(event.payload.planSectionId);

    await db.insert(Schema.planSectionMovements).values({
      id: event.payload.movementId,
      planId: event.payload.planId,
      planSectionId: event.payload.planSectionId,
      name,
      position: v.parse(Plans.VO.MovementPosition, siblings.length),
      userId: event.payload.requesterId,
      createdAt: event.createdAt,
      updatedAt: event.createdAt,
    });
  }

  private async move(
    event:
      | Plans.Events.PlanSectionMovementMovedEventType
      | Plans.Events.PlanSectionExerciseInstructionMovedEventType,
    movementId: Plans.VO.MovementIdType,
  ) {
    const siblings = await this.siblings(event.payload.planSectionId);
    const others = siblings.filter((id) => id !== movementId);

    others.splice(event.payload.position, 0, movementId);

    await this.reposition(others, event.createdAt);
  }

  private async siblings(planSectionId: Plans.VO.PlanSectionIdType) {
    const rows = await db
      .select({ id: Schema.planSectionMovements.id })
      .from(Schema.planSectionMovements)
      .where(eq(Schema.planSectionMovements.planSectionId, planSectionId))
      .orderBy(asc(Schema.planSectionMovements.position));

    return rows.map((row) => row.id);
  }

  private async reposition(ids: Array<Plans.VO.MovementIdType>, updatedAt: tools.TimestampValueType) {
    for (const [index, id] of ids.entries()) {
      await db
        .update(Schema.planSectionMovements)
        .set({ position: v.parse(Plans.VO.MovementPosition, index), updatedAt })
        .where(eq(Schema.planSectionMovements.id, id));
    }
  }
}
