import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  THEME_CACHE_KEY,
  applyAppTheme,
  hydrateCachedTheme,
  refreshTheme,
  resolveAppSkin,
} from "@/features/theme/AppThemeSync";
import { MobileHome } from "@/components/lvdj/MobileHome";
import * as sheetsService from "@/services/sheetsService";

describe("Skin de Adviento y sistema de apariencia", () => {
  beforeEach(() => {
    window.localStorage.clear();
    applyAppTheme({
      emisora_id: "1",
      nombre_tema: "Tema principal La Voz de Jesús",
      skin: "default",
      color_primario: "#081021",
      color_secundario: "#070A13",
      color_acento: "#D4AF37",
      color_texto: "#F1EDE4",
      color_fondo: "#030711",
      color_card: "#0B111E",
      color_borde: "#5E5030",
      modo: "oscuro",
    });
  });

  it("prioriza el campo explícito skin y mantiene compatibilidad con nombre_tema", () => {
    expect(resolveAppSkin({ nombre_tema: "Tema principal La Voz de Jesús", skin: "default" })).toBe("default");
    expect(resolveAppSkin({ nombre_tema: "Tema de temporada", skin: "adviento" })).toBe("adviento");
    expect(resolveAppSkin({ nombre_tema: "Adviento sin velas", skin: "default" })).toBe("default");
    expect(resolveAppSkin({ nombre_tema: "Tiempo de Adviento 2026" })).toBe("adviento");
    expect(resolveAppSkin({ nombre_tema: "Tema principal La Voz de Jesús" })).toBe("default");
  });

  it("conserva el skin habitual intacto, activa Adviento y regresa al tema principal", () => {
    const { rerender } = render(
      <MemoryRouter>
        <MobileHome />
      </MemoryRouter>,
    );

    expect(document.documentElement.dataset.lvjSkin).toBe("default");
    expect(screen.getByAltText("Santisimo Sacramento")).toHaveAttribute(
      "src",
      "/mobile-monstrance.png",
    );
    expect(screen.queryByText(/Tiempo de esperanza/i)).not.toBeInTheDocument();

    act(() => {
      applyAppTheme({
        emisora_id: "1",
        nombre_tema: "Adviento",
        skin: "adviento",
        modo: "oscuro",
      });
    });

    rerender(
      <MemoryRouter>
        <MobileHome />
      </MemoryRouter>,
    );

    expect(document.documentElement.dataset.lvjSkin).toBe("adviento");
    expect(
      document.documentElement.style.getPropertyValue("--lvj-theme-background"),
    ).toBe("#1B092E");

    // A. Cabecera de tres zonas: logotipo estacional, titulo y mensaje
    const logoAdviento = screen.getByAltText("La Voz de Jesús");
    expect(logoAdviento.getAttribute("src")).toContain("adviento-logo");
    // La corona suelta ya no aparece: el logotipo estacional incluye las velas
    expect(screen.queryByAltText("Corona de Adviento")).not.toBeInTheDocument();
    expect(screen.getByText("Tiempo de")).toBeInTheDocument();
    expect(screen.getByText("Adviento")).toBeInTheDocument();
    expect(
      screen.getByText(/Tiempo de esperanza, vigilancia y preparación para la venida del Señor\./i),
    ).toBeInTheDocument();

    // Hero: adviento-hero (corona con cuatro velas y Nacimiento de Jesús)
    const heroImg = screen.getByAltText(/Nacimiento de Jesús/i);
    expect(heroImg).toBeInTheDocument();
    expect(heroImg.getAttribute("src")).toContain("adviento-hero");

    // B. Capilla destacada
    const capillaLink = screen.getByRole("link", { name: /Entrar a la Capilla Virtual/i });
    expect(capillaLink).toHaveAttribute("href", "/capilla");
    expect(screen.getByText("Capilla")).toBeInTheDocument();
    expect(screen.getByText("Adoración 24/7")).toBeInTheDocument();

    // C. Accesos rápidos con rutas preservadas
    expect(screen.getByText("Liturgia del día").closest("a")).toHaveAttribute(
      "href",
      "/lecturas-del-dia",
    );
    expect(screen.getByText("Rosario").closest("a")).toHaveAttribute("href", "/rosario");
    expect(screen.getByText("Biblia").closest("a")).toHaveAttribute("href", "/biblia");
    expect(screen.getByText("Podcast").closest("a")).toHaveAttribute("href", "/podcast");
    expect(screen.getByText("Oraciones").closest("a")).toHaveAttribute(
      "href",
      "/oraciones",
    );
    expect(screen.getByText("Programación").closest("a")).toHaveAttribute(
      "href",
      "/programacion",
    );

    // D. La tarjeta decorativa de Adviento (farol) ya no aparece en el inicio
    expect(screen.queryByAltText("Farol iluminado de Adviento")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Preparemos el corazón para recibir al Señor\./i),
    ).not.toBeInTheDocument();

    // E. Palabra para Hoy conserva su estructura original y el anuncio
    expect(screen.getByText(/Palabra para Hoy/i)).toBeInTheDocument();
    expect(screen.getByText(/Leer Reflexion/i).closest("a")).toHaveAttribute(
      "href",
      "/lecturas-del-dia",
    );
    expect(screen.getByText(/Espacio publicitario/i)).toBeInTheDocument();

    // F. Navegación inferior
    expect(screen.getByText("Inicio").closest("a")).toHaveAttribute("href", "/");
    expect(screen.getByText("Radio").closest("a")).toHaveAttribute("href", "/radio");
    expect(screen.getByText("Oración").closest("a")).toHaveAttribute("href", "/oraciones");
    expect(screen.getByText("Programas").closest("a")).toHaveAttribute("href", "/programacion");
    expect(screen.getByText("Más").closest("a")).toHaveAttribute("href", "/mas");

    // Desactivación de Adviento y regreso al tema principal
    act(() => {
      applyAppTheme({
        emisora_id: "1",
        nombre_tema: "Tema principal La Voz de Jesús",
        skin: "default",
        color_fondo: "#030711",
        color_primario: "#081021",
        color_acento: "#D4AF37",
      });
    });

    rerender(
      <MemoryRouter>
        <MobileHome />
      </MemoryRouter>,
    );

    expect(document.documentElement.dataset.lvjSkin).toBe("default");
    expect(screen.getByAltText("Santisimo Sacramento")).toBeInTheDocument();
  });

  it("hace prevalecer al servidor sobre la caché al activar y desactivar Adviento", async () => {
    window.localStorage.setItem(
      THEME_CACHE_KEY,
      JSON.stringify({
        emisora_id: "1",
        nombre_tema: "Adviento",
        skin: "adviento",
      }),
    );

    // El servidor devuelve regreso al tema habitual incluso sin colores personalizados
    const spy = vi.spyOn(sheetsService, "getConfiguracion").mockResolvedValueOnce({
      emisora_id: "1",
      nombre_tema: "",
      skin: "default",
      modo: "oscuro",
    });

    await act(async () => {
      await refreshTheme("1");
    });

    expect(document.documentElement.dataset.lvjSkin).toBe("default");
    // Sin tema activo no se guarda caché: así una próxima recarga offline no
    // rehidrata un skin que el servidor ya retiró.
    expect(window.localStorage.getItem(THEME_CACHE_KEY)).toBeNull();

    // Activación desde el servidor y persistencia en caché
    spy.mockResolvedValueOnce({
      emisora_id: "1",
      nombre_tema: "Adviento",
      skin: "adviento",
      color_fondo: "#1B092E",
      color_acento: "#E6C260",
      modo: "oscuro",
    });

    await act(async () => {
      await refreshTheme("1");
    });

    expect(document.documentElement.dataset.lvjSkin).toBe("adviento");
    const advientoCache = JSON.parse(
      window.localStorage.getItem(THEME_CACHE_KEY) || "{}",
    ) as Record<string, string>;
    expect(advientoCache.skin).toBe("adviento");
    spy.mockRestore();
  });

  it("usa la caché únicamente como respaldo cuando falla la API", async () => {
    // Estado inicial: tema habitual. Un fallo de la API no debe cambiar nada.
    expect(document.documentElement.dataset.lvjSkin).toBe("default");
    window.localStorage.removeItem(THEME_CACHE_KEY);

    const spy = vi.spyOn(sheetsService, "getConfiguracion").mockResolvedValue({});

    await act(async () => {
      await refreshTheme();
    });

    // Sin caché válida se conserva la paleta habitual.
    expect(document.documentElement.dataset.lvjSkin).toBe("default");

    // Caché válida de Adviento, como la dejaría una sesión anterior.
    window.localStorage.setItem(
      THEME_CACHE_KEY,
      JSON.stringify({
        emisora_id: "1",
        nombre_tema: "Adviento",
        skin: "adviento",
        color_fondo: "#1B092E",
        color_acento: "#E6C260",
      }),
    );

    await act(async () => {
      await refreshTheme();
    });

    // Solo hydrateCachedTheme() puede llevar el estado de "default" a
    // "adviento" aquí: si no se ejecuta, esta aserción falla.
    expect(document.documentElement.dataset.lvjSkin).toBe("adviento");
    expect(
      document.documentElement.style.getPropertyValue("--lvj-theme-background"),
    ).toBe("#1B092E");

    spy.mockRestore();
  });

  it("conserva la paleta de index.css cuando no existe una apariencia activa", async () => {
    expect(document.documentElement.style.getPropertyValue("--lvj-theme-background")).toBe(
      "#030711",
    );

    const spy = vi.spyOn(sheetsService, "getConfiguracion").mockResolvedValueOnce({
      emisora_id: "1",
      skin: "default",
    });

    await act(async () => {
      await refreshTheme();
    });

    // No se aplican los fallbacks del código: se limpian las variables inline y
    // vuelven a mandar los tokens de index.css.
    expect(document.documentElement.style.getPropertyValue("--lvj-theme-background")).toBe("");
    expect(document.documentElement.style.getPropertyValue("--background")).toBe("");
    expect(document.documentElement.dataset.lvjSkin).toBe("default");
    expect(window.localStorage.getItem(THEME_CACHE_KEY)).toBeNull();

    // Tema activo con los campos de color vacíos: mismo criterio.
    spy.mockResolvedValueOnce({
      emisora_id: "1",
      skin: "default",
      nombre_tema: "Tema sin colores",
      color_fondo: "",
      color_primario: "",
      color_acento: "",
    });

    await act(async () => {
      await refreshTheme();
    });

    expect(document.documentElement.style.getPropertyValue("--lvj-theme-background")).toBe("");
    expect(document.documentElement.dataset.lvjSkin).toBe("default");

    spy.mockRestore();
  });

  it("documenta que el guard de emisora_id es preventivo y todavía no se usa en producción", async () => {
    window.localStorage.setItem(
      THEME_CACHE_KEY,
      JSON.stringify({
        emisora_id: "2",
        nombre_tema: "Adviento Emisora 2",
        skin: "adviento",
      }),
    );

    // Al hidratar esperando emisora 1, no debe aplicar caché de emisora 2
    expect(hydrateCachedTheme("1")).toBe(false);
    expect(document.documentElement.dataset.lvjSkin).toBe("default");

    // Si la API responde con emisora 2 cuando se espera emisora 1, no contamina emisora 1
    const spy = vi.spyOn(sheetsService, "getConfiguracion").mockResolvedValueOnce({
      emisora_id: "2",
      nombre_tema: "Adviento Emisora 2",
      skin: "adviento",
    });

    await act(async () => {
      await refreshTheme("1");
    });
    expect(document.documentElement.dataset.lvjSkin).toBe("default");

    // Para emisora 2 sí aplica Adviento
    spy.mockResolvedValueOnce({
      emisora_id: "2",
      nombre_tema: "Adviento Emisora 2",
      skin: "adviento",
    });

    await act(async () => {
      await refreshTheme("2");
    });
    expect(document.documentElement.dataset.lvjSkin).toBe("adviento");
    spy.mockRestore();
  });
});
