import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Body parts - empty", () => {
  test.use({ storageState: ".auth/empty.json" });

  test("blocks importing body part measurements until a body part is defined", async ({ page }) => {
    await page.goto("/measurements/body-parts");
    await page.getByRole("button", { name: "More actions" }).click();

    await expect(page.getByText("Add a body part from the menu to start measuring")).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Import body parts" })).toBeDisabled();
    await expect(page.getByRole("menu").getByRole("separator")).toBeHidden();
    await expect(page.getByRole("list", { name: "Body parts", exact: true })).toBeHidden();
  });

  test("shows the error when defining a body part fails", async ({ page }) => {
    await page.route("**/api/measurements/body-part", (route) => route.fulfill({ status: 500 }));
    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Manage" }).click();
    await page.getByPlaceholder("Left thigh").fill("Neck");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("Could not add the body part")).toBeVisible();

    await page.reload();

    await expect(page.getByText("Add a body part from the menu to start measuring")).toBeVisible();
  });
});

test.describe("Body parts - athlete", () => {
  test.use({ storageState: ".auth/athlete.json" });

  test("lists the defined body parts", async ({ page }) => {
    await page.goto("/measurements/body-parts");

    await expect(page.getByRole("heading", { level: 1, name: "Body parts" })).toBeVisible();
    await expect(page.getByRole("list", { name: "Body parts", exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.waist.name}` }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.chest.name}` }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.armRight.name}` }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.thighRight.name}` }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.calfRight.name}` }),
    ).toBeVisible();
  });

  test("lists the body parts with their measurement counts", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Body parts" });

    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Manage" }).click();

    await expect(
      dialog
        .getByRole("listitem", { name: fixtures.athlete.bodyParts.waist.name, exact: true })
        .getByText("12 measurements", { exact: true }),
    ).toBeVisible();
    await expect(
      dialog
        .getByRole("listitem", { name: fixtures.athlete.bodyParts.calfRight.name, exact: true })
        .getByText("Not measured yet", { exact: true }),
    ).toBeVisible();
  });

  test("lists the body part description", async ({ page }) => {
    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Manage" }).click();

    await expect(
      page
        .getByRole("dialog", { name: "Body parts" })
        .getByRole("listitem", { name: fixtures.athlete.bodyParts.waist.name, exact: true })
        .getByText(fixtures.athlete.bodyParts.waist.description, { exact: true }),
    ).toBeVisible();
  });

  test("shows the body part description read-only when measuring", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: `Measure ${fixtures.athlete.bodyParts.waist.name}` });

    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.waist.name}` }).click();

    await expect(
      dialog.getByText(fixtures.athlete.bodyParts.waist.description, { exact: true }),
    ).toBeVisible();
    await expect(dialog.getByRole("textbox", { name: "How to measure" })).toBeHidden();
  });

  test("hides the description when measuring a body part without one", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: `Measure ${fixtures.athlete.bodyParts.chest.name}` });

    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.chest.name}` }).click();

    await expect(dialog.getByText("How to measure", { exact: true })).toBeHidden();
  });

  test("opens the menu with ArrowDown and focuses the first item", async ({ page }) => {
    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: "More actions" }).focus();
    await page.keyboard.press("ArrowDown");

    await expect(page.getByRole("menuitem", { name: "Manage" })).toBeFocused();

    await page.getByRole("button", { name: "More actions" }).focus();
    await page.keyboard.press("ArrowDown");

    await expect(page.getByRole("menuitem", { name: "Manage" })).toBeFocused();
  });

  test("moves through the menu items with the keyboard", async ({ page }) => {
    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: "More actions" }).click();
    await page.keyboard.press("ArrowDown");

    await expect(page.getByRole("menu").getByRole("separator")).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Import body parts" })).toBeFocused();

    await page.keyboard.press("ArrowDown");

    await expect(page.getByRole("menuitem", { name: "Export" })).toBeFocused();

    await page.keyboard.press("ArrowDown");

    await expect(page.getByRole("menuitem", { name: "Manage" })).toBeFocused();

    await page.keyboard.press("ArrowUp");

    await expect(page.getByRole("menuitem", { name: "Export" })).toBeFocused();

    await page.keyboard.press("Home");

    await expect(page.getByRole("menuitem", { name: "Manage" })).toBeFocused();

    await page.keyboard.press("ArrowUp");

    await expect(page.getByRole("menuitem", { name: "Export" })).toBeFocused();

    await page.keyboard.press("Home");
    await page.keyboard.press("End");

    await expect(page.getByRole("menuitem", { name: "Export" })).toBeFocused();

    await page.keyboard.press("a");

    await expect(page.getByRole("menuitem", { name: "Export" })).toBeFocused();
  });

  test("closes the menu with Escape and returns focus to the trigger", async ({ page }) => {
    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: "More actions" }).click();
    await page.keyboard.press("Escape");

    await expect(page.getByRole("menuitem", { name: "Manage" })).toBeHidden();
    await expect(page.getByRole("button", { name: "More actions" })).toBeFocused();

    await page.keyboard.press("Escape");

    await expect(page.getByRole("button", { name: "More actions" })).toBeFocused();
  });

  test("marks the body part that was never measured", async ({ page }) => {
    await page.goto("/measurements/body-parts");

    await expect(
      page
        .getByRole("listitem", { name: fixtures.athlete.bodyParts.calfRight.name, exact: true })
        .getByText("Not measured yet", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.calfRight.name}` }),
    ).toBeVisible();
  });

  test("lists the history of a body part", async ({ page }) => {
    const history = page.getByRole("list", {
      name: `Details: ${fixtures.athlete.bodyParts.thighRight.name}`,
    });

    await page.goto("/measurements/body-parts");

    await page
      .getByRole("button", { name: `Details: ${fixtures.athlete.bodyParts.thighRight.name}`, exact: true })
      .click();

    await expect(history.getByRole("listitem")).toHaveCount(12);
    await expect(history.getByRole("listitem").first().getByText("59.2 cm", { exact: true })).toBeVisible();
    await expect(history.getByRole("listitem").last().getByText("58.0 cm", { exact: true })).toBeVisible();
    await expect(history.getByRole("img", { name: "Increase" })).toHaveCount(4);
    await expect(history.getByRole("img", { name: "Decrease" })).toHaveCount(3);
  });

  test("downloads the body part export", async ({ page }) => {
    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: "More actions" }).click();

    const download = page.waitForEvent("download");
    await page.getByRole("menuitem", { name: "Export" }).click();

    expect((await download).suggestedFilename()).toMatch(/\.csv$/);
  });

  test("downloads the body part import template", async ({ page }) => {
    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Import body parts" }).click();

    const download = page.waitForEvent("download");
    await page.getByRole("link", { name: "CSV template" }).click();

    expect((await download).suggestedFilename()).toMatch(/\.csv$/);
  });

  test("shows no change before the new measurement is typed", async ({ page }) => {
    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.waist.name}` }).click();

    await expect(
      page
        .getByRole("dialog", { name: `Measure ${fixtures.athlete.bodyParts.waist.name}` })
        .getByText("No change since", { exact: true }),
    ).toBeVisible();
  });

  test("shows the change since the latest measurement", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: `Measure ${fixtures.athlete.bodyParts.waist.name}` });

    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.waist.name}` }).click();
    await page.getByRole("spinbutton", { name: "Circumference" }).fill("150");

    await expect(dialog.getByRole("img", { name: "Increase" })).toBeVisible();
    await expect(dialog.getByText("since", { exact: true })).toBeVisible();
    await expect(dialog.getByText("No change since", { exact: true })).toBeHidden();
  });

  test("shows the error when measuring a body part fails", async ({ page }) => {
    await page.route("**/api/measurements/body-part/*/measure", (route) => route.fulfill({ status: 500 }));
    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.calfRight.name}` }).click();
    await page.getByRole("spinbutton", { name: "Circumference" }).fill("38.5");
    await page.getByRole("button", { name: "Log", exact: true }).click();

    await expect(page.getByText("Could not log the measurement")).toBeVisible();

    await page.reload();

    await expect(
      page
        .getByRole("listitem", { name: fixtures.athlete.bodyParts.calfRight.name, exact: true })
        .getByText("Not measured yet"),
    ).toBeVisible();
  });

  test("shows the error when correcting a body part measurement fails", async ({ page }) => {
    await page.route("**/api/measurements/body-part/measurement/*", (route) =>
      route.request().method() === "PATCH" ? route.fulfill({ status: 500 }) : route.continue(),
    );
    await page.goto("/measurements/body-parts");
    await page
      .getByRole("button", { name: `Details: ${fixtures.athlete.bodyParts.waist.name}`, exact: true })
      .click();

    await page
      .getByRole("button", { name: /^Correct measurement/ })
      .first()
      .click();
    await page.getByRole("spinbutton", { name: "Circumference" }).fill("39.5");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not correct the measurement")).toBeVisible();

    await page.reload();

    await expect(
      page
        .getByRole("listitem", { name: fixtures.athlete.bodyParts.waist.name, exact: true })
        .getByText("39.5 cm"),
    ).toBeHidden();
  });

  test("shows the error when renaming a body part fails", async ({ page }) => {
    await page.route("**/api/measurements/body-part/*", (route) =>
      route.request().method() === "PATCH" ? route.fulfill({ status: 500 }) : route.continue(),
    );
    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Manage" }).click();
    await page.getByRole("button", { name: `Rename ${fixtures.athlete.bodyParts.waist.name}` }).click();
    await page
      .getByRole("form", { name: `Rename ${fixtures.athlete.bodyParts.waist.name}` })
      .getByLabel("Body part name")
      .fill("Waist girth");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not save the body part")).toBeVisible();

    await page.reload();

    await expect(
      page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.waist.name}` }),
    ).toBeVisible();
  });

  test("shows the error when setting a body part description fails", async ({ page }) => {
    await page.route("**/api/measurements/body-part/*/description", (route) =>
      route.fulfill({ status: 500 }),
    );
    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Manage" }).click();
    await page.getByRole("button", { name: `Rename ${fixtures.athlete.bodyParts.chest.name}` }).click();
    await page
      .getByRole("form", { name: `Rename ${fixtures.athlete.bodyParts.chest.name}` })
      .getByLabel("How to measure")
      .fill("Relaxed, tape across the nipples");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not save the body part")).toBeVisible();

    await page.reload();
    await page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.chest.name}` }).click();

    await expect(page.getByText("Relaxed, tape across the nipples")).toBeHidden();
  });

  test("shows the error when deleting a body part fails", async ({ page }) => {
    await page.route("**/api/measurements/body-part/*", (route) =>
      route.request().method() === "DELETE" ? route.fulfill({ status: 500 }) : route.continue(),
    );
    await page.goto("/measurements/body-parts");

    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Manage" }).click();
    await page.getByRole("button", { name: `Delete ${fixtures.athlete.bodyParts.waist.name}` }).click();
    await page.getByRole("button", { name: "Delete", exact: true }).click();

    await expect(page.getByText("Could not delete the body part")).toBeVisible();

    await page.reload();

    await expect(
      page.getByRole("button", { name: `Measure ${fixtures.athlete.bodyParts.waist.name}` }),
    ).toBeVisible();
  });

  test("keeps the body parts open after cancelling the body part delete", async ({ page }) => {
    const bodyParts = page.getByRole("dialog", { name: "Body parts" });
    const bodyPartDelete = page.getByRole("dialog", { name: "Delete body part" });

    await page.goto("/measurements/body-parts");
    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Manage" }).click();
    await page.getByRole("button", { name: `Delete ${fixtures.athlete.bodyParts.waist.name}` }).click();

    await bodyPartDelete.getByRole("button", { name: "Cancel" }).click();

    await expect(bodyPartDelete).toBeHidden();
    await expect(bodyParts).toBeVisible();
  });
});
