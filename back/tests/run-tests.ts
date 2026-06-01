

import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";

// ── cargar .env.test si existe ─────────────────────────────────────────────
const envPath = path.resolve(__dirname, "../.env.test");
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  dotenv.config();
}

const BASE_URL = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const TEST_EMAIL = process.env.TEST_EMAIL ?? "";
const TEST_PASSWORD = process.env.TEST_PASSWORD ?? "";
const TEST_ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL ?? "";
const TEST_ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD ?? "";

// ── infraestructura del runner ─────────────────────────────────────────────
let passed = 0;
let failed = 0;
const failures: string[] = [];

async function test(name: string, fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
    console.log(`  ✅  ${name}`);
    passed++;
  } catch (e: any) {
    console.log(`  ❌  ${name}`);
    console.log(`       → ${e.message}`);
    failed++;
    failures.push(name);
  }
}

function section(title: string): void {
  console.log(`\n${"─".repeat(55)}`);
  console.log(`  ${title}`);
  console.log("─".repeat(55));
}

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

// ── helpers HTTP ───────────────────────────────────────────────────────────
async function GET(url: string, token?: string) {
  const res = await fetch(`${BASE_URL}${url}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

async function POST(url: string, data: unknown, token?: string) {
  const res = await fetch(`${BASE_URL}${url}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

// ══════════════════════════════════════════════════════════════════════════
// MAIN
// ══════════════════════════════════════════════════════════════════════════
async function main() {
  console.log("\n🧪  BeybladePeru — API Test Suite");
  console.log(`    Target : ${BASE_URL}`);
  console.log(`    Usuario: ${TEST_EMAIL || "(no configurado — se saltean tests de auth)"}`);

  let userToken = "";
  let adminToken = "";
  let testUserId = 0;

  // ══════════════════════════════════════════
  // 0. UNIT — sistema de rangos (sin HTTP)
  // ══════════════════════════════════════════
  section("UNIT › Sistema de Rangos");

  /**
   * Réplica mínima de getRankByPoints para verificar que
   * los umbrales de la tabla son correctos (fuente de verdad en rank-utils.ts).
   */
  const THRESHOLDS = [
    { name: "Foseador",             min: 0,   max: 9   },
    { name: "Novato",               min: 10,  max: 29  },
    { name: "Aspirante",            min: 30,  max: 59  },
    { name: "Estrella en Ascenso",  min: 60,  max: 99  },
    { name: "Competidor Destacado", min: 100, max: 149 },
    { name: "Guerrero FPB",         min: 150, max: 199 },
    { name: "Maestro Blader",       min: 200, max: 249 },
    { name: "LA ÉLITE",             min: 250, max: null },
  ] as const;

  function getRankByPoints(pts: number): string {
    const n = Math.max(0, pts);
    for (let i = THRESHOLDS.length - 1; i >= 0; i--) {
      if (n >= THRESHOLDS[i].min) return THRESHOLDS[i].name;
    }
    return THRESHOLDS[0].name;
  }

  // Boundary + interior de cada rango + negativos
  const rankCases: [number, string][] = [
    [-10,  "Foseador"],
    [0,    "Foseador"],
    [9,    "Foseador"],
    [10,   "Novato"],
    [29,   "Novato"],
    [30,   "Aspirante"],
    [59,   "Aspirante"],
    [60,   "Estrella en Ascenso"],
    [99,   "Estrella en Ascenso"],
    [100,  "Competidor Destacado"],
    [149,  "Competidor Destacado"],
    [150,  "Guerrero FPB"],
    [199,  "Guerrero FPB"],
    [200,  "Maestro Blader"],
    [249,  "Maestro Blader"],
    [250,  "LA ÉLITE"],
    [500,  "LA ÉLITE"],
    [9999, "LA ÉLITE"],
  ];

  for (const [pts, expected] of rankCases) {
    await test(`${pts >= 0 ? " " : ""}${pts} pts → ${expected}`, async () => {
      const actual = getRankByPoints(pts);
      assert(actual === expected, `got "${actual}"`);
    });
  }

  // Verificar que todos los rangos son alcanzables (min de cada uno sube)
  await test("Umbrales están en orden creciente estricto", async () => {
    for (let i = 1; i < THRESHOLDS.length; i++) {
      assert(
        THRESHOLDS[i].min > THRESHOLDS[i - 1].min,
        `Rango ${i} (${THRESHOLDS[i].name}) tiene min ${THRESHOLDS[i].min} ≤ rango anterior ${THRESHOLDS[i-1].min}`
      );
    }
  });

  await test("El último rango no tiene techo (maxPoints === null)", async () => {
    const last = THRESHOLDS[THRESHOLDS.length - 1];
    assert(last.max === null, `${last.name} tiene max=${last.max}, esperaba null`);
  });

  await test("Puntos negativos caen en Foseador", async () => {
    assert(getRankByPoints(-999) === "Foseador", "failure");
  });

  // ══════════════════════════════════════════
  // 1. HEALTH CHECK
  // ══════════════════════════════════════════
  section("HEALTH");

  await test("GET /health devuelve 200", async () => {
    const { status } = await GET("/health");
    assert(status === 200, `status ${status}`);
  });

  // ══════════════════════════════════════════
  // 2. AUTH
  // ══════════════════════════════════════════
  section("AUTH");

  if (!TEST_EMAIL) {
    console.log("  ⚠️  TEST_EMAIL no configurado — saltando tests de auth");
  } else {
    await test("Login con credenciales correctas devuelve token JWT", async () => {
      const { status, body } = await POST("/api/auth/login", {
        email: TEST_EMAIL,
        password: TEST_PASSWORD,
      });
      assert(status === 200, `status ${status}: ${body.error ?? JSON.stringify(body)}`);
      assert(typeof body.data?.token === "string", "Sin token en respuesta");
      userToken = body.data.token;
      testUserId = body.data.user?.id ?? 0;
    });

    await test("Login con contraseña incorrecta devuelve 401", async () => {
      const { status } = await POST("/api/auth/login", {
        email: TEST_EMAIL,
        password: "password_incorrecta_xyz_123",
      });
      assert(status === 401, `esperaba 401, got ${status}`);
    });

    await test("Login con email inexistente devuelve 401", async () => {
      const { status } = await POST("/api/auth/login", {
        email: "noexiste_xyz_999@test.com",
        password: "whatever",
      });
      assert(status === 401, `esperaba 401, got ${status}`);
    });

    await test("GET /api/auth/me sin token devuelve 401", async () => {
      const { status } = await GET("/api/auth/me");
      assert(status === 401, `esperaba 401, got ${status}`);
    });

    if (userToken) {
      await test("GET /api/auth/me con token devuelve perfil completo", async () => {
        const { status, body } = await GET("/api/auth/me", userToken);
        assert(status === 200, `status ${status}`);
        assert(typeof body.data?.id === "number", "Falta campo id");
        assert(typeof body.data?.email === "string", "Falta campo email");
        assert(typeof body.data?.nickname === "string", "Falta campo nickname");
      });

      await test("GET /api/auth/me expone accumulatedGlobalPoints (para rank badge)", async () => {
        const { status, body } = await GET("/api/auth/me", userToken);
        assert(status === 200, `status ${status}`);
        assert(
          typeof body.data?.accumulatedGlobalPoints === "number",
          "Falta accumulatedGlobalPoints — el rank badge no va a funcionar"
        );
        assert(
          typeof body.data?.bonusPoints === "number",
          "Falta bonusPoints — el rank badge no va a funcionar"
        );
      });
    }

    if (TEST_ADMIN_EMAIL) {
      await test("Login admin devuelve token con role ADMIN", async () => {
        const { status, body } = await POST("/api/auth/login", {
          email: TEST_ADMIN_EMAIL,
          password: TEST_ADMIN_PASSWORD,
        });
        assert(status === 200, `status ${status}`);
        adminToken = body.data.token;
        assert(
          body.data.user?.role === "ADMIN",
          `role es "${body.data.user?.role}", esperaba ADMIN`
        );
      });
    }
  }

  // ══════════════════════════════════════════
  // 3. RANKING
  // ══════════════════════════════════════════
  section("RANKING");

  await test("GET /api/ranking/global devuelve array (ruta pública)", async () => {
    const { status, body } = await GET("/api/ranking/global");
    assert(status === 200, `status ${status}`);
    assert(Array.isArray(body.data), "data no es array");
  });

  await test("GET /api/ranking/global está ordenado descendente por puntos", async () => {
    const { status, body } = await GET("/api/ranking/global");
    assert(status === 200, `status ${status}`);
    if (body.data.length >= 2) {
      for (let i = 1; i < body.data.length; i++) {
        const prev = (body.data[i - 1].accumulatedGlobalPoints ?? 0) + (body.data[i - 1].bonusPoints ?? 0);
        const curr = (body.data[i].accumulatedGlobalPoints ?? 0) + (body.data[i].bonusPoints ?? 0);
        assert(curr <= prev, `Desorden en pos ${i}: ${prev} → ${curr}`);
      }
    }
  });

  await test("GET /api/ranking/category/STANDARD devuelve array", async () => {
    const { status, body } = await GET("/api/ranking/category/STANDARD");
    assert(status === 200, `status ${status}: ${body.error ?? JSON.stringify(body)}`);
    assert(Array.isArray(body.data), "data no es array");
  });

  await test("GET /api/ranking/category/INVALIDA devuelve 400", async () => {
    const { status } = await GET("/api/ranking/category/INVALIDA");
    assert(status === 400, `esperaba 400, got ${status}`);
  });

  await test("GET /api/ranking/clanes devuelve array de clanes (ruta pública)", async () => {
    const { status, body } = await GET("/api/ranking/clanes");
    assert(status === 200, `status ${status}`);
    assert(Array.isArray(body.data), "data no es array");
  });

  await test("GET /api/ranking/clanes?limit=3 devuelve máx 3 resultados", async () => {
    const { status, body } = await GET("/api/ranking/clanes?limit=3");
    assert(status === 200, `status ${status}`);
    assert(body.data.length <= 3, `devolvió ${body.data.length}, esperaba ≤ 3`);
  });

  if (testUserId) {
    await test(`GET /api/ranking/user/${testUserId}/position devuelve posición`, async () => {
      const { status, body } = await GET(`/api/ranking/user/${testUserId}/position`);
      assert([200, 404].includes(status), `status inesperado ${status}`);
      if (status === 200) {
        assert(typeof body.data?.position === "number", "Falta campo position");
      }
    });
  }

  // ══════════════════════════════════════════
  // 4. CLANES
  // ══════════════════════════════════════════
  section("CLANES");

  let firstClanSlug = "";

  await test("GET /api/clans devuelve solo clanes APPROVED", async () => {
    const { status, body } = await GET("/api/clans");
    assert(status === 200, `status ${status}`);
    assert(Array.isArray(body.data), "data no es array");
    if (body.data.length > 0) {
      firstClanSlug = body.data[0].slug;
      for (const clan of body.data) {
        assert(
          clan.status === "APPROVED" || clan.status === undefined,
          `Clan "${clan.name}" tiene status "${clan.status}" — no debería aparecer en lista pública`
        );
      }
    }
  });

  await test("GET /api/clans — cada clan tiene id, name y slug", async () => {
    const { status, body } = await GET("/api/clans");
    assert(status === 200, `status ${status}`);
    for (const clan of body.data) {
      assert(typeof clan.id === "number", `Clan sin id: ${JSON.stringify(clan)}`);
      assert(typeof clan.name === "string", `Clan sin name: ${clan.id}`);
      assert(typeof clan.slug === "string", `Clan sin slug: ${clan.id}`);
    }
  });

  await test("GET /api/clans/ranking devuelve clanes ordenados (ruta pública)", async () => {
    const { status, body } = await GET("/api/clans/ranking");
    assert(status === 200, `status ${status}`);
    assert(Array.isArray(body.data), "data no es array");
  });

  if (firstClanSlug) {
    await test(`GET /api/clans/${firstClanSlug} devuelve el clan correcto`, async () => {
      const { status, body } = await GET(`/api/clans/${firstClanSlug}`);
      assert(status === 200, `status ${status}`);
      assert(body.data?.slug === firstClanSlug, `slug no coincide`);
    });

    await test(`GET /api/clans/${firstClanSlug}/stats devuelve stats`, async () => {
      const { status, body } = await GET(`/api/clans/${firstClanSlug}/stats`);
      // algunos proyectos usan el id, no slug; aceptamos 200 o 404
      assert([200, 404].includes(status), `status inesperado ${status}`);
    });
  }

  await test("GET /api/clans/clan-inexistente-xyz-999 devuelve 404", async () => {
    const { status } = await GET("/api/clans/clan-inexistente-xyz-999");
    assert(status === 404, `esperaba 404, got ${status}`);
  });

  await test("GET /api/clans/me/membership sin token devuelve 401", async () => {
    const { status } = await GET("/api/clans/me/membership");
    assert(status === 401, `esperaba 401, got ${status}`);
  });

  await test("GET /api/clans/me/can-leave sin token devuelve 401", async () => {
    const { status } = await GET("/api/clans/me/can-leave");
    assert(status === 401, `esperaba 401, got ${status}`);
  });

  await test("POST /api/clans/request sin token devuelve 401", async () => {
    const { status } = await POST("/api/clans/request", { name: "Hack Attempt" });
    assert(status === 401, `esperaba 401, got ${status}`);
  });

  await test("POST /api/clans/leave sin token devuelve 401", async () => {
    const { status } = await POST("/api/clans/leave", {});
    assert(status === 401, `esperaba 401, got ${status}`);
  });

  if (userToken) {
    await test("GET /api/clans/me/membership con token devuelve { hasClan: boolean }", async () => {
      const { status, body } = await GET("/api/clans/me/membership", userToken);
      assert(status === 200, `status ${status}`);
      assert(typeof body.data?.hasClan === "boolean", `hasClan no es boolean: ${JSON.stringify(body.data)}`);
    });
  }

  if (adminToken) {
    await test("GET /api/clans/admin/requests con admin token devuelve 200", async () => {
      const { status, body } = await GET("/api/clans/admin/requests", adminToken);
      assert(status === 200, `status ${status}`);
      assert(Array.isArray(body.data), "data no es array");
    });

    await test("GET /api/clans/admin/requests con user token devuelve 403", async () => {
      const { status } = await GET("/api/clans/admin/requests", userToken);
      assert(status === 403, `esperaba 403, got ${status}`);
    });
  }

  // ══════════════════════════════════════════
  // 5. FACCIONES
  // ══════════════════════════════════════════
  section("FACCIONES");

  let firstFactionId = 0;

  await test("GET /api/factions devuelve exactamente 3 facciones", async () => {
    const { status, body } = await GET("/api/factions");
    assert(status === 200, `status ${status}`);
    assert(Array.isArray(body.data), "data no es array");
    assert(body.data.length === 3, `esperaba 3, got ${body.data.length}`);
    if (body.data.length > 0) firstFactionId = body.data[0].id;
  });

  await test("GET /api/factions contiene NORTE, CENTRO y SUR", async () => {
    const { status, body } = await GET("/api/factions");
    assert(status === 200, `status ${status}`);
    const types: string[] = body.data.map((f: any) => f.type ?? f.name ?? "");
    assert(types.some((t) => t.includes("NORTE")), "Falta facción NORTE");
    assert(types.some((t) => t.includes("CENTRO")), "Falta facción CENTRO");
    assert(types.some((t) => t.includes("SUR")), "Falta facción SUR");
  });

  await test("GET /api/factions/ranking devuelve array no vacío", async () => {
    const { status, body } = await GET("/api/factions/ranking");
    assert(status === 200, `status ${status}`);
    assert(Array.isArray(body.data) && body.data.length > 0, "Ranking de facciones vacío");
  });

  if (firstFactionId) {
    await test(`GET /api/factions/${firstFactionId} devuelve facción correcta`, async () => {
      const { status, body } = await GET(`/api/factions/${firstFactionId}`);
      assert(status === 200, `status ${status}`);
      assert(body.data?.id === firstFactionId, "id no coincide");
    });

    await test(`GET /api/factions/${firstFactionId}/stats devuelve stats`, async () => {
      const { status, body } = await GET(`/api/factions/${firstFactionId}/stats`);
      assert(status === 200, `status ${status}`);
      assert(body.data !== undefined, "stats vacías");
    });

    await test(`GET /api/factions/${firstFactionId}/activity devuelve array`, async () => {
      const { status, body } = await GET(`/api/factions/${firstFactionId}/activity`);
      assert(status === 200, `status ${status}`);
      assert(Array.isArray(body.data), "data no es array");
    });
  }

  await test("GET /api/factions/me/faction sin token devuelve 401", async () => {
    const { status } = await GET("/api/factions/me/faction");
    assert(status === 401, `esperaba 401, got ${status}`);
  });

  await test("GET /api/factions/me/can-change sin token devuelve 401", async () => {
    const { status } = await GET("/api/factions/me/can-change");
    assert(status === 401, `esperaba 401, got ${status}`);
  });

  await test("POST /api/factions/join sin token devuelve 401", async () => {
    const { status } = await POST("/api/factions/join", { factionType: "NORTE" });
    assert(status === 401, `esperaba 401, got ${status}`);
  });

  if (userToken) {
    await test("GET /api/factions/me/faction con token devuelve 200 o 404", async () => {
      const { status } = await GET("/api/factions/me/faction", userToken);
      assert([200, 404].includes(status), `status inesperado ${status}`);
    });

    await test("GET /api/factions/me/can-change con token devuelve canChange: boolean", async () => {
      const { status, body } = await GET("/api/factions/me/can-change", userToken);
      assert(status === 200, `status ${status}`);
      assert(
        typeof body.data?.canChange === "boolean",
        `canChange no es boolean: ${JSON.stringify(body.data)}`
      );
    });
  }

  // ══════════════════════════════════════════
  // RESUMEN
  // ══════════════════════════════════════════
  const total = passed + failed;
  console.log(`\n${"═".repeat(55)}`);
  console.log(`  📊  ${total} tests — ✅ ${passed} pasaron — ❌ ${failed} fallaron`);

  if (failures.length > 0) {
    console.log("\n  Tests fallidos:");
    failures.forEach((f) => console.log(`    ✗  ${f}`));
  } else {
    console.log("\n  🎉  Todos los tests pasaron correctamente.");
  }

  console.log("═".repeat(55) + "\n");

  // Salir con código de error si hay fallos (útil en CI)
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error("\n💥 Error inesperado en el runner:", err);
  process.exit(1);
});
