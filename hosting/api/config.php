<?php

declare(strict_types=1);

define('LVJ_FORCE_NO_STORE', true);
require __DIR__ . '/bootstrap.php';

function lvj_resolve_skin(?array $appearance): string
{
  $explicitSkin = strtolower(lvj_text($appearance, 'skin'));
  if ($explicitSkin !== '') {
    if ($explicitSkin === 'adviento') {
      return 'adviento';
    }
    if ($explicitSkin === 'navidad') {
      return 'navidad';
    }
    return 'default';
  }

  $themeName = strtolower(lvj_text($appearance, 'nombre_tema'));
  if ($themeName !== '' && strpos($themeName, 'adviento') !== false) {
    return 'adviento';
  }
  if ($themeName !== '' && strpos($themeName, 'navidad') !== false) {
    return 'navidad';
  }

  return 'default';
}

function lvj_is_theme_in_schedule(?array $appearance, string $todayYmd): bool
{
  if (!$appearance || !lvj_bool($appearance['activacion_automatica'] ?? null, false)) {
    return false;
  }

  $start = trim((string) ($appearance['fecha_inicio'] ?? ''));
  $end = trim((string) ($appearance['fecha_fin'] ?? ''));
  if ($start === '' && $end === '') {
    return false;
  }
  if ($start !== '' && $todayYmd < $start) {
    return false;
  }
  if ($end !== '' && $todayYmd > $end) {
    return false;
  }

  return true;
}

function lvj_resolve_active_appearance(PDO $pdo, int $emisoraId): array
{
  $manual = lvj_optional_first(
    $pdo,
    'SELECT * FROM lvj_cfg_apariencia WHERE emisora_id = :emisora_id AND activo = 1 ORDER BY id DESC LIMIT 1',
    ['emisora_id' => $emisoraId],
  );

  // La activacion manual de un skin liturgico siempre tiene prioridad sobre la automatica.
  if ($manual && lvj_resolve_skin($manual) !== 'default') {
    return ['row' => $manual, 'mode' => 'manual'];
  }

  $today = (new DateTimeImmutable('now', new DateTimeZone('America/Bogota')))->format('Y-m-d');
  $candidates = lvj_optional_rows(
    $pdo,
    'SELECT * FROM lvj_cfg_apariencia WHERE emisora_id = :emisora_id ORDER BY id DESC',
    ['emisora_id' => $emisoraId],
  );

  foreach ($candidates as $candidate) {
    if (lvj_resolve_skin($candidate) === 'default') {
      continue;
    }
    if (lvj_is_theme_in_schedule($candidate, $today)) {
      return ['row' => $candidate, 'mode' => 'automatica'];
    }
  }

  return ['row' => $manual, 'mode' => $manual ? 'manual' : 'default'];
}

try {
  $pdo = lvj_db();
  $requestedEmisoraId = max(0, (int) ($_GET['emisora_id'] ?? 0));
  $baseSql = "SELECT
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
    WHERE e.estado = 1";
  $baseParams = [];
  if ($requestedEmisoraId > 0) {
    $baseSql .= ' AND e.id = :emisora_id';
    $baseParams['emisora_id'] = $requestedEmisoraId;
  }
  $baseSql .= ' ORDER BY e.id ASC LIMIT 1';

  $base = lvj_first($pdo, $baseSql, $baseParams);

  if (!$base) {
    lvj_json_response(['error' => 'CONFIG_NOT_FOUND'], 404);
  }

  $emisoraId = (int) $base['id'];
  $resolvedAppearance = lvj_resolve_active_appearance($pdo, $emisoraId);
  $appearance = $resolvedAppearance['row'];
  $activationMode = $resolvedAppearance['mode'];

  $socialRows = lvj_optional_rows(
    $pdo,
    'SELECT nombre, url FROM lvj_cfg_redes_sociales WHERE emisora_id = :emisora_id AND activo = 1 ORDER BY orden ASC, id ASC',
    ['emisora_id' => $emisoraId],
  );

  $stream = lvj_optional_first(
    $pdo,
    'SELECT * FROM lvj_rad_streams WHERE emisora_id = :emisora_id ORDER BY id ASC LIMIT 1',
    ['emisora_id' => $emisoraId],
  );

  $adsense = lvj_optional_first(
    $pdo,
    'SELECT * FROM lvj_pub_adsense WHERE emisora_id = :emisora_id ORDER BY id ASC LIMIT 1',
    ['emisora_id' => $emisoraId],
  );

  lvj_json_response([
    'emisora_id' => (string) $emisoraId,
    'radio_stream_url' => lvj_text($stream, 'stream_url', 'url_stream', 'radio_stream_url'),
    'radio_metadata_url' => lvj_text($stream, 'metadata_url', 'url_metadata', 'radio_metadata_url'),
    'radio_default_title' => lvj_text($stream, 'titulo_default', 'radio_default_title') ?: lvj_text($base, 'nombre_emisora'),
    'radio_default_subtitle' => lvj_text($stream, 'subtitulo_default', 'radio_default_subtitle') ?: lvj_text($base, 'eslogan'),
    'radio_player_image_url' => lvj_text($stream, 'imagen_default', 'imagen_url', 'radio_player_image_url') ?: lvj_text($base, 'logo_principal', 'splash_imagen'),
    'app_logo_url' => lvj_text($base, 'logo_principal', 'logo_blanco', 'logo_oscuro'),
    'splash_imagen' => lvj_text($base, 'splash_imagen'),
    'splash_video' => lvj_text($base, 'splash_video'),
    'social_facebook_url' => lvj_social_url($socialRows, 'Facebook'),
    'social_instagram_url' => lvj_social_url($socialRows, 'Instagram'),
    'social_youtube_url' => lvj_social_url($socialRows, 'YouTube'),
    'contact_whatsapp_url' => lvj_social_url($socialRows, 'WhatsApp') ?: lvj_text($base, 'whatsapp'),
    'contact_email' => lvj_text($base, 'correo_principal'),
    'ads_enabled' => lvj_bool($base['mostrar_publicidad'] ?? null, true),
    'adsense_client_id' => lvj_text($adsense, 'cliente_id', 'client_id', 'adsense_client_id'),
    'adsense_programacion_slot' => lvj_text($adsense, 'slot_programacion', 'programacion_slot', 'adsense_programacion_slot'),
    'adsense_radio_slot' => lvj_text($adsense, 'slot_radio', 'radio_slot', 'adsense_radio_slot'),
    'modo_mantenimiento' => lvj_bool($base['modo_mantenimiento'] ?? null, false),
    'mostrar_splash' => lvj_bool($base['mostrar_splash'] ?? null, true),
    'duracion_splash' => lvj_text($base, 'duracion_splash'),
    'mostrar_radio' => lvj_bool($base['mostrar_radio'] ?? null, true),
    'mostrar_podcast' => lvj_bool($base['mostrar_podcast'] ?? null, true),
    'mostrar_santoral' => lvj_bool($base['mostrar_santoral'] ?? null, true),
    'mostrar_biblia' => lvj_bool($base['mostrar_biblia'] ?? null, true),
    'mostrar_lectio' => lvj_bool($base['mostrar_lectio'] ?? null, true),
    'mostrar_rosario' => lvj_bool($base['mostrar_rosario'] ?? null, true),
    'mostrar_eventos' => lvj_bool($base['mostrar_eventos'] ?? null, true),
    'idioma' => lvj_text($base, 'idioma'),
    'version_app' => lvj_text($base, 'version_app'),
    'nombre_tema' => lvj_text($appearance, 'nombre_tema'),
    'color_primario' => lvj_text($appearance, 'color_primario'),
    'color_secundario' => lvj_text($appearance, 'color_secundario'),
    'color_acento' => lvj_text($appearance, 'color_acento'),
    'color_texto' => lvj_text($appearance, 'color_texto'),
    'color_fondo' => lvj_text($appearance, 'color_fondo'),
    'color_card' => lvj_text($appearance, 'color_card'),
    'color_borde' => lvj_text($appearance, 'color_borde'),
    'color_texto_secundario' => lvj_text($appearance, 'color_texto_secundario'),
    'color_surface' => lvj_text($appearance, 'color_surface'),
    'color_icono' => lvj_text($appearance, 'color_icono'),
    'color_icono_activo' => lvj_text($appearance, 'color_icono_activo'),
    'color_icono_inactivo' => lvj_text($appearance, 'color_icono_inactivo'),
    'color_boton_primario_fondo' => lvj_text($appearance, 'color_boton_primario_fondo'),
    'color_boton_primario_texto' => lvj_text($appearance, 'color_boton_primario_texto'),
    'color_boton_primario_borde' => lvj_text($appearance, 'color_boton_primario_borde'),
    'color_boton_secundario_fondo' => lvj_text($appearance, 'color_boton_secundario_fondo'),
    'color_boton_secundario_texto' => lvj_text($appearance, 'color_boton_secundario_texto'),
    'color_boton_secundario_borde' => lvj_text($appearance, 'color_boton_secundario_borde'),
    'color_nav_fondo' => lvj_text($appearance, 'color_nav_fondo'),
    'color_nav_borde' => lvj_text($appearance, 'color_nav_borde'),
    'color_nav_icono_activo' => lvj_text($appearance, 'color_nav_icono_activo'),
    'color_nav_icono_inactivo' => lvj_text($appearance, 'color_nav_icono_inactivo'),
    'color_nav_texto_activo' => lvj_text($appearance, 'color_nav_texto_activo'),
    'color_nav_texto_inactivo' => lvj_text($appearance, 'color_nav_texto_inactivo'),
    'color_nav_indicador' => lvj_text($appearance, 'color_nav_indicador'),
    'color_card_texto' => lvj_text($appearance, 'color_card_texto'),
    'color_card_icono' => lvj_text($appearance, 'color_card_icono'),
    'color_overlay' => lvj_text($appearance, 'color_overlay'),
    'overlay_opacidad' => lvj_text($appearance, 'overlay_opacidad'),
    'color_input_fondo' => lvj_text($appearance, 'color_input_fondo'),
    'color_input_borde' => lvj_text($appearance, 'color_input_borde'),
    'color_progress_fondo' => lvj_text($appearance, 'color_progress_fondo'),
    'color_progress_relleno' => lvj_text($appearance, 'color_progress_relleno'),
    'color_exito' => lvj_text($appearance, 'color_exito'),
    'color_advertencia' => lvj_text($appearance, 'color_advertencia'),
    'color_error' => lvj_text($appearance, 'color_error'),
    'color_info' => lvj_text($appearance, 'color_info'),
    'tipografia_titulos' => lvj_text($appearance, 'tipografia_titulos'),
    'tipografia_texto' => lvj_text($appearance, 'tipografia_texto'),
    'modo' => lvj_text($appearance, 'modo'),
    'skin' => lvj_resolve_skin($appearance),
    'skin_activacion_modo' => $activationMode,
    'hero_imagen_url' => lvj_text($appearance, 'hero_imagen_url'),
    'corona_imagen_url' => lvj_text($appearance, 'corona_imagen_url'),
    'banner_imagen_url' => lvj_text($appearance, 'banner_imagen_url'),
    'hero_carrusel_urls' => lvj_text($appearance, 'hero_carrusel_urls'),
    'texto_biblico' => lvj_text($appearance, 'texto_biblico'),
    'referencia_biblica' => lvj_text($appearance, 'referencia_biblica'),
    'activacion_automatica' => lvj_bool($appearance['activacion_automatica'] ?? null, false),
    'fecha_inicio' => lvj_text($appearance, 'fecha_inicio'),
    'fecha_fin' => lvj_text($appearance, 'fecha_fin'),
  ]);
} catch (Throwable $error) {
  lvj_json_response([
    'error' => 'CONFIG_QUERY_FAILED',
    'detail' => $error->getMessage(),
  ], 500);
}
