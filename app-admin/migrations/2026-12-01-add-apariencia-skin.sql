-- LVJPRAYER
-- Agrega la columna explicita skin a lvj_cfg_apariencia.
-- Identifica los temas existentes sin alterar los valores ya definidos.
-- No ejecutar automaticamente en produccion.

SET @lvj_sql := IF(
  EXISTS(
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'lvj_cfg_apariencia'
      AND COLUMN_NAME = 'skin'
  ),
  'SELECT 1',
  'ALTER TABLE lvj_cfg_apariencia ADD COLUMN skin VARCHAR(40) NULL DEFAULT NULL AFTER nombre_tema'
);

PREPARE lvj_stmt FROM @lvj_sql;
EXECUTE lvj_stmt;
DEALLOCATE PREPARE lvj_stmt;

UPDATE lvj_cfg_apariencia
SET skin = CASE
  WHEN LOWER(TRIM(COALESCE(nombre_tema, ''))) LIKE '%adviento%' THEN 'adviento'
  ELSE 'default'
END
WHERE skin IS NULL OR TRIM(skin) = '';

ALTER TABLE lvj_cfg_apariencia
MODIFY COLUMN skin VARCHAR(40) NULL DEFAULT 'default';