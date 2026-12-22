import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Mobile - athlete", () => {
  test.use({ storageState: ".auth/athlete.json" });

  test("goes to every section from the bottom navigation", async ({ page }) => {
    await page.goto("/");

    const nav = page.getByRole("navigation");

    await nav.getByRole("link", { name: "Workouts" }).click();

    await expect(page).toHaveURL("/workouts");

    await nav.getByRole("link", { name: "Catalog" }).click();

    await expect(page).toHaveURL("/catalog");

    await nav.getByRole("link", { name: "Plans" }).click();

    await expect(page).toHaveURL("/plans");

    await nav.getByRole("link", { name: "Measurements" }).click();

    await expect(page).toHaveURL("/measurements");

    await nav.getByRole("link", { name: "Profile" }).click();

    await expect(page).toHaveURL("/profile");
  });

  test("scrolls to the top keeping the filters when tapping the current page", async ({ page }) => {
    await page.goto("/workouts?filter=all_time");
    await page.evaluate(() => window.scrollTo(0, 1000));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    await page.getByRole("navigation").getByRole("link", { name: "Workouts" }).click();

    await expect(page).toHaveURL("/workouts?filter=all_time");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  for (const route of [
    "/",
    "/workouts",
    `/workouts/${fixtures.athlete.scheduledWorkout.id}`,
    "/catalog",
    `/catalog/exercise/${fixtures.exercises.superHorizontalBenchPress.id}`,
    "/plans",
    `/plans/${fixtures.athlete.plan.id}`,
    "/measurements",
    "/measurements/body-weight",
    "/measurements/body-parts",
    "/measurements/daily-steps",
    "/profile",
  ]) {
    test(`keeps ${route} within the viewport width`, async ({ page }) => {
      await page.goto(route);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );

      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("keeps a completed workout within the viewport width", async ({ page }) => {
    await page.goto("/workouts?filter=all_time");
    const href =
      (await page
        .getByRole("list", { name: "Workouts" })
        .getByRole("link", { name: /Completed$/ })
        .first()
        .getAttribute("href")) ?? "";

    await page.goto(href);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("opens the schedule dialog on the workouts list", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "New workout" });

    await page.goto("/workouts");

    await page.getByRole("button", { name: "New workout" }).click();

    await expect(dialog.getByRole("button", { name: "Schedule" })).toBeInViewport();
    await expect(dialog.getByRole("button", { name: "Cancel" })).toBeInViewport();

    await dialog.getByRole("button", { name: "Cancel" }).tap();

    await expect(dialog).toBeHidden();
  });

  test("dismisses the dialog with a swipe down", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "New workout" });

    await page.goto("/workouts");
    await page.getByRole("button", { name: "New workout" }).click();
    await dialog.hover({ position: { x: 20, y: 6 } });
    const sheet = await dialog.boundingBox();
    await page.mouse.down();

    await page.mouse.move(sheet!.x + 20, sheet!.y + 400, { steps: 10 });
    await page.mouse.up();

    await expect(dialog).toBeHidden();
  });

  test("keeps the dialog after a short swipe down", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "New workout" });

    await page.goto("/workouts");
    await page.getByRole("button", { name: "New workout" }).click();
    await dialog.hover({ position: { x: 20, y: 6 } });
    const sheet = await dialog.boundingBox();
    await page.mouse.down();
    await page.mouse.move(sheet!.x + 20, sheet!.y + 26, { steps: 10 });
    await page.waitForTimeout(300);

    await page.mouse.up();

    await expect(dialog.getByRole("button", { name: "Schedule" })).toBeInViewport();
  });

  test("fits the body weight form on the screen", async ({ page }) => {
    await page.goto("/measurements/body-weight");

    await expect(page.getByRole("spinbutton", { name: "Weight (kg)" })).toBeInViewport();
    await expect(page.getByRole("button", { name: "Log", exact: true })).toBeInViewport();
  });

  test("fits the daily steps form on the screen", async ({ page }) => {
    await page.goto("/measurements/daily-steps");

    await expect(page.getByRole("textbox", { name: "Date" })).toBeInViewport();
    await expect(page.getByRole("spinbutton", { name: "Steps" })).toBeInViewport();
    await expect(page.getByRole("button", { name: "Log", exact: true })).toBeInViewport();
  });

  for (const route of ["/measurements/body-weight?chart=daily", "/measurements/daily-steps?chart=daily"]) {
    test(`scrubs the progress chart with a tap on ${route}`, async ({ page }) => {
      const chart = page.getByRole("img", { name: "Progress" });
      const scrubber = page.getByRole("slider", { name: "Progress" });

      await page.goto(route);
      const { height } = (await chart.boundingBox())!;

      await chart.tap({ position: { x: 1, y: height / 2 } });

      await expect(scrubber).toHaveValue("0");
      await expect(
        page.getByText((await scrubber.getAttribute("aria-valuetext")) ?? "", { exact: true }),
      ).toBeVisible();
    });
  }

  test("fits the set target form on the screen", async ({ page }) => {
    const row = page.getByRole("listitem", { name: fixtures.exercises.pullUp.name, exact: true });

    await page.goto(`/workouts/${fixtures.athlete.scheduledWorkout.id}`);

    await row.getByRole("button", { name: "Set target", exact: true }).tap();

    await expect(row.getByRole("button", { name: "Save", exact: true })).toBeInViewport();
    await expect(row.getByRole("button", { name: "Cancel" })).toBeInViewport();

    await row.getByRole("button", { name: "Cancel" }).tap();

    await expect(row.getByRole("button", { name: "Save", exact: true })).toBeHidden();
  });
});

test.describe("Mobile - active", () => {
  test.use({ storageState: ".auth/active.json" });

  test("keeps the workout header actions within the viewport", async ({ page }) => {
    await page.goto(`/workouts/${fixtures.active.workout.id}`);

    await expect(page.getByRole("button", { name: "Complete" })).toBeInViewport({ ratio: 1 });

    await page.getByRole("button", { name: "More actions" }).tap();

    await expect(page.getByRole("menu")).toBeInViewport({ ratio: 1 });
  });

  test("keeps the workout within the viewport width with the log panel closed and open", async ({ page }) => {
    await page.goto(`/workouts/${fixtures.active.workout.id}`);

    const closed = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(closed).toBeLessThanOrEqual(0);

    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("dialog", { name: "Logging panel" })).toBeVisible();

    const open = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(open).toBeLessThanOrEqual(0);
  });

  test("keeps the log panel close button and current exercise within the viewport", async ({ page }) => {
    const panel = page.getByRole("dialog", { name: "Logging panel" });

    await page.goto(`/workouts/${fixtures.active.workout.id}`);
    await page.getByRole("button", { name: "Continue" }).tap();

    await expect(
      panel.getByRole("button", { name: `Close panel: ${fixtures.exercises.tricepsPushDownBar.name}` }),
    ).toBeInViewport({ ratio: 1 });
    await expect(
      panel.getByRole("button", { name: `3. ${fixtures.exercises.tricepsPushDownBar.name}`, exact: true }),
    ).toBeInViewport({ ratio: 1 });

    await panel
      .getByRole("button", {
        name: `2. ${fixtures.exercises.overheadPressSeatedDumbbells.name}`,
        exact: true,
      })
      .tap();

    await expect(
      panel.getByRole("button", {
        name: `Close panel: ${fixtures.exercises.overheadPressSeatedDumbbells.name}`,
      }),
    ).toBeInViewport({ ratio: 1 });
    await expect(
      panel.getByRole("button", {
        name: `2. ${fixtures.exercises.overheadPressSeatedDumbbells.name}`,
        exact: true,
      }),
    ).toBeInViewport({ ratio: 1 });
  });

  test("fits the add exercise dialog on the screen", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add exercise" });

    await page.goto(`/workouts/${fixtures.active.workout.id}`);

    await page.getByRole("button", { name: "Add exercise" }).tap();

    await expect(dialog.getByRole("searchbox", { name: "Exercise" })).toBeInViewport();
    await expect(dialog.getByRole("button", { name: "Cancel" })).toBeInViewport();

    await dialog.getByRole("button", { name: "Cancel" }).tap();

    await expect(dialog).toBeHidden();
  });

  test("fits the complete dialog on the screen", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Complete workout" });

    await page.goto(`/workouts/${fixtures.active.workout.id}`);

    await page.getByRole("button", { name: "Complete" }).tap();

    await expect(dialog.getByRole("button", { name: "Complete", exact: true })).toBeInViewport();
    await expect(dialog.getByRole("button", { name: "Cancel", exact: true })).toBeInViewport();

    await dialog.getByRole("button", { name: "Cancel", exact: true }).tap();

    await expect(dialog).toBeHidden();
  });

  test("fits the discard dialog on the screen", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Discard workout" });

    await page.goto(`/workouts/${fixtures.active.workout.id}`);

    await page.getByRole("button", { name: "More actions" }).tap();
    await page.getByRole("menuitem", { name: "Discard" }).tap();

    await expect(dialog.getByRole("button", { name: "Discard", exact: true })).toBeInViewport();
    await expect(dialog.getByRole("button", { name: "Cancel" })).toBeInViewport();

    await dialog.getByRole("button", { name: "Cancel" }).tap();

    await expect(dialog).toBeHidden();
  });

  test("fits the set correction form on the screen", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: fixtures.exercises.superHorizontalBenchPress.name,
      exact: true,
    });

    await page.goto(`/workouts/${fixtures.active.workout.id}`);
    await row.getByRole("button", { name: /^Details: / }).tap();

    await row.getByRole("button", { name: "Correct set 1" }).tap();

    const form = row.getByRole("form", { name: "Correct set 1" });

    await expect(form.getByRole("button", { name: "Log set", exact: true })).toBeInViewport();
    await expect(form.getByRole("button", { name: "Cancel" })).toBeInViewport();

    await form.getByRole("button", { name: "Cancel" }).tap();

    await expect(form).toBeHidden();
  });
});

test.describe("Mobile - builder", () => {
  test.use({ storageState: ".auth/builder.json" });

  test("keeps the plan header actions within the viewport", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await expect(page.getByRole("button", { name: "Finalize" })).toBeInViewport({ ratio: 1 });

    await page.getByRole("button", { name: "More actions" }).tap();

    await expect(page.getByRole("menu")).toBeInViewport({ ratio: 1 });
  });

  test("keeps the plan with an expanded section within the viewport width", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await expect(page.getByRole("button", { name: "Add exercise" })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });
});
