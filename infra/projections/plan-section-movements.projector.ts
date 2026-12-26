import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import { asc, eq } from "drizzle-orm";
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
    const siblings = await this.siblings(event.payload.planSectionId);

    await db.insert(Schema.planSectionMovements).values({
      id: event.payload.movementId,
      planId: event.payload.planId,
      planSectionId: event.payload.planSectionId,
      name: event.payload.movementName,
      position: v.parse(Plans.VO.MovementPosition, siblings.length),
      userId: event.payload.requesterId,
      createdAt: event.createdAt,
      updatedAt: event.createdAt,
    });
  }

  async onPlanSectionMovementRenamedEvent(event: Plans.Events.PlanSectionMovementRenamedEventType) {
    await db
      .update(Schema.planSectionMovements)
      .set({ name: event.payload.movementName, updatedAt: event.createdAt })
      .where(eq(Schema.planSectionMovements.id, event.payload.movementId));
  }

  async onPlanSectionMovementMovedEvent(event: Plans.Events.PlanSectionMovementMovedEventType) {
    const siblings = await this.siblings(event.payload.planSectionId);
    const others = siblings.filter((id) => id !== event.payload.movementId);

    others.splice(event.payload.position, 0, event.payload.movementId);

    await this.reposition(others, event.createdAt);
  }

  async onPlanSectionMovementRemovedEvent(event: Plans.Events.PlanSectionMovementRemovedEventType) {
    await db
      .delete(Schema.planSectionMovements)
      .where(eq(Schema.planSectionMovements.id, event.payload.movementId));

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
