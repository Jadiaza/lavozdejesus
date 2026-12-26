import type { ExecuteValues } from "mysql2";
import { getMysqlPool, hasMysqlConfig } from "./_mysql.js";

type ApiRequest = {
  query?: Record<string, string | string[] | undefined>;
};

type ApiResponse = {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => {
    json: (body: unknown) => void;
  };
};

type DbRow = Record<string, unknown>;
type DbParams = ExecuteValues;

const text = (row: DbRow | null | undefined, ...keys: string[]) => {
  if (!row) return "";

  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string" || typeof value === "number") {
      const clean = String(value).trim();
      if (clean) return clean;
    }
  }

  return "";
};

const boolValue = (value: unknown, fallback = false) => {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;

  return ["1", "true", "si", "sí", "yes", "activo"].includes(
    String(value).trim().toLowerCase(),
  );
};

const resolveSkin = (appearance: DbRow | null | undefined) => {
  const explicitSkin = text(appearance, "skin").toLowerCase();
  if (explicitSkin) {
    if (explicitSkin === "adviento") return "adviento";
    if (explicitSkin === "navidad") return "navidad";
    return "default";
  }

  const themeName = text(appearance, "nombre_tema").toLowerCase();
  if (themeName.includes("adviento")) {
    return "adviento";
  }
  if (themeName.includes("navidad")) {
    return "navidad";
  }

  return "default";
};

const firstRow = async (sql: string, params: DbParams = []) => {
  const [rows] = await getMysqlPool().execute(sql, params);
  return (rows as DbRow[])[0] ?? null;
};

const optionalFirstRow = async (sql: string, params: DbParams = []) => {
  try {
    return await firstRow(sql, params);
  } catch {
    return null;
  }
};

const optionalRows = async (sql: string, params: DbParams = []) => {
  try {
    const [rows] = await getMysqlPool().execute(sql, params);
    return rows as DbRow[];
  } catch {
    return [];
  }
};

const getSocialUrl = (rows: DbRow[], name: string) =>
  text(
    rows.find(
      (row) => text(row, "nombre").toLowerCase() === name.toLowerCase(),
    ),
    "url",
  );

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!hasMysqlConfig()) {
    res.status(503).json({
      error: "MYSQL_ENV_NOT_CONFIGURED",
    });
    return;
  }

  try {
    const rawEmisoraId = Array.isArray(req?.query?.emisora_id)
      ? req.query.emisora_id[0]
      : req?.query?.emisora_id;
    const requestedEmisoraId = Math.max(0, Number.parseInt(String(rawEmisoraId ?? "0"), 10) || 0);

    const base = await firstRow(
      `
        SELECT
          e.*,
          app.modo_mantenimiento,
          app.mostrar_splash,
          app.duracion_splash,
          app.mostrar_publicidad,
          app.mostrar_radio,
          app.mostrar_podcast,
          app.mostrar_santoral,
          app.mostrar_biblia,
          app.mostrar_lectio,
          app.mostrar_rosario,
          app.mostrar_eventos,
          app.idioma,
          app.version_app
        FROM lvj_cfg_emisora e
        LEFT JOIN lvj_cfg_app app
          ON app.emisora_id = e.id AND app.estado = 1
        WHERE e.estado = 1
          ${requestedEmisoraId > 0 ? "AND e.id = :emisoraId" : ""}
        ORDER BY e.id ASC
        LIMIT 1
      `,
      requestedEmisoraId > 0 ? { emisoraId: requestedEmisoraId } : {},
    );

    if (!base) {
      res.status(404).json({
        error: "CONFIG_NOT_FOUND",
      });
      return;
    }

    const emisoraId = Number(base.id);
    const appearance = await optionalFirstRow(
      `
        SELECT *
        FROM lvj_cfg_apariencia
        WHERE emisora_id = :emisoraId AND activo = 1
        ORDER BY id DESC
        LIMIT 1
      `,
      { emisoraId },
    );

    const socialRows = await optionalRows(
      `
        SELECT nombre, url
        FROM lvj_cfg_redes_sociales
        WHERE emisora_id = :emisoraId AND activo = 1
        ORDER BY orden ASC, id ASC
      `,
      { emisoraId },
    );

    const stream = await optionalFirstRow(
      `
        SELECT *
        FROM lvj_rad_streams
        WHERE emisora_id = :emisoraId
        ORDER BY id ASC
        LIMIT 1
      `,
      { emisoraId },
    );

    const adsense = await optionalFirstRow(
      `
        SELECT *
        FROM lvj_pub_adsense
        WHERE emisora_id = :emisoraId
        ORDER BY id ASC
        LIMIT 1
      `,
      { emisoraId },
    );

    const config = {
      emisora_id: String(emisoraId),
      radio_stream_url: text(stream, "stream_url", "url_stream", "radio_stream_url"),
      radio_metadata_url: text(
        stream,
        "metadata_url",
        "url_metadata",
        "radio_metadata_url",
      ),
      radio_default_title:
        text(stream, "titulo_default", "radio_default_title") ||
        text(base, "nombre_emisora"),
      radio_default_subtitle:
        text(stream, "subtitulo_default", "radio_default_subtitle") ||
        text(base, "eslogan"),
      radio_player_image_url:
        text(stream, "imagen_default", "imagen_url", "radio_player_image_url") ||
        text(base, "logo_principal", "splash_imagen"),
      app_logo_url: text(base, "logo_principal", "logo_blanco", "logo_oscuro"),
      splash_imagen: text(base, "splash_imagen"),
      splash_video: text(base, "splash_video"),
      social_facebook_url: getSocialUrl(socialRows, "Facebook"),
      social_instagram_url: getSocialUrl(socialRows, "Instagram"),
      social_youtube_url: getSocialUrl(socialRows, "YouTube"),
      contact_whatsapp_url:
        getSocialUrl(socialRows, "WhatsApp") || text(base, "whatsapp"),
      contact_email: text(base, "correo_principal"),
      ads_enabled: boolValue(base.mostrar_publicidad, true),
      adsense_client_id: text(
        adsense,
        "cliente_id",
        "client_id",
        "adsense_client_id",
      ),
      adsense_programacion_slot: text(
        adsense,
        "slot_programacion",
        "programacion_slot",
        "adsense_programacion_slot",
      ),
      adsense_radio_slot: text(
        adsense,
        "slot_radio",
        "radio_slot",
        "adsense_radio_slot",
      ),
      modo_mantenimiento: boolValue(base.modo_mantenimiento, false),
      mostrar_splash: boolValue(base.mostrar_splash, true),
      duracion_splash: text(base, "duracion_splash"),
      mostrar_radio: boolValue(base.mostrar_radio, true),
      mostrar_podcast: boolValue(base.mostrar_podcast, true),
      mostrar_santoral: boolValue(base.mostrar_santoral, true),
      mostrar_biblia: boolValue(base.mostrar_biblia, true),
      mostrar_lectio: boolValue(base.mostrar_lectio, true),
      mostrar_rosario: boolValue(base.mostrar_rosario, true),
      mostrar_eventos: boolValue(base.mostrar_eventos, true),
      idioma: text(base, "idioma"),
      version_app: text(base, "version_app"),
      nombre_tema: text(appearance, "nombre_tema"),
      color_primario: text(appearance, "color_primario"),
      color_secundario: text(appearance, "color_secundario"),
      color_acento: text(appearance, "color_acento"),
      color_texto: text(appearance, "color_texto"),
      color_fondo: text(appearance, "color_fondo"),
      color_card: text(appearance, "color_card"),
      color_borde: text(appearance, "color_borde"),
      color_texto_secundario: text(appearance, "color_texto_secundario"),
      color_surface: text(appearance, "color_surface"),
      color_icono: text(appearance, "color_icono"),
      color_icono_activo: text(appearance, "color_icono_activo"),
      color_icono_inactivo: text(appearance, "color_icono_inactivo"),
      color_boton_primario_fondo: text(appearance, "color_boton_primario_fondo"),
      color_boton_primario_texto: text(appearance, "color_boton_primario_texto"),
      color_boton_primario_borde: text(appearance, "color_boton_primario_borde"),
      color_boton_secundario_fondo: text(appearance, "color_boton_secundario_fondo"),
      color_boton_secundario_texto: text(appearance, "color_boton_secundario_texto"),
      color_boton_secundario_borde: text(appearance, "color_boton_secundario_borde"),
      color_nav_fondo: text(appearance, "color_nav_fondo"),
      color_nav_borde: text(appearance, "color_nav_borde"),
      color_nav_icono_activo: text(appearance, "color_nav_icono_activo"),
      color_nav_icono_inactivo: text(appearance, "color_nav_icono_inactivo"),
      color_nav_texto_activo: text(appearance, "color_nav_texto_activo"),
      color_nav_texto_inactivo: text(appearance, "color_nav_texto_inactivo"),
      color_nav_indicador: text(appearance, "color_nav_indicador"),
      color_card_texto: text(appearance, "color_card_texto"),
      color_card_icono: text(appearance, "color_card_icono"),
      color_overlay: text(appearance, "color_overlay"),
      overlay_opacidad: text(appearance, "overlay_opacidad"),
      color_input_fondo: text(appearance, "color_input_fondo"),
      color_input_borde: text(appearance, "color_input_borde"),
      color_progress_fondo: text(appearance, "color_progress_fondo"),
      color_progress_relleno: text(appearance, "color_progress_relleno"),
      color_exito: text(appearance, "color_exito"),
      color_advertencia: text(appearance, "color_advertencia"),
      color_error: text(appearance, "color_error"),
      color_info: text(appearance, "color_info"),
      tipografia_titulos: text(appearance, "tipografia_titulos"),
      tipografia_texto: text(appearance, "tipografia_texto"),
      modo: text(appearance, "modo"),
      skin: resolveSkin(appearance),
      hero_imagen_url: text(appearance, "hero_imagen_url"),
      corona_imagen_url: text(appearance, "corona_imagen_url"),
      banner_imagen_url: text(appearance, "banner_imagen_url"),
    };

    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
    res.status(200).json(config);
  } catch (error) {
    res.status(500).json({
      error: "CONFIG_QUERY_FAILED",
      detail: error instanceof Error ? error.message : String(error),
    });
  }
}
