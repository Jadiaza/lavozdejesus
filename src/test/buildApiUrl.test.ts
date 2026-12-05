import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * Pruebas reales de construcción de URL.
 *
 * `buildApiUrl()` resuelve la base una sola vez al importar el módulo, por lo
 * que cada caso recarga el módulo con `vi.resetModules()` después de fijar
 * `VITE_API_BASE_URL`. Así se ejercita la función tal como la ejecuta la app,
 * sin sustituirla por un mock.
 */

type SheetsService = typeof import("@/services/sheetsService");

async function loadServiceWithBase(base: string | undefined): Promise<SheetsService> {
  vi.resetModules();
  vi.stubEnv("VITE_API_BASE_URL", base);
  return import("@/services/sheetsService");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("buildApiUrl con base relativa (VITE_API_BASE_URL=/)", () => {
  it("añade la extensión .php a /api/config", async () => {
    const { buildApiUrl } = await loadServiceWithBase("/");

    expect(buildApiUrl("/api/config")).toBe("/api/config.php");
  });

  it("añade la extensión .php a /api/liturgia", async () => {
    const { buildApiUrl } = await loadServiceWithBase("/");

    expect(buildApiUrl("/api/liturgia")).toBe("/api/liturgia.php");
  });

  it("no duplica la extensión cuando la ruta ya termina en .php", async () => {
    const { buildApiUrl } = await loadServiceWithBase("/");

    expect(buildApiUrl("/api/config.php")).toBe("/api/config.php");
  });

  it("tolera una base con barra final", async () => {
    const { buildApiUrl } = await loadServiceWithBase("http://localhost:8081/");

    expect(buildApiUrl("/api/capilla")).toBe("http://localhost:8081/api/capilla.php");
  });
});

describe("buildApiUrl con base absoluta", () => {
  it("antepone el dominio y añade .php", async () => {
    const { buildApiUrl } = await loadServiceWithBase("https://lavozdejesus.co");

    expect(buildApiUrl("/api/config")).toBe("https://lavozdejesus.co/api/config.php");
  });

  it("no duplica la extensión cuando la ruta ya termina en .php", async () => {
    const { buildApiUrl } = await loadServiceWithBase("https://lavozdejesus.co");

    expect(buildApiUrl("/api/config.php")).toBe("https://lavozdejesus.co/api/config.php");
  });

  it("respeta las rutas sin barra inicial", async () => {
    const { buildApiUrl } = await loadServiceWithBase("https://lavozdejesus.co");

    expect(buildApiUrl("api/santoral")).toBe("https://lavozdejesus.co/api/santoral.php");
  });
});

describe("buildApiUrl sin variable de entorno (comportamiento de producción)", () => {
  it("usa el dominio de producción y conserva la extensión", async () => {
    const { buildApiUrl } = await loadServiceWithBase(undefined);

    expect(buildApiUrl("/api/config")).toBe("https://lavozdejesus.co/api/config.php");
    expect(buildApiUrl("/api/config.php")).toBe("https://lavozdejesus.co/api/config.php");
  });
});

describe("getConfiguracion consulta la ruta con extensión", () => {
  it("pide /api/config.php cuando la base es relativa", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ skin: "adviento", nombre_tema: "Adviento" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { getConfiguracion } = await loadServiceWithBase("/");
    const config = await getConfiguracion();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/config.php");
    expect(config.skin).toBe("adviento");
  });

  it("registra un aviso con la URL y el código HTTP sin exponer datos sensibles", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("", { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const { getConfiguracion } = await loadServiceWithBase("/");
    const config = await getConfiguracion();

    expect(config).toEqual({});
    expect(warnSpy).toHaveBeenCalledTimes(1);

    const message = String(warnSpy.mock.calls[0][0]);
    expect(message).toContain("/api/config.php");
    expect(message).toContain("404");
  });

  it("mantiene la recuperación cuando la API no está disponible", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    );

    const { getConfiguracion } = await loadServiceWithBase("/");

    await expect(getConfiguracion()).resolves.toEqual({});
  });
});
