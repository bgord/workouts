import * as bg from "@bgord/bun";
import { eq } from "drizzle-orm";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Plans from "+plans";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";
import { MovementNameMax } from "+plans/value-objects/movement-name.validation";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Plans.Aggregates.PlanEventType>;
};

type UnnamedMovement = {
  planId: Plans.VO.PlanIdType;
  planSectionId: Plans.VO.PlanSectionIdType;
  movementId: Plans.VO.MovementIdType;
  movementName: Plans.VO.MovementNameType;
  requesterId: Auth.VO.UserIdType;
};

// Movements that predate movement names got one from the database migration only.
// It appends the missing events straight to the store, as finalized plans refuse a rename.
export class PlanMovementNames {
  constructor(private readonly deps: Dependencies) {}

  async missing(): Promise<ReadonlyArray<UnnamedMovement>> {
    const plans = await db.select({ id: Schema.plans.id, userId: Schema.plans.userId }).from(Schema.plans);
    const missing: Array<UnnamedMovement> = [];

    for (const plan of plans) {
      const named = await this.named(plan.id);
      const sections = await db.query.planSections.findMany({
        columns: { id: true },
        where: eq(Schema.planSections.planId, plan.id),
        with: {
          movements: { columns: { id: true, name: true }, orderBy: Schema.planSectionMovements.position },
        },
      });

      for (const section of sections) {
        const taken = section.movements.filter(({ id }) => named.has(id)).map(({ name }) => name);

        for (const movement of section.movements.filter(({ id }) => !named.has(id))) {
          const movementName = PlanMovementNames.unique(movement.name, taken);

          taken.push(movementName);
          missing.push({
            planId: plan.id,
            planSectionId: section.id,
            movementId: movement.id,
            movementName,
            requesterId: plan.userId,
          });
        }
      }
    }

    return missing;
  }

  async apply(missing: ReadonlyArray<UnnamedMovement>) {
    for (const [planId, movements] of Map.groupBy(missing, (movement) => movement.planId)) {
      await this.deps.EventStore.save(
        movements.map((payload) =>
          bg.event(
            Plans.Events.PlanSectionMovementRenamedEvent,
            Plans.Aggregates.Plan.getStream(planId),
            payload,
            this.deps,
          ),
        ),
      );
    }
  }

  static unique(
    name: Plans.VO.MovementNameType,
    taken: ReadonlyArray<Plans.VO.MovementNameType>,
  ): Plans.VO.MovementNameType {
    const candidate = (attempt: number) => {
      const suffix = attempt === 1 ? "" : ` ${attempt}`;

      return v.parse(
        Plans.VO.MovementName,
        `${name.slice(0, MovementNameMax - suffix.length).trimEnd()}${suffix}`,
      );
    };

    let attempt = 1;

    while (
      !Plans.Invariants.MovementNameIsUniqueForPlanSection.passes({
        movementName: candidate(attempt),
        movements: taken.map((name) => ({ name })),
      })
    )
      attempt++;

    return candidate(attempt);
  }

  private async named(planId: Plans.VO.PlanIdType) {
    const events = await this.deps.EventStore.find(
      Plans.Aggregates.Plan.registry,
      Plans.Aggregates.Plan.getStream(planId),
    );

    return new Set(
      events.flatMap((event) =>
        event.name === Plans.Events.PLAN_SECTION_MOVEMENT_ADDED_EVENT ||
        event.name === Plans.Events.PLAN_SECTION_MOVEMENT_RENAMED_EVENT
          ? [event.payload.movementId]
          : [],
      ),
    );
  }
}
