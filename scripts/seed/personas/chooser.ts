import * as tools from "@bgord/tools";
import type { BootstrapType } from "+infra/bootstrap";
import { createAccount } from "../account";
import { now } from "../clock";
import * as fixtures from "../fixtures";
import { draftPlan, finalizePlan } from "../plans";
import { createWorkout } from "../workouts";

export async function seedChooser(di: BootstrapType) {
  const userId = await createAccount(di, fixtures.chooser.email);

  await draftPlan(di, userId, fixtures.chooser.plan);
  await finalizePlan(di, userId, fixtures.chooser.plan);

  await createWorkout(di, userId, {
    id: fixtures.chooser.scheduledWorkout.id,
    planId: fixtures.chooser.plan.id,
    planSectionId: fixtures.chooser.plan.sections.push.id,
    scheduledFor: tools.Day.fromTimestamp(now).toIsoId(),
  });

  console.log(
    `[✓] ${fixtures.chooser.email} plan finalized, workout scheduled from a movement with variants`,
  );
}
