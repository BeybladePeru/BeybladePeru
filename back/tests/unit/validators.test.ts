import { test, describe } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response, NextFunction } from "express";
import {
  registerSchemaWithMatch,
  loginSchema,
  verifyEmailSchema,
  resetPasswordSchema,
  validateLogin,
} from "../../src/validators/auth.validator";
import { createEventSchema, manageRegistrationSchema } from "../../src/validators/event.validator";
import { CreateClanRequestSchema, UpdateMemberRoleSchema } from "../../src/validators/clan.validator";
import { JoinFactionSchema } from "../../src/validators/faction.validator";

const registroValido = {
  email: "nuevo@beyblade.pe",
  password: "ClaveSegura123",
  confirmPassword: "ClaveSegura123",
  nickname: "blader_01",
  firstName: "Ana",
  lastName: "Quispe",
};

const mensajes = (r: { success: boolean; error?: { errors: { message: string }[] } }) =>
  r.success ? [] : r.error!.errors.map((e) => e.message);

describe("registro", () => {
  test("acepta un registro valido", () => {
    assert.equal(registerSchemaWithMatch.safeParse(registroValido).success, true);
  });
  test("rechaza contraseñas que no coinciden", () => {
    const r = registerSchemaWithMatch.safeParse({ ...registroValido, confirmPassword: "Otra12345" });
    assert.deepEqual(mensajes(r), ["Las contraseñas no coinciden"]);
  });
  test("rechaza contraseñas de menos de 8 caracteres", () => {
    const r = registerSchemaWithMatch.safeParse({ ...registroValido, password: "corta", confirmPassword: "corta" });
    assert.ok(mensajes(r).includes("La contraseña debe tener al menos 8 caracteres"));
  });
  test("rechaza nicknames con caracteres no permitidos", () => {
    const r = registerSchemaWithMatch.safeParse({ ...registroValido, nickname: "blader 01!" });
    assert.ok(mensajes(r).includes("El nickname solo puede contener letras, números y guiones bajos"));
  });
  test("rechaza emails mal formados", () => {
    assert.equal(loginSchema.safeParse({ email: "no-es-email", password: "x" }).success, false);
  });
});

describe("verificacion y recuperacion", () => {
  test("el codigo de verificacion debe tener 6 digitos", () => {
    assert.equal(verifyEmailSchema.safeParse({ userId: 1, code: "123456" }).success, true);
    assert.equal(verifyEmailSchema.safeParse({ userId: 1, code: "12345" }).success, false);
    assert.equal(verifyEmailSchema.safeParse({ userId: 1, code: "12a456" }).success, false);
  });
  test("el userId debe ser un entero positivo", () => {
    assert.equal(verifyEmailSchema.safeParse({ userId: 0, code: "123456" }).success, false);
  });
  test("el reseteo exige codigo numerico y contraseña de 8+ caracteres", () => {
    assert.equal(resetPasswordSchema.safeParse({ email: "a@b.pe", code: "654321", newPassword: "NuevaClave1" }).success, true);
    assert.equal(resetPasswordSchema.safeParse({ email: "a@b.pe", code: "654321", newPassword: "corta" }).success, false);
  });
});

describe("eventos, clanes y facciones", () => {
  test("un evento necesita nombre de 3+ caracteres, fecha ISO y categoria valida", () => {
    const base = { name: "Torneo Lima", date: "2026-12-05T15:00:00.000Z", category: "STANDARD" };
    assert.equal(createEventSchema.safeParse(base).success, true);
    assert.equal(createEventSchema.safeParse({ ...base, name: "TL" }).success, false);
    assert.equal(createEventSchema.safeParse({ ...base, date: "05/12/2026" }).success, false);
    assert.deepEqual(mensajes(createEventSchema.safeParse({ ...base, category: "OTRA" })), ["Categoría inválida"]);
  });
  test("una solicitud de inscripcion solo se aprueba o se rechaza", () => {
    assert.equal(manageRegistrationSchema.safeParse({ registrationId: 3, action: "approve" }).success, true);
    assert.equal(manageRegistrationSchema.safeParse({ registrationId: 3, action: "ignore" }).success, false);
  });
  test("los roles de clan y las facciones son valores cerrados", () => {
    assert.equal(UpdateMemberRoleSchema.safeParse({ role: "LIDER" }).success, true);
    assert.equal(UpdateMemberRoleSchema.safeParse({ role: "REY" }).success, false);
    assert.equal(JoinFactionSchema.safeParse({ factionType: "NORTE" }).success, true);
    assert.equal(JoinFactionSchema.safeParse({ factionType: "ESTE" }).success, false);
  });
  test("crear un clan valida el nombre", () => {
    assert.equal(CreateClanRequestSchema.safeParse({ name: "" }).success, false);
  });
});

describe("middleware validate", () => {
  const ejecutar = (body: unknown) => {
    let status = 200;
    let json: unknown;
    let siguio = false;
    const res = {
      status(code: number) { status = code; return this; },
      json(data: unknown) { json = data; return this; },
    } as unknown as Response;
    validateLogin({ body } as Request, res, (() => { siguio = true; }) as NextFunction);
    return { status, json: json as { success: boolean; details: { field: string }[] }, siguio };
  };

  test("deja pasar un cuerpo valido", () => {
    const r = ejecutar({ email: "a@b.pe", password: "x" });
    assert.equal(r.siguio, true);
    assert.equal(r.status, 200);
  });
  test("responde 400 con el detalle de los campos invalidos", () => {
    const r = ejecutar({ email: "malo" });
    assert.equal(r.siguio, false);
    assert.equal(r.status, 400);
    assert.equal(r.json.success, false);
    assert.deepEqual(r.json.details.map((d) => d.field).sort(), ["email", "password"]);
  });
});
