import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const SRC = new URL("../src/", import.meta.url).pathname;

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

const sources = files(SRC).filter((path) => /\.(ts|tsx)$/.test(path));

test("aucun any explicite dans src", () => {
  const offenders = sources.filter((path) => /:\s*any\b|<any>|as any\b/.test(readFileSync(path, "utf8")));
  assert.deepEqual(offenders, []);
});

test("les composants n'accèdent jamais à Supabase directement", () => {
  const offenders = sources
    .filter((path) => path.includes("/components/"))
    .filter((path) => /@supabase\/|@\/lib\/supabase/.test(readFileSync(path, "utf8")));
  assert.deepEqual(offenders, []);
});

test("la clé service_role n'est jamais utilisée côté web", () => {
  const offenders = sources.filter((path) => /SERVICE_ROLE/.test(readFileSync(path, "utf8")));
  assert.deepEqual(offenders, []);
});

test("aucune couleur en dur hors des tokens", () => {
  const css = files(join(SRC, "styles")).filter((path) => path.endsWith(".css") && !path.endsWith("tokens.css"));
  const offenders = css.filter((path) => /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(readFileSync(path, "utf8")));
  assert.deepEqual(offenders, []);
});
