import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Exercises from "+exercises";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/exercises/add";

const form = new FormData();
form.append("file", mocks.png);
form.append("name", mocks.exerciseName);
form.append("description", mocks.exerciseDescription);
form.append("resistance", mocks.exerciseResistance);
form.append("laterality", mocks.exerciseLaterality);
form.append("loadStep", mocks.exerciseLoadStep);

const temporary = tools.Filename.fromString(`${mocks.temporaryFileId}.png`);
const final = temporary.withExtension(v.parse(tools.Extension, "webp"));

const inspection = {
  width: v.parse(tools.ImageWidth, 4000),
  height: v.parse(tools.ImageHeight, 4000),
  mime: tools.Mimes.png.mime,
  size: tools.Size.fromKb(100),
};

describe(`POST ${url}`, async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "POST" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - file - extension", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.fileWithoutExtension);

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "extension.type");
  });

  test("validation - file - extension - trailing dot", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.fileWithTrailingDot);

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "extension.type");
  });

  test("validation - name - missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.png);

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.name.type");
  });

  test("validation - name - invalid", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.png);
    form.append("name", "a".repeat(129));

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.name.invalid");
  });

  test("validation - description - missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.png);
    form.append("name", mocks.exerciseName);

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.description.type");
  });

  test("validation - description - invalid", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.png);
    form.append("name", mocks.exerciseName);
    form.append("description", "a".repeat(257));

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.description.invalid");
  });

  test("validation - resistance - missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.png);
    form.append("name", mocks.exerciseName);
    form.append("description", mocks.exerciseDescription);

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.resistance.invalid");
  });

  test("validation - resistance - invalid", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.png);
    form.append("name", mocks.exerciseName);
    form.append("description", mocks.exerciseDescription);
    form.append("resistance", "invalid");

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.resistance.invalid");
  });

  test("validation - laterality - missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.png);
    form.append("name", mocks.exerciseName);
    form.append("description", mocks.exerciseDescription);
    form.append("resistance", mocks.exerciseResistance);

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.laterality.invalid");
  });

  test("validation - laterality - invalid", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.png);
    form.append("name", mocks.exerciseName);
    form.append("description", mocks.exerciseDescription);
    form.append("resistance", mocks.exerciseResistance);
    form.append("laterality", "invalid");

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.laterality.invalid");
  });

  test("validation - load step - missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.png);
    form.append("name", mocks.exerciseName);
    form.append("description", mocks.exerciseDescription);
    form.append("resistance", mocks.exerciseResistance);
    form.append("laterality", mocks.exerciseLaterality);

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.load.step.invalid");
  });

  test("validation - load step - invalid", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.png);
    form.append("name", mocks.exerciseName);
    form.append("description", mocks.exerciseDescription);
    form.append("resistance", mocks.exerciseResistance);
    form.append("laterality", mocks.exerciseLaterality);
    form.append("loadStep", "invalid");

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.load.step.invalid");
  });

  test("CatalogIsManagedByAdmin", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValueOnce(mocks.temporaryFileId);

    const response = await server.request(
      url,
      { method: "POST", headers: mocks.correlationIdHeaders, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "catalog.is.managed.by.admin");
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("ExerciseLoadStepIsApplicable", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValueOnce(mocks.temporaryFileId);

    const form = new FormData();
    form.append("file", mocks.png);
    form.append("name", mocks.exerciseName);
    form.append("description", mocks.exerciseDescription);
    form.append("resistance", mocks.exerciseResistance);
    form.append("laterality", mocks.exerciseLaterality);
    form.append("loadStep", Exercises.VO.ExerciseLoadStepOptions.none);

    const response = await server.request(
      url,
      { method: "POST", headers: mocks.correlationIdHeaders, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "exercise.load.step.is.applicable");
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("ExerciseNameIsUnique", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.System.IdProvider, "generate"))
      .mockReturnValueOnce(mocks.temporaryFileId)
      .mockReturnValueOnce(mocks.exerciseId);
    spies
      .use(spyOn(di.Adapters.Exercises.GetExerciseNameCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(1));

    const response = await server.request(
      url,
      { method: "POST", headers: mocks.correlationIdHeaders, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "exercise.name.is.unique");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("ExerciseImageConstraints - maxSide - width", async () => {
    const width = v.parse(tools.ImageWidth, 4100);
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue({ ...inspection, width });
    spies
      .use(spyOn(di.Adapters.Exercises.GetExerciseNameCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.image.constraints");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("ExerciseImageConstraints - maxSide - height", async () => {
    const height = v.parse(tools.ImageHeight, 4100);
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue({ ...inspection, height });
    spies
      .use(spyOn(di.Adapters.Exercises.GetExerciseNameCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.image.constraints");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("ExerciseImageConstraints - size", async () => {
    const size = tools.Size.fromMB(100);
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue({ ...inspection, size });
    spies
      .use(spyOn(di.Adapters.Exercises.GetExerciseNameCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.image.constraints");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("ExerciseImageConstraints - mime", async () => {
    const mime = tools.Mimes.text.mime;
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue({ ...inspection, mime });
    spies
      .use(spyOn(di.Adapters.Exercises.GetExerciseNameCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(url, { method: "POST", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.image.constraints");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("happy path", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using imageProcessorProcess = spyOn(di.Adapters.System.ImageProcessor, "process");
    using remoteFileStoragePutFromPath = spyOn(di.Adapters.System.RemoteFileStorage, "putFromPath");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.System.IdProvider, "generate"))
      .mockReturnValueOnce(mocks.temporaryFileId)
      .mockReturnValueOnce(mocks.exerciseId);
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue(inspection);
    spies
      .use(spyOn(di.Adapters.Exercises.GetExerciseNameCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(
      url,
      { method: "POST", headers: mocks.correlationIdHeaders, body: form },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ id: mocks.exerciseId });
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(final);
    expect(imageProcessorProcess).toHaveBeenCalledWith({
      maxSide: 540,
      strategy: "in_place",
      to: "webp",
      // @ts-expect-error Asymmetric matcher
      input: expect.any(tools.FilePathAbsolute),
    });
    expect(remoteFileStoragePutFromPath).toHaveBeenCalledWith({
      key: mocks.exerciseImageKey,
      // @ts-expect-error Asymmetric matcher
      path: expect.any(tools.FilePathAbsolute),
    });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericExerciseAddedEvent]);
  });
});
