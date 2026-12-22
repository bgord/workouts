import { describe, expect, test } from "bun:test";
import * as Exercises from "+exercises";
import * as Measurements from "+measurements";
import * as Plans from "+plans";
import * as Statistics from "+statistics";
import * as Workouts from "+workouts";

const brands = Object.entries({
  ...Exercises.VO,
  ...Measurements.VO,
  ...Plans.VO,
  ...Statistics.VO,
  ...Workouts.VO,
}).flatMap(([name, value]) =>
  value instanceof Object && "pipe" in value
    ? value.pipe.filter((action) => action.type === "brand").map((action) => [name, action.name])
    : [],
);

describe("brands", () => {
  test.each(brands)("%s", (name, brand) => {
    expect(brand).toEqual(name);
  });
});
