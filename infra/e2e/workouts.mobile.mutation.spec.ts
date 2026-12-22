import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Mobile - pocket", () => {
  test.use({ storageState: ".auth/pocket.json" });
  test.describe.configure({ mode: "serial" });

  test("sets every target", async ({ page }) => {
    await page.goto(`/workouts/${fixtures.pocket.scheduledWorkout.id}`);
    await expect(page.getByRole("button", { name: "Set target", exact: true }).first()).toBeVisible();
    const exercises = await page.getByRole("button", { name: "Set target", exact: true }).count();

    for (let exercise = 0; exercise < exercises; exercise++) {
      await page.getByRole("button", { name: "Set target", exact: true }).first().tap();
      await page.getByRole("spinbutton", { name: "Load (kg)" }).fill("20");
      await page.getByRole("button", { name: "Save", exact: true }).tap();
      await expect(page.getByRole("button", { name: "Set target", exact: true })).toHaveCount(
        exercises - exercise - 1,
      );
    }

    await expect(page.getByRole("button", { name: "Start", exact: true })).toBeEnabled();
  });

  test("starts the workout", async ({ page }) => {
    await page.goto(`/workouts/${fixtures.pocket.scheduledWorkout.id}`);

    await page.getByRole("button", { name: "Start", exact: true }).tap();

    await expect(page.getByText("In progress", { exact: true })).toBeVisible();
  });

  test("logs sets from the log panel", async ({ page }) => {
    const panel = page.getByRole("dialog", { name: "Logging panel" });

    await page.goto(`/workouts/${fixtures.pocket.scheduledWorkout.id}`);
    await page.getByRole("button", { name: "Continue" }).tap();
    await panel.getByRole("spinbutton", { name: "Reps" }).tap();
    await expect(panel.getByRole("button", { name: "Log set", exact: true })).toBeInViewport();
    await panel.getByRole("button", { name: "Reps +1" }).tap();
    await panel.getByRole("button", { name: "Load (kg) +0.5" }).tap();
    await panel.getByRole("button", { name: "Log set", exact: true }).tap();
    await expect(panel.getByRole("button", { name: "Remove set 1" })).toBeEnabled();
    await panel.getByRole("button", { name: "Log set · RIR 1" }).tap();
    await expect(panel.getByRole("button", { name: "Remove set 2" })).toBeEnabled();
    await panel
      .getByRole("toolbar", { name: "Exercises" })
      .getByRole("button", {
        name: `2. ${fixtures.exercises.overheadPressSeatedDumbbells.name}`,
        exact: true,
      })
      .tap();
    await panel.getByRole("button", { name: "Log set", exact: true }).tap();
    await expect(panel.getByRole("button", { name: "Remove set 1" })).toBeEnabled();

    await panel
      .getByRole("button", { name: `Close panel: ${fixtures.exercises.overheadPressSeatedDumbbells.name}` })
      .tap();

    await expect(panel).toBeHidden();
  });

  test("logs a single set on a double tap", async ({ page }) => {
    const panel = page.getByRole("dialog", { name: "Logging panel" });

    await page.goto(`/workouts/${fixtures.pocket.scheduledWorkout.id}`);
    await page.getByRole("button", { name: "Continue" }).tap();
    await panel.getByRole("button", { name: "Log set", exact: true }).dblclick();

    await expect(panel.getByRole("button", { name: "Remove set 1" })).toBeVisible();
    await expect(panel.getByRole("button", { name: "Remove set 2" })).toBeHidden();
    await expect(panel.getByText("Could not log the set")).toBeHidden();

    await page.reload();

    await expect(panel.getByRole("button", { name: "Remove set 1" })).toBeVisible();
    await expect(panel.getByRole("button", { name: "Remove set 2" })).toBeHidden();
  });

  test("corrects a logged set from the log panel", async ({ page }) => {
    const panel = page.getByRole("dialog", { name: "Logging panel" });
    const form = panel.getByRole("form", { name: "Correct set 1" });

    await page.goto(`/workouts/${fixtures.pocket.scheduledWorkout.id}`);
    await page.getByRole("button", { name: "Continue" }).tap();
    await panel
      .getByRole("toolbar", { name: "Exercises" })
      .getByRole("button", { name: `3. ${fixtures.exercises.tricepsPushDownBar.name}`, exact: true })
      .tap();
    await panel.getByRole("button", { name: "Correct set 1" }).tap();
    await form.getByRole("spinbutton", { name: "Reps" }).fill("10");
    await form.getByRole("button", { name: "Log set", exact: true }).tap();

    await expect(panel.getByText("10×20 kg", { exact: true })).toBeVisible();

    await page.reload();

    await expect(panel.getByText("10×20 kg", { exact: true })).toBeVisible();
  });

  test("removes a logged set from the log panel", async ({ page }) => {
    const panel = page.getByRole("dialog", { name: "Logging panel" });

    await page.goto(`/workouts/${fixtures.pocket.scheduledWorkout.id}`);
    await page.getByRole("button", { name: "Continue" }).tap();
    await panel
      .getByRole("toolbar", { name: "Exercises" })
      .getByRole("button", { name: `3. ${fixtures.exercises.tricepsPushDownBar.name}`, exact: true })
      .tap();
    await panel.getByRole("button", { name: "Remove set 1" }).tap();

    await expect(panel.getByRole("button", { name: "Remove set 1" })).toBeHidden();

    await page.reload();

    await expect(panel.getByRole("button", { name: "Remove set 1" })).toBeHidden();
  });

  test("adds a note", async ({ page }) => {
    await page.goto(`/workouts/${fixtures.pocket.scheduledWorkout.id}`);

    await page.getByRole("button", { name: "More actions" }).tap();
    await page.getByRole("menuitem", { name: "Add note" }).tap();
    await page.getByLabel("Note").fill("Shoulder felt tight on the last set.");
    await page.getByRole("button", { name: "Save", exact: true }).tap();

    await expect(page.getByRole("button", { name: "Shoulder felt tight on the last set." })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("button", { name: "Shoulder felt tight on the last set." })).toBeVisible();
  });

  test("completes the workout", async ({ page }) => {
    const bench = page.getByRole("listitem", {
      name: fixtures.exercises.superHorizontalBenchPress.name,
      exact: true,
    });

    await page.goto(`/workouts/${fixtures.pocket.scheduledWorkout.id}`);

    await page.getByRole("button", { name: "Complete" }).tap();
    await page
      .getByRole("dialog", { name: "Complete workout" })
      .getByRole("button", { name: "Complete", exact: true })
      .tap();

    await expect(page.getByRole("img", { name: "Completed" })).toBeVisible();

    await page.reload();
    await bench.getByRole("button", { name: /^Details: / }).tap();

    await expect(bench.getByRole("button", { name: "Correct set 1" })).toBeVisible();
    await expect(bench.getByRole("button", { name: "Correct set 2" })).toBeVisible();
  });
});
