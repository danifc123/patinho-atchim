import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createConsentRepository } from "../../../src/main/store/consent-repository";

describe("ConsentRepository", () => {
  let directory: string;
  let filePath: string;

  beforeEach(async () => {
    directory = await mkdtemp(path.join(tmpdir(), "patinho-"));
    filePath = path.join(directory, "consent.json");
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it.each(["accepted", "declined"] as const)("deveria lembrar a escolha %s", (choice) => {
    createConsentRepository(filePath).save(choice);

    expect(createConsentRepository(filePath).load()).toBe(choice);
  });

  it("deveria devolver null quando ainda não houve escolha", () => {
    expect(createConsentRepository(filePath).load()).toBeNull();
  });

  it.each(["{ quebrado", '{"choice":"sim"}', "null"])(
    "deveria devolver null, e nunca consentimento, quando o conteúdo é %s",
    async (content) => {
      await writeFile(filePath, content);

      expect(createConsentRepository(filePath).load()).toBeNull();
    },
  );
});
