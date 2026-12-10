import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDailyCountRepository } from "../../../src/main/store/daily-count-repository";

describe("DailyCountRepository", () => {
  let directory: string;
  let filePath: string;

  beforeEach(async () => {
    directory = await mkdtemp(path.join(tmpdir(), "patinho-"));
    filePath = path.join(directory, "nested", "daily-count.json");
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it("deveria devolver o registro salvo, criando a pasta e sem deixar arquivo temporário", async () => {
    createDailyCountRepository(filePath).save({ day: "2026-12-09", count: 4 });

    const loaded = createDailyCountRepository(filePath).load();

    expect(loaded).toEqual({ day: "2026-12-09", count: 4 });
    expect(await readdir(path.dirname(filePath))).toEqual(["daily-count.json"]);
  });

  it("deveria devolver null quando o arquivo não existe", () => {
    expect(createDailyCountRepository(filePath).load()).toBeNull();
  });

  it.each([
    ["não é JSON", "{ quebrado"],
    ["é null", "null"],
    ["não tem o dia", '{"count":1}'],
    ["tem contagem em texto", '{"day":"2026-12-09","count":"1"}'],
    ["tem contagem negativa", '{"day":"2026-12-09","count":-1}'],
    ["tem contagem quebrada", '{"day":"2026-12-09","count":1.5}'],
  ])("deveria devolver null quando o conteúdo %s", async (_case, content) => {
    const flatPath = path.join(directory, "daily-count.json");
    await writeFile(flatPath, content);

    expect(createDailyCountRepository(flatPath).load()).toBeNull();
  });
});
