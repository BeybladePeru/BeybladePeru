import { test, before } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

// El modulo lee JWT_SECRET y JWT_EXPIRES_IN al cargarse: se fijan antes de importarlo
process.env.JWT_SECRET = "secreto-de-prueba-unitaria";
process.env.JWT_EXPIRES_IN = "1h";

let util: typeof import("../../src/utils/jwt.util");
before(async () => {
  util = await import("../../src/utils/jwt.util");
});

const payload = { id: 7, email: "jugador@beyblade.pe", role: "BEYBLADER" as const };

test("generateToken produce un JWT que verifyToken decodifica con el mismo payload", () => {
  const token = util.generateToken(payload);
  assert.equal(token.split(".").length, 3);
  const decoded = util.verifyToken(token);
  assert.equal(decoded.id, payload.id);
  assert.equal(decoded.email, payload.email);
  assert.equal(decoded.role, payload.role);
});

test("el token expira segun JWT_EXPIRES_IN (1 h)", () => {
  const decoded = jwt.decode(util.generateToken(payload)) as { iat: number; exp: number };
  assert.equal(decoded.exp - decoded.iat, 3600);
});

test("verifyToken rechaza un token firmado con otro secreto", () => {
  const ajeno = jwt.sign(payload, "otro-secreto");
  assert.throws(() => util.verifyToken(ajeno), { message: "Token inválido" });
});

test("verifyToken rechaza un token expirado con un mensaje especifico", () => {
  const vencido = jwt.sign({ ...payload, exp: Math.floor(Date.now() / 1000) - 10 }, process.env.JWT_SECRET!);
  assert.throws(() => util.verifyToken(vencido), { message: "Token expirado" });
});

test("verifyToken rechaza texto que no es un JWT", () => {
  assert.throws(() => util.verifyToken("no-es-un-token"), { message: "Token inválido" });
});

test("decodeToken lee el payload sin verificar y devuelve null si no puede", () => {
  const ajeno = jwt.sign(payload, "otro-secreto");
  assert.equal(util.decodeToken(ajeno)?.email, payload.email);
  assert.equal(util.decodeToken("basura"), null);
});
