import { useEffect, useSyncExternalStore } from "react";
import { getConfiguracion } from "@/services/sheetsService";
import advientoHero from "@/assets/adviento/adviento-hero.webp";
import advientoLogo from "@/assets/adviento/adviento-logo.webp";
import advientoCorona from "@/assets/adviento/adviento-corona.webp";
import advientoFarol from "@/assets/adviento/adviento-farol.webp";
import navidadHero from "@/assets/navidad/navidad-hero.webp";
import navidadLogo from "@/assets/navidad/navidad-logo.webp";

export type ThemeConfig = Record<string, string>;
export type AppSkinId = "default" | "adviento" | "navidad";

export interface AppThemeAssets {
  heroImage: string;
  carouselImages: string[];
  coronaImage: string;
  bannerImage: string;
  /** Logotipo estacional (Adviento o Navidad; no sustituye al institucional). */
  logoImage: string;
}

export interface AppThemeState {
  skin: AppSkinId;
  isAdviento: boolean;
  isNavidad: boolean;
  themeName: string;
  mode: string;
  bibleText: string;
  bibleReference: string;
  config: ThemeConfig;
  assets: AppThemeAssets;
}

const HEX = /^#[0-9a-f]{6}$/i;
/**
 * Clave única de caché del tema activo.
 *
 * LVJPRAYER se administra como una instalación de una sola emisora, por lo que
 * la caché no se namespacia por `emisora_id`. El campo `emisora_id` se conserva
 * dentro del payload solo para dejar preparada la futura separación
 * multiemisora: el frontend todavía no envía ni valida ese identificador.
 */
export const THEME_CACHE_KEY = "lvj_active_theme_cache_v1";
const THEME_PAYLOAD_KEYS = [
  "emisora_id",
  "skin",
  "nombre_tema",
  "modo",
  "tipografia_titulos",
  "tipografia_texto",
  "overlay_opacidad",
  "hero_imagen_url",
  "corona_imagen_url",
  "banner_imagen_url",
  "hero_carrusel_urls",
  "texto_biblico",
  "referencia_biblica",
  "activacion_automatica",
  "fecha_inicio",
  "fecha_fin",
  "skin_activacion_modo",
] as const;

/**
 * Colores que determinan si una configuración visual es aplicable.
 * Sin al menos uno de ellos (y sin skin estacional) la apariencia instalada
 * debe seguir siendo la definida por `index.css`.
 */
const CORE_THEME_COLOR_KEYS = ["color_fondo", "color_primario", "color_acento"] as const;

export const ADVIENTO_THEME_DEFAULTS: ThemeConfig = {
  nombre_tema: "Adviento",
  skin: "adviento",
  modo: "oscuro",
  color_primario: "#5E2391",
  color_secundario: "#2B1047",
  color_acento: "#E6C260",
  color_texto: "#FFFFFF",
  color_texto_secundario: "#E5D7F6",
  color_fondo: "#1B092E",
  color_card: "#361459",
  color_surface: "#280E42",
  color_borde: "#C9A449",
  color_icono: "#F0CF7B",
  color_icono_activo: "#F7DF94",
  color_icono_inactivo: "#FFFFFF",
  color_card_texto: "#FFFFFF",
  color_card_icono: "#F0CF7B",
  color_boton_primario_fondo: "#E6C260",
  color_boton_primario_texto: "#1B092E",
  color_boton_primario_borde: "#E6C260",
  color_boton_secundario_fondo: "#3A1660",
  color_boton_secundario_texto: "#FFFFFF",
  color_boton_secundario_borde: "#C9A449",
  color_nav_fondo: "#1B092E",
  color_nav_borde: "#C9A449",
  color_nav_icono_activo: "#F0CF7B",
  color_nav_icono_inactivo: "#FFFFFF",
  color_nav_texto_activo: "#F0CF7B",
  color_nav_texto_inactivo: "#F2ECF9",
  color_nav_indicador: "#F0CF7B",
  color_overlay: "#140624",
  overlay_opacidad: "0.36",
  color_input_fondo: "#280E42",
  color_input_borde: "#C9A449",
  color_progress_fondo: "#38175A",
  color_progress_relleno: "#E6C260",
  tipografia_titulos: "serif",
  tipografia_texto: "sans-serif",
};

export const NAVIDAD_THEME_DEFAULTS: ThemeConfig = {
  nombre_tema: "Navidad",
  skin: "navidad",
  modo: "oscuro",
  color_primario: "#09264A",
  color_secundario: "#09264A",
  color_acento: "#E8BC55",
  color_texto: "#FFFFFF",
  color_texto_secundario: "#D9E2F0",
  color_fondo: "#06152C",
  color_card: "#102F55",
  color_surface: "#09264A",
  color_borde: "#E8BC55",
  color_icono: "#E8BC55",
  color_icono_activo: "#FFD978",
  color_icono_inactivo: "#FFFFFF",
  color_card_texto: "#FFFFFF",
  color_card_icono: "#E8BC55",
  color_boton_primario_fondo: "#E8BC55",
  color_boton_primario_texto: "#06152C",
  color_boton_primario_borde: "#FFD978",
  color_boton_secundario_fondo: "#09264A",
  color_boton_secundario_texto: "#FFFFFF",
  color_boton_secundario_borde: "#E8BC55",
  color_nav_fondo: "#06152C",
  color_nav_borde: "#E8BC55",
  color_nav_icono_activo: "#FFD978",
  color_nav_icono_inactivo: "#FFFFFF",
  color_nav_texto_activo: "#FFD978",
  color_nav_texto_inactivo: "#D9E2F0",
  color_nav_indicador: "#FFD978",
  color_overlay: "#06152C",
  overlay_opacidad: "0.34",
  color_input_fondo: "#09264A",
  color_input_borde: "#E8BC55",
  color_progress_fondo: "#102F55",
  color_progress_relleno: "#E8BC55",
  texto_biblico: "El Verbo se hizo carne y habitó entre nosotros",
  referencia_biblica: "Jn 1,14",
  tipografia_titulos: "serif",
  tipografia_texto: "sans-serif",
};

function normalizeThemeText(value: string | undefined): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Determina el skin visual activo priorizando el campo explícito `skin`
 * y conservando compatibilidad con temas existentes mediante `nombre_tema`
 * únicamente cuando `skin` aún no está definido.
 */
export function resolveAppSkin(config: ThemeConfig): AppSkinId {
  const explicitSkin = normalizeThemeText(config.skin);
  if (explicitSkin !== "") {
    if (explicitSkin === "adviento") return "adviento";
    if (explicitSkin === "navidad") return "navidad";
    return "default";
  }

  const themeName = normalizeThemeText(config.nombre_tema);
  if (themeName.includes("adviento")) return "adviento";
  if (themeName.includes("navidad")) return "navidad";

  return "default";
}

/**
 * Indica si la configuración recibida contiene una apariencia realmente
 * aplicable.
 *
 * Evita que una respuesta con solo `emisora_id` y `skin: "default"` (emisora
 * sin tema activo) fuerce la paleta de respaldo del código en lugar de
 * conservar la paleta habitual de `index.css`.
 */
export function hasUsableTheme(config: ThemeConfig): boolean {
  const skin = resolveAppSkin(config);
  if (skin === "adviento" || skin === "navidad") return true;

  return CORE_THEME_COLOR_KEYS.some((key) => HEX.test((config[key] ?? "").trim()));
}

function normalizeHex(value: string | undefined, fallback: string) {
  const clean = value?.trim() ?? "";
  return HEX.test(clean) ? clean.toUpperCase() : fallback;
}

function hexToHslTriplet(hex: string) {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16) / 255;
  const g = parseInt(value.slice(2, 4), 16) / 255;
  const b = parseInt(value.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }
    h /= 6;
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

function readableForeground(hex: string) {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#111111" : "#FFFFFF";
}

function fontFamily(value: string | undefined, kind: "title" | "text") {
  const clean = (value ?? "").trim().toLowerCase();
  if (clean === "serif") return "'Cormorant Garamond', Georgia, serif";
  if (clean === "sans-serif" || clean === "sans") return "'Montserrat', Arial, sans-serif";
  if (clean) return value!;
  return kind === "title"
    ? "'Cormorant Garamond', Georgia, serif"
    : "'Montserrat', Arial, sans-serif";
}

function mergeSkinConfig(config: ThemeConfig, skin: AppSkinId): ThemeConfig {
  if (skin !== "adviento" && skin !== "navidad") return config;

  const baseDefaults = skin === "navidad" ? NAVIDAD_THEME_DEFAULTS : ADVIENTO_THEME_DEFAULTS;
  const merged: ThemeConfig = { ...baseDefaults };
  Object.entries(config).forEach(([key, value]) => {
    if (typeof value === "string" && value.trim() !== "") {
      merged[key] = value.trim();
    }
  });
  return merged;
}

function parseCarouselImages(primaryHero: string, rawCarousel: string | undefined): string[] {
  const list: string[] = primaryHero ? [primaryHero] : [];
  const raw = (rawCarousel ?? "").trim();
  if (!raw) return list;

  let extras: string[] = [];
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        extras = parsed.map((item) => String(item ?? "").trim());
      }
    } catch {
      extras = [];
    }
  } else {
    extras = raw.split(/[\r\n,]+/).map((item) => item.trim());
  }

  extras.forEach((url) => {
    if (url && !list.includes(url)) {
      list.push(url);
    }
  });

  return list;
}

function resolveSkinAssets(config: ThemeConfig, skin: AppSkinId): AppThemeAssets {
  if (skin === "adviento") {
    const hero = config.hero_imagen_url?.trim() || advientoHero;
    return {
      heroImage: hero,
      carouselImages: parseCarouselImages(hero, config.hero_carrusel_urls),
      coronaImage: config.corona_imagen_url?.trim() || advientoCorona,
      bannerImage: config.banner_imagen_url?.trim() || advientoFarol,
      logoImage: advientoLogo,
    };
  }

  if (skin === "navidad") {
    const hero = config.hero_imagen_url?.trim() || navidadHero;
    return {
      heroImage: hero,
      carouselImages: parseCarouselImages(hero, config.hero_carrusel_urls),
      coronaImage: "",
      bannerImage: config.banner_imagen_url?.trim() || "",
      logoImage: navidadLogo,
    };
  }

  const defaultHero = config.hero_imagen_url?.trim() || "/mobile-monstrance.png";
  return {
    heroImage: defaultHero,
    carouselImages: parseCarouselImages(defaultHero, config.hero_carrusel_urls),
    coronaImage: config.corona_imagen_url?.trim() || "",
    bannerImage: config.banner_imagen_url?.trim() || "",
    logoImage: "",
  };
}

let currentThemeState: AppThemeState = {
  skin: "default",
  isAdviento: false,
  isNavidad: false,
  themeName: "Tema LVJ",
  mode: "oscuro",
  bibleText: "",
  bibleReference: "",
  config: {},
  assets: resolveSkinAssets({}, "default"),
};

const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getThemeSnapshot(): AppThemeState {
  return currentThemeState;
}

/**
 * Hook reactivo para consultar el skin y tokens del tema global activo.
 */
export function useAppTheme(): AppThemeState {
  return useSyncExternalStore(subscribeTheme, getThemeSnapshot, getThemeSnapshot);
}

const appliedCssVars = new Set<string>();
let originalMetaThemeColor: string | null = null;
let metaThemeColorCaptured = false;

function clearAppliedCssVars() {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  appliedCssVars.forEach((name) => root.style.removeProperty(name));
  appliedCssVars.clear();
}

function updateMetaThemeColor(color: string) {
  if (typeof document === "undefined") return;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  if (!metaThemeColorCaptured) {
    originalMetaThemeColor = meta.getAttribute("content");
    metaThemeColorCaptured = true;
  }
  meta.setAttribute("content", color);
}

function restoreMetaThemeColor() {
  if (typeof document === "undefined" || !metaThemeColorCaptured) return;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  if (originalMetaThemeColor === null) {
    meta.removeAttribute("content");
  } else {
    meta.setAttribute("content", originalMetaThemeColor);
  }
}

export function applyAppTheme(rawConfig: ThemeConfig) {
  const skin = resolveAppSkin(rawConfig);
  const config = mergeSkinConfig(rawConfig, skin);
  const root = document.documentElement;

  const primary = normalizeHex(config.color_primario, "#123C69");
  const secondary = normalizeHex(config.color_secundario, "#0B1F33");
  const accent = normalizeHex(config.color_acento, "#D4AF37");
  const text = normalizeHex(config.color_texto, "#FFFFFF");
  const textMuted = normalizeHex(config.color_texto_secundario, text);
  const background = normalizeHex(config.color_fondo, "#061826");
  const card = normalizeHex(config.color_card, "#102B45");
  const surface = normalizeHex(config.color_surface, secondary);
  const border = normalizeHex(config.color_borde, "#D4AF37");

  const icon = normalizeHex(config.color_icono, accent);
  const iconActive = normalizeHex(config.color_icono_activo, icon);
  const iconInactive = normalizeHex(config.color_icono_inactivo, textMuted);

  const buttonPrimaryBg = normalizeHex(config.color_boton_primario_fondo, accent);
  const buttonPrimaryText = normalizeHex(config.color_boton_primario_texto, readableForeground(buttonPrimaryBg));
  const buttonPrimaryBorder = normalizeHex(config.color_boton_primario_borde, buttonPrimaryBg);
  const buttonSecondaryBg = normalizeHex(config.color_boton_secundario_fondo, card);
  const buttonSecondaryText = normalizeHex(config.color_boton_secundario_texto, text);
  const buttonSecondaryBorder = normalizeHex(config.color_boton_secundario_borde, border);

  const navBg = normalizeHex(config.color_nav_fondo, background);
  const navBorder = normalizeHex(config.color_nav_borde, border);
  const navIconActive = normalizeHex(config.color_nav_icono_activo, iconActive);
  const navIconInactive = normalizeHex(config.color_nav_icono_inactivo, iconInactive);
  const navTextActive = normalizeHex(config.color_nav_texto_activo, navIconActive);
  const navTextInactive = normalizeHex(config.color_nav_texto_inactivo, textMuted);
  const navIndicator = normalizeHex(config.color_nav_indicador, navIconActive);

  const cardText = normalizeHex(config.color_card_texto, text);
  const cardIcon = normalizeHex(config.color_card_icono, icon);
  const overlay = normalizeHex(config.color_overlay, background);
  const inputBg = normalizeHex(config.color_input_fondo, surface);
  const inputBorder = normalizeHex(config.color_input_borde, border);
  const progressBg = normalizeHex(config.color_progress_fondo, surface);
  const progressFill = normalizeHex(config.color_progress_relleno, accent);
  const success = normalizeHex(config.color_exito, "#2E7D32");
  const warning = normalizeHex(config.color_advertencia, "#D69E2E");
  const error = normalizeHex(config.color_error, "#C53030");
  const info = normalizeHex(config.color_info, primary);

  const opacityRaw = Number(config.overlay_opacidad);
  const overlayOpacity = Number.isFinite(opacityRaw)
    ? Math.max(0, Math.min(1, opacityRaw))
    : 0.36;

  const hslVars: Record<string, string> = {
    "--background": hexToHslTriplet(background),
    "--foreground": hexToHslTriplet(text),
    "--card": hexToHslTriplet(card),
    "--card-foreground": hexToHslTriplet(cardText),
    "--popover": hexToHslTriplet(card),
    "--popover-foreground": hexToHslTriplet(cardText),
    "--primary": hexToHslTriplet(primary),
    "--primary-foreground": hexToHslTriplet(readableForeground(primary)),
    "--secondary": hexToHslTriplet(secondary),
    "--secondary-foreground": hexToHslTriplet(text),
    "--accent": hexToHslTriplet(accent),
    "--accent-foreground": hexToHslTriplet(readableForeground(accent)),
    "--muted": hexToHslTriplet(surface),
    "--muted-foreground": hexToHslTriplet(textMuted),
    "--border": hexToHslTriplet(border),
    "--input": hexToHslTriplet(inputBg),
    "--ring": hexToHslTriplet(accent),
    "--destructive": hexToHslTriplet(error),
    "--gold": hexToHslTriplet(icon),
    "--gold-bright": hexToHslTriplet(iconActive),
    "--gold-deep": hexToHslTriplet(primary),
    "--navy": hexToHslTriplet(surface),
    "--navy-deep": hexToHslTriplet(background),
  };

  const rawVars: Record<string, string> = {
    "--lvj-black": background,
    "--lvj-surface": card,
    "--lvj-surface-raised": surface,
    "--lvj-gold": icon,
    "--lvj-gold-bright": iconActive,
    "--lvj-gold-deep": primary,
    "--lvj-ivory": text,
    "--lvj-ivory-muted": textMuted,
    "--lvj-sacred-border": border,

    "--lvj-theme-primary": primary,
    "--lvj-theme-secondary": secondary,
    "--lvj-theme-accent": accent,
    "--lvj-theme-text": text,
    "--lvj-theme-text-muted": textMuted,
    "--lvj-theme-background": background,
    "--lvj-theme-card": card,
    "--lvj-theme-surface": surface,
    "--lvj-theme-border": border,

    "--lvj-icon": icon,
    "--lvj-icon-active": iconActive,
    "--lvj-icon-inactive": iconInactive,
    "--lvj-card-text": cardText,
    "--lvj-card-icon": cardIcon,

    "--lvj-button-primary-bg": buttonPrimaryBg,
    "--lvj-button-primary-text": buttonPrimaryText,
    "--lvj-button-primary-border": buttonPrimaryBorder,
    "--lvj-button-secondary-bg": buttonSecondaryBg,
    "--lvj-button-secondary-text": buttonSecondaryText,
    "--lvj-button-secondary-border": buttonSecondaryBorder,

    "--lvj-nav-bg": navBg,
    "--lvj-nav-border": navBorder,
    "--lvj-nav-icon-active": navIconActive,
    "--lvj-nav-icon-inactive": navIconInactive,
    "--lvj-nav-text-active": navTextActive,
    "--lvj-nav-text-inactive": navTextInactive,
    "--lvj-nav-indicator": navIndicator,

    "--lvj-overlay": overlay,
    "--lvj-overlay-opacity": String(overlayOpacity),
    "--lvj-input-bg": inputBg,
    "--lvj-input-border": inputBorder,
    "--lvj-progress-bg": progressBg,
    "--lvj-progress-fill": progressFill,
    "--lvj-success": success,
    "--lvj-warning": warning,
    "--lvj-error": error,
    "--lvj-info": info,

    "--lvj-font-title": fontFamily(config.tipografia_titulos, "title"),
    "--lvj-font-text": fontFamily(config.tipografia_texto, "text"),

    "--gradient-gold": `linear-gradient(135deg, ${buttonPrimaryBg}, ${buttonPrimaryBg})`,
    "--gradient-navy": `linear-gradient(180deg, ${surface}, ${background})`,
    "--gradient-hero": `linear-gradient(180deg, ${overlay}66 0%, ${background}D9 72%, ${background} 100%)`,
    "--glass": `${card}E6`,
    "--glass-border": navBorder,
  };

  clearAppliedCssVars();
  Object.entries({ ...hslVars, ...rawVars }).forEach(([name, value]) => {
    root.style.setProperty(name, value);
    appliedCssVars.add(name);
  });

  const themeName = config.nombre_tema?.trim() || "Tema LVJ";
  const mode = config.modo?.trim() || "oscuro";

  root.dataset.lvjTheme = themeName;
  root.dataset.lvjThemeMode = mode;
  root.dataset.lvjSkin = skin;
  updateMetaThemeColor(background);

  currentThemeState = {
    skin,
    isAdviento: skin === "adviento",
    isNavidad: skin === "navidad",
    themeName,
    mode,
    bibleText: config.texto_biblico?.trim() || (skin === "navidad" ? NAVIDAD_THEME_DEFAULTS.texto_biblico : ""),
    bibleReference: config.referencia_biblica?.trim() || (skin === "navidad" ? NAVIDAD_THEME_DEFAULTS.referencia_biblica : ""),
    config,
    assets: resolveSkinAssets(config, skin),
  };
  notifyListeners();
}

/**
 * Devuelve la apariencia instalada a los tokens definidos por `index.css`.
 *
 * Se utiliza cuando el servidor confirma que no existe tema activo (o que el
 * tema activo no contiene colores válidos): en ese caso no deben aplicarse los
 * fallbacks del código, porque alterarían la apariencia habitual de la app.
 */
export function resetAppTheme() {
  clearAppliedCssVars();
  restoreMetaThemeColor();

  if (typeof document !== "undefined") {
    const root = document.documentElement;
    delete root.dataset.lvjTheme;
    delete root.dataset.lvjThemeMode;
    root.dataset.lvjSkin = "default";
  }

  currentThemeState = {
    skin: "default",
    isAdviento: false,
    isNavidad: false,
    themeName: "Tema LVJ",
    mode: "oscuro",
    bibleText: "",
    bibleReference: "",
    config: {},
    assets: resolveSkinAssets({}, "default"),
  };
  notifyListeners();
}

function extractThemePayload(config: ThemeConfig): ThemeConfig {
  const payload: ThemeConfig = {};
  Object.entries(config).forEach(([key, value]) => {
    if (typeof value !== "string") return;
    if (
      key.startsWith("color_") ||
      (THEME_PAYLOAD_KEYS as readonly string[]).includes(key)
    ) {
      payload[key] = value;
    }
  });
  return payload;
}

function clearThemeCache() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(THEME_CACHE_KEY);
  } catch {
    // Ignorar errores de almacenamiento.
  }
}

export function hydrateCachedTheme(expectedEmisoraId?: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(THEME_CACHE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as ThemeConfig | null;
    if (!parsed || typeof parsed !== "object") return false;

    const cachedEmisora = parsed.emisora_id?.trim() || "";
    if (expectedEmisoraId && cachedEmisora && cachedEmisora !== expectedEmisoraId) {
      return false;
    }

    if (hasUsableTheme(parsed)) {
      applyAppTheme(parsed);
      return true;
    }
  } catch {
    // Ignorar caché corrupta o inaccesible.
  }
  return false;
}

hydrateCachedTheme();

let refreshSequence = 0;

export async function refreshTheme(expectedEmisoraId?: string) {
  const requestId = ++refreshSequence;
  const config = await getConfiguracion();
  if (requestId !== refreshSequence) return;

  // Si el servidor no está disponible, se conserva el último respaldo en caché.
  if (Object.keys(config).length === 0) {
    hydrateCachedTheme(expectedEmisoraId);
    return;
  }

  const serverEmisora = config.emisora_id?.trim() || "";
  if (expectedEmisoraId && serverEmisora && serverEmisora !== expectedEmisoraId) {
    return;
  }

  const themePayload = extractThemePayload(config);

  // Sin apariencia aplicable (emisora sin tema activo, o tema activo con los
  // colores vacíos): se conserva la paleta habitual de `index.css` y se
  // descarta la caché anterior para no rehidratar un skin ya retirado.
  if (!hasUsableTheme(themePayload)) {
    clearThemeCache();
    resetAppTheme();
    return;
  }

  try {
    window.localStorage.setItem(THEME_CACHE_KEY, JSON.stringify(themePayload));
  } catch {
    // Ignorar errores de almacenamiento.
  }

  // La respuesta del servidor siempre prevalece sobre la caché local.
  applyAppTheme(themePayload);
}

export default function AppThemeSync() {
  useEffect(() => {
    void refreshTheme();

    const onFocus = () => void refreshTheme();
    const onOnline = () => void refreshTheme();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void refreshTheme();
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_CACHE_KEY && event.key !== null) return;
      // Otra pestaña cambió o eliminó el tema activo guardado.
      if (!hydrateCachedTheme()) resetAppTheme();
    };

    window.addEventListener("focus", onFocus);
    window.addEventListener("online", onOnline);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibility);
    const timer = window.setInterval(() => void refreshTheme(), 5 * 60 * 1000);

    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(timer);
    };
  }, []);

  return null;
}
