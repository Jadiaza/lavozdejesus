import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  NAVIDAD_THEME_DEFAULTS,
  THEME_CACHE_KEY,
  applyAppTheme,
  refreshTheme,
  resetAppTheme,
  resolveAppSkin,
} from "@/features/theme/AppThemeSync";
import { MobileHome } from "@/components/lvdj/MobileHome";
import { DesktopHome } from "@/components/lvdj/DesktopHome";
import * as sheetsService from "@/services/sheetsService";

describe("Skin Litúrgico de Navidad", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetAppTheme();
  });

  it("resuelve explícitamente navidad, adviento y default", () => {
    expect(resolveAppSkin({ skin: "navidad", nombre_tema: "Navidad" })).toBe("navidad");
    expect(resolveAppSkin({ skin: "adviento", nombre_tema: "Adviento" })).toBe("adviento");
    expect(resolveAppSkin({ skin: "default", nombre_tema: "Navidad" })).toBe("default");
    expect(resolveAppSkin({ nombre_tema: "Navidad 2026" })).toBe("navidad");
  });

  it("aplica la paleta azul noche y dorada, renderiza MobileHome y DesktopHome y restaura el tema base", () => {
    const { rerender } = render(
      <MemoryRouter>
        <MobileHome />
      </MemoryRouter>,
    );

    expect(document.documentElement.dataset.lvjSkin).toBe("default");

    act(() => {
      applyAppTheme({
        ...NAVIDAD_THEME_DEFAULTS,
        hero_carrusel_urls: "https://cdn.example.com/navidad-2.webp",
      });
    });

    rerender(
      <MemoryRouter>
        <MobileHome />
      </MemoryRouter>,
    );

    expect(document.documentElement.dataset.lvjSkin).toBe("navidad");
    expect(document.documentElement.style.getPropertyValue("--lvj-theme-background")).toBe("#06152C");
    expect(document.documentElement.style.getPropertyValue("--lvj-theme-card")).toBe("#102F55");
    expect(document.documentElement.style.getPropertyValue("--lvj-theme-accent")).toBe("#E8BC55");
    expect(screen.getByText("Navidad")).toBeInTheDocument();
    expect(screen.getByText(/El Verbo se hizo carne/i)).toBeInTheDocument();
    expect(screen.getByText(/Jn 1,14/i)).toBeInTheDocument();
    expect(screen.getByText("Capilla")).toBeInTheDocument();
    expect(screen.getByText(/Palabra para Hoy/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Ver imagen 2 de Navidad")).toBeInTheDocument();

    render(
      <MemoryRouter>
        <DesktopHome />
      </MemoryRouter>,
    );

    expect(screen.getByText("Solemnidad de la Natividad")).toBeInTheDocument();
    expect(screen.getByText("Entrar a la Capilla Virtual")).toBeInTheDocument();
    expect(screen.getByText("Hoy en LVJPRAYER")).toBeInTheDocument();

    act(() => {
      resetAppTheme();
    });

    expect(document.documentElement.dataset.lvjSkin).toBe("default");
  });

  it("sincroniza Navidad desde getConfiguracion y limpia la caché al desactivar", async () => {
    const spy = vi.spyOn(sheetsService, "getConfiguracion").mockResolvedValueOnce({
      emisora_id: "1",
      skin: "navidad",
      nombre_tema: "Navidad",
      ...NAVIDAD_THEME_DEFAULTS,
    });

    await act(async () => {
      await refreshTheme("1");
    });

    expect(document.documentElement.dataset.lvjSkin).toBe("navidad");
    expect(window.localStorage.getItem(THEME_CACHE_KEY)).toContain('"skin":"navidad"');

    spy.mockResolvedValueOnce({
      emisora_id: "1",
      skin: "default",
      nombre_tema: "Tema predeterminado",
    });

    await act(async () => {
      await refreshTheme("1");
    });

    expect(document.documentElement.dataset.lvjSkin).toBe("default");
    expect(window.localStorage.getItem(THEME_CACHE_KEY)).toBeNull();
    spy.mockRestore();
  });
});
