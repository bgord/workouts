import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Plan - builder", () => {
  test.use({ storageState: ".auth/builder.json" });

  test("shows the draft plan with its sections", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await expect(page.getByRole("heading", { level: 1, name: fixtures.builder.plan.name })).toBeVisible();
    await expect(page.getByText("Draft", { exact: true })).toBeVisible();
    await expect(page.getByText("Finalize to lock the outline.", { exact: true })).toBeVisible();
    await expect(page.getByText(fixtures.builder.plan.sections.push.name, { exact: true })).toBeVisible();
    await expect(page.getByText(fixtures.builder.plan.sections.pull.name, { exact: true })).toBeVisible();
    await expect(page.getByText(fixtures.builder.plan.sections.legs.name, { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Finalize" })).toBeEnabled();
    await expect(page.getByRole("button", { name: "Restore" })).toBeHidden();
  });

  test("copies the plan outline to the clipboard", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Copy plan" }).click();

    await expect(page.getByRole("menuitem", { name: "Copied" })).toBeVisible();

    const copied = await page.evaluate(() => navigator.clipboard.readText());

    expect(copied).toContain(`# Plan: ${fixtures.builder.plan.name}`);
    expect(copied).toContain(fixtures.builder.plan.description);
    expect(copied).toContain(`## ${fixtures.builder.plan.sections.push.name}`);
    expect(copied).toContain(
      [
        "- Chest horizontal push",
        `  - ${fixtures.exercises.superHorizontalBenchPress.name}: 4 x 5, double progression`,
        `  - ${fixtures.exercises.independentChestPress.name}: 3 x 8-10, double progression`,
        "- Shoulder vertical push",
        `  - ${fixtures.exercises.overheadPressSeatedDumbbells.name}: 3 x 8-10, double progression`,
      ].join("\n"),
    );
    await expect(page.getByRole("menuitem", { name: "Copied" })).toBeHidden();
  });

  test("shows the error when copying the plan outline fails", async ({ page }) => {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () => Promise.reject(new Error("clipboard.unavailable"));
    });
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Copy plan" }).click();

    await expect(page.getByRole("menuitem", { name: "Could not copy" })).toBeVisible();
  });

  test("shows the latest plan history", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Plan history" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "History" }).click();

    await expect(dialog.getByRole("listitem")).toHaveCount(20);
    await expect(
      dialog.getByText(
        `Added ${fixtures.exercises.hangingLegRaise.name} to ${fixtures.builder.plan.sections.legs.name}`,
        { exact: true },
      ),
    ).toBeVisible();
    await expect(dialog.getByText("3×10-15 · Double progression", { exact: true })).toBeVisible();
    await expect(dialog.getByText(`Created ${fixtures.builder.plan.name}`, { exact: true })).toBeHidden();
  });

  test("shows the older plan history", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Plan history" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "History" }).click();
    await dialog.getByRole("button", { name: "Show older" }).click();

    await expect(dialog.getByRole("listitem")).toHaveCount(40);

    await dialog.getByRole("button", { name: "Show older" }).click();

    await expect(dialog.getByRole("listitem")).toHaveCount(47);
    await expect(dialog.getByText(`Created ${fixtures.builder.plan.name}`, { exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Show older" })).toBeHidden();
  });

  test("shows the error when loading the plan history fails", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Plan history" });

    await page.route("**/api/plans/*/history", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "History" }).click();

    await expect(dialog.getByText("Could not load the history", { exact: true })).toBeVisible();
    await expect(dialog.getByRole("listitem")).toHaveCount(0);
  });

  test("keeps the section expanded and collapsed after reload", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    const toggle = page.getByRole("button", { name: "Details: Push", exact: true });

    await expect(page.getByRole("button", { name: "Add movement" })).toBeHidden();

    await toggle.click();
    await page.reload();

    await expect(page.getByRole("button", { name: "Add movement" })).toBeVisible();

    await toggle.click();
    await page.reload();

    await expect(page.getByRole("button", { name: "Add movement" })).toBeHidden();
  });

  test("marks a bodyweight exercise instruction", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Legs", exact: true }).click();

    await expect(
      page
        .getByRole("listitem", { name: fixtures.exercises.hangingLegRaise.name, exact: true })
        .getByText("Bodyweight", { exact: true }),
    ).toBeVisible();
  });

  test("marks a unilateral exercise instruction", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Legs", exact: true }).click();

    await expect(
      page
        .getByRole("listitem", { name: fixtures.exercises.legExtensionSingleLeg.name, exact: true })
        .getByText("Each side", { exact: true }),
    ).toBeVisible();
  });

  test("asks for the exercise before the prescription", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add movement" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await page.getByRole("button", { name: "Add movement" }).click();

    await expect(dialog.getByRole("searchbox", { name: "Exercise" })).toBeVisible();
    await expect(dialog.getByRole("spinbutton", { name: "Sets", exact: true })).toBeHidden();
    await expect(dialog.getByRole("button", { name: "Add movement" })).toBeHidden();
  });

  test("shows the picked exercise above the prescription", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add movement" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add movement" }).click();

    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.hangingLegRaise.name);
    await page
      .getByRole("radio", {
        name: `${fixtures.exercises.hangingLegRaise.name} ${fixtures.categories.abs.name}`,
        exact: true,
      })
      .click();

    await expect(dialog.getByRole("searchbox", { name: "Exercise" })).toBeHidden();
    await expect(dialog.getByText(fixtures.exercises.hangingLegRaise.name, { exact: true })).toBeVisible();
    await expect(dialog.getByText(fixtures.categories.abs.name, { exact: true })).toBeVisible();
    await expect(dialog.getByText("Bodyweight", { exact: true })).toBeVisible();
    await expect(dialog.getByRole("spinbutton", { name: "Sets", exact: true })).toBeVisible();
  });

  test("marks a picked unilateral exercise", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add movement" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add movement" }).click();

    await page
      .getByRole("searchbox", { name: "Exercise" })
      .fill(fixtures.exercises.legExtensionSingleLeg.name);
    await page
      .getByRole("radio", {
        name: `${fixtures.exercises.legExtensionSingleLeg.name} ${fixtures.categories.quads.name}`,
        exact: true,
      })
      .click();

    await expect(dialog.getByText("Each side", { exact: true })).toBeVisible();
  });

  test("changes the picked exercise", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add movement" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add movement" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.facePull.name);
    await page.getByRole("radio", { name: fixtures.exercises.facePull.name }).click();
    await page.getByRole("spinbutton", { name: "Sets", exact: true }).fill("5");

    await dialog
      .getByRole("button", { name: `Change exercise: ${fixtures.exercises.facePull.name}` })
      .click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.hangingLegRaise.name);
    await page
      .getByRole("radio", {
        name: `${fixtures.exercises.hangingLegRaise.name} ${fixtures.categories.abs.name}`,
        exact: true,
      })
      .click();

    await expect(dialog.getByText(fixtures.exercises.hangingLegRaise.name, { exact: true })).toBeVisible();
    await expect(dialog.getByText(fixtures.exercises.facePull.name, { exact: true })).toBeHidden();
    await expect(dialog.getByRole("spinbutton", { name: "Sets", exact: true })).toHaveValue("5");
  });

  test("keeps the picked exercise when cancelling the change", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add movement" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add movement" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.facePull.name);
    await page.getByRole("radio", { name: fixtures.exercises.facePull.name }).click();
    await dialog
      .getByRole("button", { name: `Change exercise: ${fixtures.exercises.facePull.name}` })
      .click();

    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();

    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("searchbox", { name: "Exercise" })).toBeHidden();
    await expect(dialog.getByText(fixtures.exercises.facePull.name, { exact: true })).toBeVisible();
  });

  test("returns to the exercise list when clearing", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add movement" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add movement" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.facePull.name);
    await page.getByRole("radio", { name: fixtures.exercises.facePull.name }).click();

    await dialog.getByRole("button", { name: "Clear", exact: true }).click();

    await expect(dialog.getByRole("searchbox", { name: "Exercise" })).toHaveValue("");
    await expect(dialog.getByRole("spinbutton", { name: "Sets", exact: true })).toBeHidden();
  });

  test("describes each progression method", async ({ page }) => {
    const progression = page.getByRole("group", { name: "Progression" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add movement" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.facePull.name);

    await page.getByRole("radio", { name: fixtures.exercises.facePull.name }).click();

    await expect(progression.getByRole("radio", { name: "Double progression" })).toHaveAccessibleDescription(
      "Add reps up to the range top, then weight",
    );
    await expect(progression.getByRole("radio", { name: "Linear progression" })).toHaveAccessibleDescription(
      "Add weight after every successful session",
    );
    await expect(progression.getByRole("radio", { name: "Rep progression" })).toHaveAccessibleDescription(
      "Add a rep each session",
    );
    await expect(progression.getByRole("radio", { name: "No progression" })).toHaveAccessibleDescription(
      "Keep the same target",
    );
  });

  test("shows the hint of the selected progression method only", async ({ page }) => {
    const progression = page.getByRole("group", { name: "Progression" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add movement" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.facePull.name);
    await page.getByRole("radio", { name: fixtures.exercises.facePull.name }).click();

    await expect(
      progression.getByText("Add reps up to the range top, then weight", { exact: true }),
    ).toBeVisible();
    await expect(
      progression.getByText("Add weight after every successful session", { exact: true }),
    ).toBeHidden();

    await progression.getByText("Linear progression", { exact: true }).click();

    await expect(
      progression.getByText("Add weight after every successful session", { exact: true }),
    ).toBeVisible();
    await expect(
      progression.getByText("Add reps up to the range top, then weight", { exact: true }),
    ).toBeHidden();
  });

  test("offers only the applicable progressions for a bodyweight exercise", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add movement" });
    const progression = page.getByRole("group", { name: "Progression" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add movement" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.facePull.name);
    await page.getByRole("radio", { name: fixtures.exercises.facePull.name }).click();
    await progression.getByText("Linear progression", { exact: true }).click();
    await dialog
      .getByRole("button", { name: `Change exercise: ${fixtures.exercises.facePull.name}` })
      .click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.hangingLegRaise.name);

    await page
      .getByRole("radio", {
        name: `${fixtures.exercises.hangingLegRaise.name} ${fixtures.categories.abs.name}`,
        exact: true,
      })
      .click();

    await expect(progression.getByRole("radio")).toHaveCount(3);
    await expect(progression.getByRole("radio", { name: "Double progression" })).toBeChecked();
    await expect(progression.getByRole("radio", { name: "Rep progression" })).not.toBeChecked();
    await expect(progression.getByRole("radio", { name: "No progression" })).not.toBeChecked();
  });

  test("offers only the applicable progressions for an AMRAP instruction", async ({ page }) => {
    const progression = page.getByRole("group", { name: "Progression" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add movement" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.facePull.name);
    await page.getByRole("radio", { name: fixtures.exercises.facePull.name }).click();

    await page.getByRole("button", { name: "AMRAP", exact: true }).click();

    await expect(progression.getByRole("radio")).toHaveCount(3);
    await expect(progression.getByRole("radio", { name: "Linear progression" })).toBeChecked();
    await expect(progression.getByRole("radio", { name: "Rep progression" })).not.toBeChecked();
    await expect(progression.getByRole("radio", { name: "No progression" })).not.toBeChecked();
  });

  test("clears the AMRAP choice", async ({ page }) => {
    const progression = page.getByRole("group", { name: "Progression" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add movement" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.facePull.name);
    await page.getByRole("radio", { name: fixtures.exercises.facePull.name }).click();
    await page.getByRole("button", { name: "AMRAP", exact: true }).click();

    await expect(page.getByRole("spinbutton", { name: "Max reps", exact: true })).toBeHidden();
    await expect(progression.getByRole("radio", { name: "Linear progression" })).toBeChecked();

    await page.getByRole("button", { name: "Clear", exact: true }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.facePull.name);
    await page.getByRole("radio", { name: fixtures.exercises.facePull.name }).click();

    await expect(page.getByRole("button", { name: "AMRAP", exact: true })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(page.getByRole("spinbutton", { name: "Max reps", exact: true })).toHaveValue("12");
    await expect(progression.getByRole("radio", { name: "Double progression" })).toBeChecked();
  });

  test("raises the max reps to the min reps when leaving AMRAP", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add movement" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.facePull.name);
    await page.getByRole("radio", { name: fixtures.exercises.facePull.name }).click();
    await page.getByRole("button", { name: "AMRAP", exact: true }).click();
    await page.getByRole("spinbutton", { name: "Reps", exact: true }).fill("15");

    await page.getByRole("button", { name: "AMRAP", exact: true }).click();

    await expect(page.getByRole("spinbutton", { name: "Max reps", exact: true })).toHaveValue("15");
  });

  test("shows the exercise of the instruction when editing", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Edit exercise" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Legs", exact: true }).click();

    await page
      .getByRole("listitem", { name: fixtures.exercises.hangingLegRaise.name, exact: true })
      .getByRole("button", { name: "Edit exercise" })
      .click();

    await expect(dialog.getByText(fixtures.exercises.hangingLegRaise.name, { exact: true })).toBeVisible();
    await expect(dialog.getByText(fixtures.categories.abs.name, { exact: true })).toBeVisible();
    await expect(dialog.getByText("Bodyweight", { exact: true })).toBeVisible();
    await expect(dialog.getByRole("searchbox", { name: "Exercise" })).toBeHidden();
  });

  test("keeps the exercise of the instruction when cancelling the change", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Edit exercise" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Legs", exact: true }).click();
    await page
      .getByRole("listitem", { name: fixtures.exercises.hangingLegRaise.name, exact: true })
      .getByRole("button", { name: "Edit exercise" })
      .click();
    await dialog
      .getByRole("button", { name: `Change exercise: ${fixtures.exercises.hangingLegRaise.name}` })
      .click();

    await expect(dialog.getByRole("spinbutton", { name: "Sets", exact: true })).toBeHidden();

    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();

    await expect(dialog.getByRole("searchbox", { name: "Exercise" })).toBeHidden();
    await expect(dialog.getByText(fixtures.exercises.hangingLegRaise.name, { exact: true })).toBeVisible();
    await expect(dialog.getByRole("spinbutton", { name: "Sets", exact: true })).toBeVisible();
  });

  test("shows the empty state when no exercise matches", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await page.getByRole("button", { name: "Add movement" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill("zzz");

    await expect(page.getByText("No exercises match", { exact: true })).toBeVisible();
  });

  test("lists the variants of a movement", async ({ page }) => {
    const [movement] = fixtures.builder.plan.sections.push.movements;
    const variants = page.getByRole("list", { name: `Variants of ${movement!.name}` });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await expect(page.getByText("Pick 1 of 2", { exact: true })).toHaveCount(1);
    await expect(variants.getByRole("listitem")).toHaveCount(2);
    await expect(variants.getByText("A", { exact: true })).toBeVisible();
    await expect(variants.getByText("B", { exact: true })).toBeVisible();
    await expect(
      variants.getByRole("button", {
        name: `Remove ${fixtures.exercises.independentChestPress.name}`,
        exact: true,
      }),
    ).toBeVisible();
  });

  test("shows the header of a movement with a single variant", async ({ page }) => {
    const movement = page.getByRole("listitem", { name: "Shoulder vertical push", exact: true });
    const exercise = fixtures.exercises.overheadPressSeatedDumbbells.name;

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await expect(movement.getByRole("button", { name: "Rename Shoulder vertical push" })).toBeVisible();
    await expect(movement.getByRole("button", { name: "Remove Shoulder vertical push" })).toBeVisible();
    await expect(movement.getByRole("link", { name: exercise, exact: true })).toBeVisible();
    await expect(movement.getByRole("button", { name: `Remove ${exercise}`, exact: true })).toBeHidden();
    await expect(movement.getByRole("button", { name: `Move ${exercise} up` })).toBeHidden();
    await expect(movement.getByText("Pick 1 of", { exact: false })).toBeHidden();
  });

  test("blocks moving the first movement up and the last one down", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await expect(page.getByRole("button", { name: "Move Chest horizontal push up" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Move Chest horizontal push up" })).toHaveAttribute(
      "title",
      "Already the first movement",
    );
    await expect(page.getByRole("button", { name: "Move Chest horizontal push down" })).toBeEnabled();
    await expect(page.getByRole("button", { name: "Move Shoulder isolation down" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Move Shoulder isolation down" })).toHaveAttribute(
      "title",
      "Already the last movement",
    );
    await expect(page.getByRole("button", { name: "Move Shoulder isolation up" })).toBeEnabled();
  });

  test("blocks moving the first variant up and the last one down", async ({ page }) => {
    const first = fixtures.exercises.superHorizontalBenchPress.name;
    const last = fixtures.exercises.independentChestPress.name;

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await expect(page.getByRole("button", { name: `Move ${first} up` })).toBeDisabled();
    await expect(page.getByRole("button", { name: `Move ${first} up` })).toHaveAttribute(
      "title",
      "Already the first variant",
    );
    await expect(page.getByRole("button", { name: `Move ${first} down` })).toBeEnabled();
    await expect(page.getByRole("button", { name: `Move ${last} down` })).toBeDisabled();
    await expect(page.getByRole("button", { name: `Move ${last} down` })).toHaveAttribute(
      "title",
      "Already the last variant",
    );
    await expect(page.getByRole("button", { name: `Move ${last} up` })).toBeEnabled();
  });

  test("prefills a new variant with the target of the first one", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add variant" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add variant to Chest horizontal push" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.pecDeck.name);
    await page.getByRole("radio", { name: fixtures.exercises.pecDeck.name }).click();

    await expect(dialog.getByRole("spinbutton", { name: "Sets", exact: true })).toHaveValue("4");
    await expect(dialog.getByRole("spinbutton", { name: "Reps", exact: true })).toHaveValue("5");
    await expect(dialog.getByRole("spinbutton", { name: "Max reps", exact: true })).toHaveValue("5");

    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();

    await expect(dialog).toBeHidden();
  });

  test("rejects a duplicate movement name", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add movement" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add movement" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.facePull.name);
    await page.getByRole("radio", { name: fixtures.exercises.facePull.name }).click();
    await page.getByRole("textbox", { name: "Movement name" }).fill("chest HORIZONTAL push");
    await dialog.getByRole("button", { name: "Add movement" }).click();

    await expect(
      dialog.getByText("This section already has a movement with this name", { exact: true }),
    ).toBeVisible();
  });

  test("rejects renaming a movement to a taken name", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Rename Shoulder isolation" }).click();

    await expect(page.getByRole("textbox", { name: "Movement name" })).toBeFocused();

    await page.getByRole("textbox", { name: "Movement name" }).fill("Chest horizontal push");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(
      page.getByText("This section already has a movement with this name", { exact: true }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Cancel", exact: true }).click();

    await expect(page.getByRole("button", { name: "Rename Shoulder isolation" })).toBeVisible();
  });

  test("rejects a duplicate exercise in a movement", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add variant" });

    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add variant to Chest horizontal push" }).click();
    await page
      .getByRole("searchbox", { name: "Exercise" })
      .fill(fixtures.exercises.superHorizontalBenchPress.name);
    await page.getByRole("radio", { name: fixtures.exercises.superHorizontalBenchPress.name }).click();
    await dialog.getByRole("button", { name: "Add variant" }).click();

    await expect(dialog.getByText("This movement already has this exercise", { exact: true })).toBeVisible();
  });

  test("shows the error when renaming a movement fails", async ({ page }) => {
    await page.route("**/api/plans/*/section/*/movement/*/rename", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await page.getByRole("button", { name: "Rename Shoulder isolation" }).click();
    await page.getByRole("textbox", { name: "Movement name" }).fill("Side delts");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not rename the movement", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("button", { name: "Rename Shoulder isolation" })).toBeVisible();
  });

  test("shows the error when adding a variant fails", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add variant" });

    await page.route("**/api/plans/*/section/*/movement/*/exercise-instruction", (route) =>
      route.fulfill({ status: 500 }),
    );
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();
    await page.getByRole("button", { name: "Add variant to Chest horizontal push" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.pecDeck.name);
    await page.getByRole("radio", { name: fixtures.exercises.pecDeck.name }).click();
    await dialog.getByRole("button", { name: "Add variant" }).click();

    await expect(dialog.getByText("Could not add the variant", { exact: true })).toBeVisible();

    await dialog.getByRole("button", { name: "Clear", exact: true }).click();

    await expect(dialog.getByRole("searchbox", { name: "Exercise" })).toBeVisible();
  });

  test("shows the error when moving a movement fails", async ({ page }) => {
    await page.route("**/api/plans/*/section/*/movement/*/position", (route) =>
      route.fulfill({ status: 500 }),
    );
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await page.getByRole("button", { name: "Move Shoulder isolation up" }).click();

    await expect(page.getByText("Could not move Shoulder isolation", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("button", { name: "Move Shoulder isolation down" })).toBeDisabled();
  });

  test("shows the error when removing a movement fails", async ({ page }) => {
    await page.route("**/api/plans/*/section/*/movement/*", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await page.getByRole("button", { name: "Remove Shoulder isolation" }).click();

    await expect(page.getByText("Could not remove Shoulder isolation", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("button", { name: "Rename Shoulder isolation" })).toBeVisible();
  });

  test("focuses the plan name when renaming", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await page.getByRole("button", { name: `Rename ${fixtures.builder.plan.name}` }).click();

    await expect(page.getByLabel("Plan name")).toBeFocused();
    await expect(page.getByRole("button", { name: "More actions" })).toBeHidden();
  });

  test("cancels renaming the plan with Escape", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: `Rename ${fixtures.builder.plan.name}` }).click();
    await page.getByLabel("Plan name").fill("Arms");

    await page.getByLabel("Plan name").press("Escape");

    await expect(page.getByLabel("Plan name")).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: fixtures.builder.plan.name })).toBeVisible();
    await expect(page.getByRole("button", { name: "More actions" })).toBeVisible();
  });

  test("focuses the plan description when editing", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await page.getByRole("button", { name: fixtures.builder.plan.description }).click();

    await expect(page.getByLabel("Description")).toBeFocused();
  });

  test("focuses the new section name", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await page.getByRole("button", { name: "New section" }).click();

    await expect(page.getByLabel("New section")).toBeFocused();
  });

  test("shows the error when finalizing the plan fails", async ({ page }) => {
    await page.route("**/api/plans/*/finalize", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await page.getByRole("button", { name: "Finalize" }).click();

    await expect(page.getByText("Could not finalize the plan")).toBeVisible();

    await page.reload();

    await expect(page.getByText("Draft", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Finalize" })).toBeVisible();
  });

  test("shows the error when renaming the plan fails", async ({ page }) => {
    await page.route("**/api/plans/*/rename", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await page.getByRole("button", { name: `Rename ${fixtures.builder.plan.name}` }).click();
    await page.getByLabel("Plan name").fill("PPL v2");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not rename the plan")).toBeVisible();

    await page.reload();

    await expect(page.getByRole("heading", { level: 1, name: fixtures.builder.plan.name })).toBeVisible();
  });

  test("shows the error when saving the plan description fails", async ({ page }) => {
    await page.route("**/api/plans/*/description", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await page.getByRole("button", { name: fixtures.builder.plan.description }).click();
    await page.getByLabel("Description").fill("Upper body twice, legs once.");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not save the description")).toBeVisible();

    await page.reload();

    await expect(page.getByText(fixtures.builder.plan.description)).toBeVisible();
    await expect(page.getByText("Upper body twice, legs once.")).toBeHidden();
  });

  test("shows the error when creating a section fails", async ({ page }) => {
    await page.route("**/api/plans/*/section", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await page.getByRole("button", { name: "New section" }).click();
    await page.getByLabel("New section").fill("Arms");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not create a section")).toBeVisible();

    await page.reload();

    await expect(page.getByRole("heading", { level: 2, name: "Arms", exact: true })).toBeHidden();
  });

  test("shows the error when renaming a section fails", async ({ page }) => {
    await page.route("**/api/plans/*/section/*/rename", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await page.getByRole("button", { name: "Rename Push", exact: true }).click();
    await page.getByLabel("Section name").fill("Push A");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not rename the section")).toBeVisible();

    await page.reload();

    await expect(page.getByRole("heading", { level: 2, name: "Push", exact: true })).toBeVisible();
  });

  test("shows the error when removing a section fails", async ({ page }) => {
    await page.route("**/api/plans/*/section/*", (route) =>
      route.request().method() === "DELETE" ? route.fulfill({ status: 500 }) : route.continue(),
    );
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    await page.getByRole("button", { name: "Remove Push", exact: true }).click();
    await page.getByRole("button", { name: "Remove", exact: true }).click();

    await expect(page.getByText("Could not remove the section")).toBeVisible();

    await page.reload();

    await expect(page.getByRole("heading", { level: 2, name: "Push", exact: true })).toBeVisible();
  });

  test("shows the error when saving the warm-up fails", async ({ page }) => {
    await page.route("**/api/plans/*/section/*/warmup", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await page.getByRole("button", { name: "Warm-up" }).click();
    await page.getByLabel("Warm-up").fill("5 minutes on the rower");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not save the warm-up")).toBeVisible();

    await page.reload();

    await expect(page.getByText("5 minutes on the rower")).toBeHidden();
  });

  test("shows the error when saving the cool-down fails", async ({ page }) => {
    await page.route("**/api/plans/*/section/*/cooldown", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await page.getByRole("button", { name: "Cool-down" }).click();
    await page.getByLabel("Cool-down").fill("Chest and lat stretch, 2 minutes each");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not save the cool-down")).toBeVisible();

    await page.reload();

    await expect(page.getByText("Chest and lat stretch, 2 minutes each")).toBeHidden();
  });

  test("shows the error when adding a movement fails", async ({ page }) => {
    await page.route("**/api/plans/*/section/*/movement", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await page.getByRole("button", { name: "Add movement" }).click();
    await page.getByRole("searchbox", { name: "Exercise" }).fill(fixtures.exercises.facePull.name);
    await page.getByRole("radio", { name: fixtures.exercises.facePull.name }).click();
    await page.getByRole("textbox", { name: "Movement name" }).fill("Rear delts");
    await page.getByRole("spinbutton", { name: "Sets", exact: true }).fill("3");
    await page.getByRole("spinbutton", { name: "Reps", exact: true }).fill("12");
    await page.getByRole("spinbutton", { name: "Max reps", exact: true }).fill("15");
    await page
      .getByRole("dialog", { name: "Add movement" })
      .getByRole("button", { name: "Add movement" })
      .click();

    await expect(page.getByText("Could not add the movement")).toBeVisible();

    await page.reload();

    await expect(
      page.getByRole("link", { name: fixtures.exercises.facePull.name, exact: true }),
    ).toBeHidden();
  });

  test("shows the error when saving an exercise instruction fails", async ({ page }) => {
    await page.route("**/api/plans/*/section/*/exercise-instruction/*", (route) =>
      route.fulfill({ status: 500 }),
    );
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await page
      .getByRole("listitem", { name: fixtures.exercises.superHorizontalBenchPress.name, exact: true })
      .getByRole("button", { name: "Edit exercise" })
      .click();
    await page.getByRole("spinbutton", { name: "Sets", exact: true }).fill("5");
    await page
      .getByRole("dialog", { name: "Edit exercise" })
      .getByRole("button", { name: "Save", exact: true })
      .click();

    await expect(page.getByText("Could not save the exercise")).toBeVisible();

    await page.reload();

    await expect(
      page
        .getByRole("listitem", { name: fixtures.exercises.superHorizontalBenchPress.name, exact: true })
        .getByText("4×5", { exact: true }),
    ).toBeVisible();
  });

  test("shows the error when moving an exercise instruction fails", async ({ page }) => {
    await page.route("**/api/plans/*/section/*/movement/*/exercise-instruction/*/position", (route) =>
      route.fulfill({ status: 500 }),
    );
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await page
      .getByRole("button", { name: `Move ${fixtures.exercises.independentChestPress.name} up` })
      .click();

    await expect(
      page.getByText(`Could not move ${fixtures.exercises.independentChestPress.name}`),
    ).toBeVisible();

    await page.reload();

    await expect(
      page.getByRole("button", { name: `Move ${fixtures.exercises.superHorizontalBenchPress.name} up` }),
    ).toBeDisabled();
  });

  test("shows the error when removing an exercise instruction fails", async ({ page }) => {
    await page.route("**/api/plans/*/section/*/exercise-instruction/*", (route) =>
      route.request().method() === "DELETE" ? route.fulfill({ status: 500 }) : route.continue(),
    );
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    await page.getByRole("button", { name: "Details: Push", exact: true }).click();

    await page
      .getByRole("button", {
        name: `Remove ${fixtures.exercises.superHorizontalBenchPress.name}`,
        exact: true,
      })
      .click();

    await expect(
      page.getByText(`Could not remove ${fixtures.exercises.superHorizontalBenchPress.name}`),
    ).toBeVisible();

    await page.reload();

    await expect(
      page.getByRole("link", { name: fixtures.exercises.superHorizontalBenchPress.name, exact: true }),
    ).toBeVisible();
  });

  test("toggles the sets per category", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);
    const toggle = page.getByRole("button", { name: "Toggle sets per category", exact: true });
    const list = page.getByRole("list", { name: "Sets per category", exact: true });

    await expect(list).toBeHidden();

    await toggle.click();

    await expect(list).toBeVisible();

    await toggle.click();

    await expect(list).toBeHidden();
  });

  test("shows the sets per category over one pass through the plan", async ({ page }) => {
    await page.goto(`/plans/${fixtures.builder.plan.id}`);

    const chest = page.getByRole("listitem", { name: "Chest: 7 (primary: 7, secondary: 0)", exact: true });
    const sideDelts = page.getByRole("listitem", {
      name: "Side delts: 4.5 (primary: 3, secondary: 3)",
      exact: true,
    });

    await page.getByRole("button", { name: "Toggle sets per category", exact: true }).click();

    await expect(chest).toBeVisible();
    await expect(chest.getByRole("img")).toHaveCount(1);
    await expect(chest.getByRole("img", { name: "Primary: 7", exact: true })).toBeVisible();
    await expect(sideDelts).toBeVisible();
    await expect(sideDelts.getByRole("img")).toHaveCount(2);
    await expect(sideDelts.getByRole("img", { name: "Primary: 3", exact: true })).toBeVisible();
    await expect(sideDelts.getByRole("img", { name: "Secondary: 3", exact: true })).toBeVisible();
  });
});

test.describe("Plan - athlete", () => {
  test.use({ storageState: ".auth/athlete.json" });

  test("shows the finalized plan as read-only", async ({ page }) => {
    await page.goto(`/plans/${fixtures.athlete.plan.id}`);
    await page.getByRole("button", { name: "More actions" }).click();

    await expect(page.getByText("Finalized", { exact: true })).toBeVisible();
    await expect(page.getByText("Edit to change the outline.", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Edit" })).toBeEnabled();
    await expect(page.getByRole("menuitem", { name: "Copy plan" })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Archive" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Finalize" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Restore" })).toBeHidden();
    await expect(page.getByRole("menuitem", { name: "Delete" })).toBeHidden();
  });

  test("shows the error when enabling editing fails", async ({ page }) => {
    await page.route("**/api/plans/*/editing/enable", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.athlete.plan.id}`);

    await page.getByRole("button", { name: "Edit" }).click();

    await expect(page.getByText("Could not enable editing")).toBeVisible();

    await page.reload();

    await expect(page.getByText("Finalized", { exact: true })).toBeVisible();
  });

  test("shows the error when archiving the plan fails", async ({ page }) => {
    await page.route("**/api/plans/*/archive", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/plans/${fixtures.athlete.plan.id}`);

    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Archive" }).click();
    await page.getByRole("dialog", { name: "Archive plan" }).getByRole("button", { name: "Archive" }).click();

    await expect(page.getByText("Could not archive the plan")).toBeVisible();

    await page.reload();

    await expect(page.getByText("Finalized", { exact: true })).toBeVisible();
  });
});

test.describe("Plan - archivist", () => {
  test.use({ storageState: ".auth/archivist.json" });

  test("blocks restoring the archived plan while another plan is editable", async ({ page }) => {
    await page.goto(`/plans/${fixtures.archivist.archivedPlan.id}`);

    await expect(page.getByText("Archived", { exact: true })).toBeVisible();
    await expect(page.getByText("Restore to use it again.", { exact: true })).toBeHidden();
    await expect(page.getByRole("button", { name: "Restore" })).toHaveAccessibleDescription(
      "Archive the current plan first",
    );
    await expect(page.getByRole("button", { name: "Restore" })).toBeDisabled();
  });

  test("shows the categories without sets as zero", async ({ page }) => {
    await page.goto(`/plans/${fixtures.archivist.plan.id}`);

    const abs = page.getByRole("listitem", { name: "Abs: 0 (primary: 0, secondary: 0)", exact: true });

    await page.getByRole("button", { name: "Toggle sets per category", exact: true }).click();

    await expect(abs).toBeVisible();
    await expect(abs.getByRole("img")).toHaveCount(0);
  });
});

test.describe("Plan - hoarder", () => {
  test.use({ storageState: ".auth/hoarder.json" });

  test("blocks adding a section at the limit", async ({ page }) => {
    await page.goto(`/plans/${fixtures.hoarder.plan.id}`);

    await expect(page.getByRole("button", { name: "New section" })).toHaveAccessibleDescription(
      "Remove a section to add a new one",
    );
    await expect(page.getByRole("button", { name: "New section" })).toBeDisabled();
  });

  test("blocks adding a movement at the limit", async ({ page }) => {
    await page.goto(`/plans/${fixtures.hoarder.plan.id}`);
    await page.getByRole("button", { name: "Details: Everything", exact: true }).click();

    await expect(page.getByRole("button", { name: "Add movement" })).toHaveAccessibleDescription(
      "Remove a movement to add a new one",
    );
    await expect(page.getByRole("button", { name: "Add movement" })).toBeDisabled();
  });
});
