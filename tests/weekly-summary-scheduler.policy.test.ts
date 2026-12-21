import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Notifications from "+notifications";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("WeeklySummaryScheduler", async () => {
  const di = await bootstrap();
  const policy = new Notifications.Policies.WeeklySummaryScheduler({
    ...di.Tools,
    ...di.Adapters.System,
    JobDispatcher: di.Tools.JobDispatcher,
    UserDirectoryOHQ: di.Adapters.Auth.UserDirectoryOHQ,
  });

  test("onHourHasPassedEvent - outside schedule", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using listActiveUserIds = spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(listActiveUserIds).not.toHaveBeenCalled();
    expect(enqueue).not.toHaveBeenCalled();
  });

  test("onHourHasPassedEvent - no users", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds").mockResolvedValue([]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEventMondaySixAM),
    );

    expect(enqueue).not.toHaveBeenCalled();
  });

  test("onHourHasPassedEvent - one failed enqueue does not stop the others", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue")
      .mockRejectedValueOnce(new Error("busy"))
      .mockResolvedValueOnce(mocks.GenericWeeklySummaryComposeJob);
    using loggerError = spyOn(di.Adapters.System.Logger, "error");
    using _ = spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds").mockResolvedValue([
      mocks.userId,
      mocks.anotherUserId,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEventMondaySixAM),
    );

    expect(enqueue).toHaveBeenCalledTimes(2);
    expect(loggerError).toHaveBeenCalledTimes(1);
    expect(loggerError).toHaveBeenCalledWith({
      message: "Weekly summary compose job enqueue failed",
      component: "notifications",
      operation: "weekly_summary_scheduler_on_hour_has_passed_event",
      error: new Error("busy"),
      correlationId: mocks.correlationId,
      metadata: { userId: mocks.userId, weekIsoId: mocks.previousWeekIsoId },
    });
  });

  test("subscriptions", async () => {
    using eventBusOn = spyOn(di.Tools.EventBus, "on").mockImplementation(() => {});

    new Notifications.Policies.WeeklySummaryScheduler({
      ...di.Tools,
      ...di.Adapters.System,
      JobDispatcher: di.Tools.JobDispatcher,
      UserDirectoryOHQ: di.Adapters.Auth.UserDirectoryOHQ,
    });

    expect(eventBusOn).toHaveBeenCalledWith("HOUR_HAS_PASSED_EVENT", expect.any(Function));
  });

  test("onHourHasPassedEvent - one job per user", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds").mockResolvedValue([
      mocks.userId,
      mocks.anotherUserId,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEventMondaySixAM),
    );

    expect(enqueue).toHaveBeenCalledTimes(2);
    expect(enqueue).toHaveBeenNthCalledWith(1, mocks.GenericWeeklySummaryComposeJob);
    expect(enqueue).toHaveBeenNthCalledWith(2, {
      ...mocks.GenericWeeklySummaryComposeJob,
      payload: { userId: mocks.anotherUserId, weekIsoId: mocks.previousWeekIsoId },
    });
  });
});
