import { describe, expect, test } from "bun:test";
import * as Exercises from "+exercises";
import * as Measurements from "+measurements";
import * as Plans from "+plans";
import * as Workouts from "+workouts";

const commands = Object.entries({
  ...Exercises.Commands,
  ...Measurements.Commands,
  ...Plans.Commands,
  ...Workouts.Commands,
}).filter(([_, value]) => typeof value === "string");

describe("commands", () => {
  test.each(commands)("%s", (name, command) => {
    expect(command).toEqual(name);
  });
});
