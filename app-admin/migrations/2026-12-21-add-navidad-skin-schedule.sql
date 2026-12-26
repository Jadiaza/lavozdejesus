-- LVJPRAYER
-- Agrega campos para carrusel, texto biblico destacado y programacion automatica
-- por fechas en lvj_cfg_apariencia (compatible con Skin Navidad y otros skins).
-- No ejecutar automaticamente en produccion.

SET @lvj_sql := IF(
  EXISTS(
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'lvj_cfg_apariencia'
      AND COLUMN_NAME = 'hero_carrusel_urls'
  ),
  'SELECT 1',
  'ALTER TABLE lvj_cfg_apariencia ADD COLUMN hero_carrusel_urls TEXT NULL'
);
PREPARE lvj_stmt FROM @lvj_sql;
EXECUTE lvj_stmt;
DEALLOCATE PREPARE lvj_stmt;

SET @lvj_sql := IF(
  EXISTS(
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'lvj_cfg_apariencia'
      AND COLUMN_NAME = 'texto_biblico'
  ),
  'SELECT 1',
  'ALTER TABLE lvj_cfg_apariencia ADD COLUMN texto_biblico VARCHAR(400) NULL'
);
PREPARE lvj_stmt FROM @lvj_sql;
EXECUTE lvj_stmt;
DEALLOCATE PREPARE lvj_stmt;

SET @lvj_sql := IF(
  EXISTS(
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'lvj_cfg_apariencia'
      AND COLUMN_NAME = 'referencia_biblica'
  ),
  'SELECT 1',
  'ALTER TABLE lvj_cfg_apariencia ADD COLUMN referencia_biblica VARCHAR(120) NULL'
);
PREPARE lvj_stmt FROM @lvj_sql;
EXECUTE lvj_stmt;
DEALLOCATE PREPARE lvj_stmt;

SET @lvj_sql := IF(
  EXISTS(
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'lvj_cfg_apariencia'
      AND COLUMN_NAME = 'activacion_automatica'
  ),
  'SELECT 1',
  'ALTER TABLE lvj_cfg_apariencia ADD COLUMN activacion_automatica TINYINT(1) NOT NULL DEFAULT 0'
);
PREPARE lvj_stmt FROM @lvj_sql;
EXECUTE lvj_stmt;
DEALLOCATE PREPARE lvj_stmt;

SET @lvj_sql := IF(
  EXISTS(
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'lvj_cfg_apariencia'
      AND COLUMN_NAME = 'fecha_inicio'
  ),
  'SELECT 1',
  'ALTER TABLE lvj_cfg_apariencia ADD COLUMN fecha_inicio DATE NULL'
);
PREPARE lvj_stmt FROM @lvj_sql;
EXECUTE lvj_stmt;
DEALLOCATE PREPARE lvj_stmt;

SET @lvj_sql := IF(
  EXISTS(
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'lvj_cfg_apariencia'
      AND COLUMN_NAME = 'fecha_fin'
  ),
  'SELECT 1',
  'ALTER TABLE lvj_cfg_apariencia ADD COLUMN fecha_fin DATE NULL'
);
PREPARE lvj_stmt FROM @lvj_sql;
EXECUTE lvj_stmt;
DEALLOCATE PREPARE lvj_stmt;

UPDATE lvj_cfg_apariencia
SET skin = 'navidad'
WHERE LOWER(TRIM(COALESCE(nombre_tema, ''))) LIKE '%navidad%'
  AND (skin IS NULL OR TRIM(skin) = '' OR skin = 'default');
