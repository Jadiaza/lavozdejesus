-- LVJPRAYER
-- Rollback de los campos agregados por 2026-12-21-add-navidad-skin-schedule.sql.
-- No ejecutar automaticamente en produccion.

ALTER TABLE lvj_cfg_apariencia
  DROP COLUMN IF EXISTS fecha_fin,
  DROP COLUMN IF EXISTS fecha_inicio,
  DROP COLUMN IF EXISTS activacion_automatica,
  DROP COLUMN IF EXISTS referencia_biblica,
  DROP COLUMN IF EXISTS texto_biblico,
  DROP COLUMN IF EXISTS hero_carrusel_urls;
