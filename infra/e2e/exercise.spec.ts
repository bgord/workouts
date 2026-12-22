import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Exercise - athlete", () => {
  test.use({ storageState: ".auth/athlete.json" });

  test("shows the empty state for an exercise that was never trained", async ({ page }) => {
    await page.goto(`/catalog/exercise/${fixtures.exercises.bicepsCurlBarStraight.id}`);

    await expect(page.getByText("No sessions yet")).toBeVisible();
    await expect(page.getByRole("img", { name: "Progress" })).toBeHidden();
    await expect(page.getByRole("heading", { name: "History" })).toBeHidden();
  });

  test("shows the exercise details", async ({ page }) => {
    const categories = page.getByRole("list", { name: "Categories" });

    await page.goto(`/catalog/exercise/${fixtures.exercises.superHorizontalBenchPress.id}`);

    await expect(
      page.getByRole("heading", { level: 1, name: fixtures.exercises.superHorizontalBenchPress.name }),
    ).toBeVisible();
    await expect(page.getByText(fixtures.exercises.superHorizontalBenchPress.description)).toBeVisible();
    await expect(
      categories.getByRole("link", { name: `Primary ${fixtures.categories.chest.name}`, exact: true }),
    ).toBeVisible();
    await expect(
      categories.getByRole("link", { name: `Secondary ${fixtures.categories.frontDelts.name}`, exact: true }),
    ).toBeVisible();
    await expect(
      categories.getByRole("link", { name: `Secondary ${fixtures.categories.triceps.name}`, exact: true }),
    ).toBeVisible();
    await expect(page.getByText("2.5 kg", { exact: true })).toBeVisible();
  });

  test("shows the exercise read-only", async ({ page }) => {
    await page.goto(`/catalog/exercise/${fixtures.exercises.superHorizontalBenchPress.id}`);

    await expect(
      page.getByRole("button", { name: `Rename ${fixtures.exercises.superHorizontalBenchPress.name}` }),
    ).toBeHidden();
    await expect(page.getByRole("button", { name: "Change image" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Edit description" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Change load step: 2.5 kg" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Assign", exact: true })).toBeHidden();
    await expect(
      page.getByRole("button", { name: `Unassign ${fixtures.categories.chest.name}` }),
    ).toBeHidden();
    await expect(
      page.getByRole("combobox", { name: `Change role of ${fixtures.categories.chest.name}` }),
    ).toBeHidden();
    await expect(page.getByRole("button", { name: "More actions" })).toBeHidden();
  });

  test("shows the exercise stats", async ({ page }) => {
    await page.goto(`/catalog/exercise/${fixtures.exercises.superHorizontalBenchPress.id}`);

    await expect(
      page.getByRole("listitem", { name: "Sessions" }).getByText("8", { exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("listitem", { name: "Best volume" })).toContainText("kg");
    await expect(page.getByRole("link", { name: /^1RM/ })).toContainText("kg");
  });

  test("shows the exercise progress chart", async ({ page }) => {
    await page.goto(`/catalog/exercise/${fixtures.exercises.superHorizontalBenchPress.id}`);

    const chart = page.getByRole("img", { name: "Progress" });

    await expect(chart).toBeVisible();
    await expect(chart.getByRole("link")).toHaveCount(8);
  });

  test("lists the exercise history with the record session", async ({ page }) => {
    await page.goto(`/catalog/exercise/${fixtures.exercises.superHorizontalBenchPress.id}`);

    const history = page.getByRole("list", { name: "History" });

    await expect(history.getByRole("link")).toHaveCount(8);
    await expect(history.getByRole("img", { name: "1RM" })).toHaveCount(1);
  });

  test("shows the reps statistics of a bodyweight exercise", async ({ page }) => {
    await page.goto(`/catalog/exercise/${fixtures.exercises.hangingLegRaise.id}`);

    await expect(page.getByText("Bodyweight", { exact: true })).toBeVisible();
    await expect(page.getByText("None", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: /^Most reps/ }).getByText("15 reps", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("listitem", { name: "Best total reps" }).getByText("45 reps", { exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: "Most reps", exact: true })).toBeVisible();
    await expect(
      page.getByRole("img", { name: "Progress" }).getByRole("link", { name: / — 15 reps$/ }),
    ).toHaveCount(2);
    await expect(
      page.getByRole("list", { name: "History" }).getByRole("img", { name: "Most reps" }),
    ).toHaveCount(1);
  });

  test("shows the sides of a unilateral exercise", async ({ page }) => {
    await page.goto(`/catalog/exercise/${fixtures.exercises.legExtensionSingleLeg.id}`);

    await expect(page.getByText("Each side", { exact: true })).toBeVisible();
  });

  test("keeps the history session expanded and collapsed after reload", async ({ page }) => {
    await page.goto(`/catalog/exercise/${fixtures.exercises.superHorizontalBenchPress.id}`);

    const history = page.getByRole("list", { name: "History" });

    await history
      .getByRole("button", { name: /^Details: / })
      .first()
      .click();
    await page.reload();

    await expect(history.getByRole("listitem")).not.toHaveCount(8);

    await history
      .getByRole("button", { name: /^Details: / })
      .first()
      .click();
    await page.reload();

    await expect(history.getByRole("listitem")).toHaveCount(8);
  });
});

test.describe("Exercise - admin", () => {
  test.use({ storageState: ".auth/admin.json" });

  test("blocks deleting an exercise used in a plan", async ({ page }) => {
    await page.goto(`/catalog/exercise/${fixtures.exercises.superHorizontalBenchPress.id}`);
    await page.getByRole("button", { name: "More actions" }).click();

    await expect(page.getByRole("menuitem", { name: "Delete" })).toHaveAccessibleDescription(
      "Remove it from plans first",
    );
    await expect(page.getByRole("menuitem", { name: "Delete" })).toBeDisabled();
  });

  test("blocks assigning a fifth category", async ({ page }) => {
    await page.goto(`/catalog/exercise/${fixtures.exercises.latPullDownCable.id}`);

    await expect(page.getByRole("button", { name: "Assign", exact: true })).toHaveAccessibleDescription(
      "Unassign a category to add a new one",
    );
    await expect(page.getByRole("button", { name: "Assign", exact: true })).toBeDisabled();
  });

  test("shows the error when assigning a category fails", async ({ page }) => {
    const categories = page.getByRole("list", { name: "Categories" });

    await page.route("**/api/exercises/category/assign", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/catalog/exercise/${fixtures.exercises.superHorizontalBenchPress.id}`);

    await page.getByRole("button", { name: "Assign", exact: true }).click();
    await page.getByLabel("Category to assign").selectOption({ label: "Abs" });
    await page.getByRole("button", { name: "Assign", exact: true }).click();

    await expect(page.getByText("Could not change the categories")).toBeVisible();

    await page.reload();

    await expect(categories.getByRole("combobox", { name: "Change role of Abs" })).toBeHidden();
  });

  test("shows the error when setting a category role fails", async ({ page }) => {
    const role = page.getByRole("combobox", { name: `Change role of ${fixtures.categories.chest.name}` });

    await page.route("**/api/exercises/category/role-set", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/catalog/exercise/${fixtures.exercises.pecDeck.id}`);

    await role.selectOption({ label: "Secondary" });

    await expect(page.getByText("Could not change the categories")).toBeVisible();
    await expect(role).toHaveValue("primary");

    await page.reload();

    await expect(role).toHaveValue("primary");
  });

  test("shows the error when unassigning a category fails", async ({ page }) => {
    const categories = page.getByRole("list", { name: "Categories" });

    await page.route("**/api/exercises/category/unassign", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/catalog/exercise/${fixtures.exercises.pecDeck.id}`);

    await page.getByRole("button", { name: `Unassign ${fixtures.categories.chest.name}` }).click();

    await expect(page.getByText("Could not change the categories")).toBeVisible();

    await page.reload();

    await expect(
      categories.getByRole("button", { name: `Unassign ${fixtures.categories.chest.name}` }),
    ).toBeVisible();
  });

  test("focuses the exercise name when renaming", async ({ page }) => {
    await page.goto(`/catalog/exercise/${fixtures.exercises.pecDeck.id}`);

    await page.getByRole("button", { name: `Rename ${fixtures.exercises.pecDeck.name}` }).click();

    await expect(page.getByLabel("Exercise name")).toBeFocused();
    await expect(page.getByRole("button", { name: "More actions" })).toBeHidden();
  });

  test("shows the error when renaming an exercise fails", async ({ page }) => {
    await page.route("**/api/exercises/*", (route) =>
      route.request().method() === "PATCH" ? route.fulfill({ status: 500 }) : route.continue(),
    );
    await page.goto(`/catalog/exercise/${fixtures.exercises.pecDeck.id}`);

    await page.getByRole("button", { name: `Rename ${fixtures.exercises.pecDeck.name}` }).click();
    await page.getByLabel("Exercise name").fill("Pec deck fly");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not update the exercise")).toBeVisible();

    await page.reload();

    await expect(
      page.getByRole("heading", { level: 1, name: fixtures.exercises.pecDeck.name }),
    ).toBeVisible();
  });

  test("shows the error when editing the description fails", async ({ page }) => {
    await page.route("**/api/exercises/*", (route) =>
      route.request().method() === "PATCH" ? route.fulfill({ status: 500 }) : route.continue(),
    );
    await page.goto(`/catalog/exercise/${fixtures.exercises.pecDeck.id}`);

    await page.getByRole("button", { name: fixtures.exercises.pecDeck.description }).click();
    await page.getByLabel("Description").fill("Seated fly on the machine, squeeze at the front.");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not update the exercise")).toBeVisible();

    await page.reload();

    await expect(page.getByText("Seated fly on the machine, squeeze at the front.")).toBeHidden();
  });

  test("shows the error when changing the load step fails", async ({ page }) => {
    await page.route("**/api/exercises/*/load-step", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/catalog/exercise/${fixtures.exercises.pecDeck.id}`);

    await page.getByRole("button", { name: /^Change load step/ }).click();
    await page.getByRole("group", { name: "Load step" }).getByText("Dumbbells", { exact: true }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not change the load step", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("button", { name: "Change load step: Dumbbells" })).toBeHidden();
  });

  test("shows the error when changing the image fails", async ({ page }) => {
    const image = page.getByRole("img", { name: fixtures.exercises.pecDeck.name });

    await page.route("**/api/exercises/*/image", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/catalog/exercise/${fixtures.exercises.pecDeck.id}`);
    const before = await image.getAttribute("src");

    await page.getByRole("button", { name: "Change image", exact: true }).click();
    await page.getByLabel("Select image").setInputFiles("scripts/seed/assets/exercise.webp");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not change the image")).toBeVisible();

    await page.reload();

    await expect(image).toHaveAttribute("src", before ?? "");
  });

  test("shows the error when deleting an exercise fails", async ({ page }) => {
    await page.route("**/api/exercises/*", (route) =>
      route.request().method() === "DELETE" ? route.fulfill({ status: 500 }) : route.continue(),
    );
    await page.goto(`/catalog/exercise/${fixtures.exercises.pecDeck.id}`);

    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Delete" }).click();
    await page.getByRole("button", { name: "Delete", exact: true }).click();

    await expect(page.getByText("Could not delete the exercise")).toBeVisible();

    await page.reload();

    await expect(
      page.getByRole("heading", { level: 1, name: fixtures.exercises.pecDeck.name }),
    ).toBeVisible();
  });
});
