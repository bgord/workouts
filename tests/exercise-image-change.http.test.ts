import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/exercises/${mocks.exerciseId}/image`;

const form = new FormData();
form.append("file", mocks.png);

const temporary = tools.Filename.fromString(`${mocks.temporaryFileId}.png`);
const final = temporary.withExtension(v.parse(tools.Extension, "webp"));

const inspection = {
  width: v.parse(tools.ImageWidth, 100),
  height: v.parse(tools.ImageHeight, 100),
  mime: tools.Mimes.png.mime,
  size: tools.Size.fromKb(100),
};

describe("PATCH /api/exercises/:exerciseId/image", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "PATCH" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - file - extension", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.fileWithoutExtension);

    const response = await server.request(url, { method: "PATCH", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "extension.type");
  });

  test("validation - file - extension - trailing dot", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);

    const form = new FormData();
    form.append("file", mocks.fileWithTrailingDot);

    const response = await server.request(url, { method: "PATCH", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "extension.type");
  });

  test("ExerciseExists", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValueOnce(mocks.temporaryFileId);
    spies.use(spyOn(di.Adapters.Exercises.GetExerciseQuery, "execute")).mockResolvedValue(null);

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.correlationIdHeaders, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "exercise.exists");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("CatalogIsManagedByAdmin", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValueOnce(mocks.temporaryFileId);
    spies.use(spyOn(di.Adapters.Exercises.GetExerciseQuery, "execute")).mockResolvedValue(mocks.exercise);

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.correlationIdHeaders, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "catalog.is.managed.by.admin");
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("ExerciseImageConstraints - maxSide - width", async () => {
    const width = v.parse(tools.ImageWidth, 4100);
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.temporaryFileId);
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue({ ...inspection, width });
    spies.use(spyOn(di.Adapters.Exercises.GetExerciseQuery, "execute")).mockResolvedValue(mocks.exercise);

    const response = await server.request(url, { method: "PATCH", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.image.constraints");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("ExerciseImageConstraints - maxSide - height", async () => {
    const height = v.parse(tools.ImageHeight, 4100);
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.temporaryFileId);
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue({ ...inspection, height });
    spies.use(spyOn(di.Adapters.Exercises.GetExerciseQuery, "execute")).mockResolvedValue(mocks.exercise);

    const response = await server.request(url, { method: "PATCH", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.image.constraints");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("ExerciseImageConstraints - size", async () => {
    const size = tools.Size.fromMB(100);
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.temporaryFileId);
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue({ ...inspection, size });
    spies.use(spyOn(di.Adapters.Exercises.GetExerciseQuery, "execute")).mockResolvedValue(mocks.exercise);

    const response = await server.request(url, { method: "PATCH", body: form }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "exercise.image.constraints");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("ExerciseImageConstraints - mime", async () => {
    const mime = tools.Mimes.text.mime;
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.adminAuth);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.temporaryFileId);
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue({ ...inspection, mime });
    spies.use(spyOn(di.Adapters.Exercises.GetExerciseQuery, "execute")).mockResolvedValue(mocks.exercise);

    const response = await server.request(url, { method: "PATCH", body: form }, mocks.ip);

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
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValueOnce(mocks.temporaryFileId);
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue(inspection);
    spies.use(spyOn(di.Adapters.Exercises.GetExerciseQuery, "execute")).mockResolvedValue(mocks.exercise);

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.correlationIdHeaders, body: form },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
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
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericExerciseImageChangedEvent]);
  });
});
