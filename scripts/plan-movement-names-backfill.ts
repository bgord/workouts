import * as bg from "@bgord/bun";
import * as v from "valibot";
import { createSystemAdapters } from "+infra/adapters/system";
import { createEnvironmentLoader } from "+infra/env";
import { PlanSectionMovementsProjector, PlansProjector } from "+infra/projections";
import { createTools } from "+infra/tools";
import { PlanMovementNames } from "./plan-movement-names";

// One-time: run after the release that adds movements, delete afterwards.
// Without --apply it only lists what it would name.
void (async function main() {
  const Env = await (await createEnvironmentLoader()).load();
  const System = await createSystemAdapters(Env);
  // No bootstrap: it also recovers the jobs of the running server
  const Tools = await createTools(Env, System);
  const deps = { ...System, ...Tools };

  new PlansProjector(deps);
  new PlanSectionMovementsProjector(deps);

  const correlationId = v.parse(bg.CorrelationId, System.IdProvider.generate());

  await bg.CorrelationStorage.run(correlationId, async () => {
    const names = new PlanMovementNames(deps);
    const missing = await names.missing();

    for (const { planId, movementName } of missing) console.log(`${planId}  ${movementName}`);

    if (!process.argv.includes("--apply")) {
      return console.log(`${missing.length} movements to name. Run again with --apply to save.`);
    }

    await names.apply(missing);

    console.log(`${missing.length} movements named.`);
  });
})();
