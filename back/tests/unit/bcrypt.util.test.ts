import { test } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, comparePassword } from "../../src/utils/bcrypt.util";

test("hashPassword no devuelve la contraseña en claro y usa bcrypt con costo 10", async () => {
  const hash = await hashPassword("ClaveSegura123");
  assert.notEqual(hash, "ClaveSegura123");
  assert.match(hash, /^\$2[aby]\$10\$/);
});

test("dos hashes de la misma contraseña son distintos (salt aleatoria)", async () => {
  const [a, b] = await Promise.all([hashPassword("misma"), hashPassword("misma")]);
  assert.notEqual(a, b);
});

test("comparePassword acepta la contraseña correcta y rechaza otra", async () => {
  const hash = await hashPassword("ClaveSegura123");
  assert.equal(await comparePassword("ClaveSegura123", hash), true);
  assert.equal(await comparePassword("claveSegura123", hash), false);
});
