-- LVJPRAYER
-- Reversión de la migración: 2026-12-01-add-apariencia-skin.sql
--
-- Elimina la columna `skin` de `lvj_cfg_apariencia`.
--
-- IMPORTANTE:
--   * No ejecutar automáticamente en producción.
--   * Hacer respaldo completo de la tabla antes de aplicar.
--   * El código actual tolera la ausencia de `skin`: la resolución del skin cae a
--     `nombre_tema` y, en su defecto, a `default`. Por eso revertir no rompe la PWA,
--     pero se pierde la identificación explícita de los skins estacionales.
--   * Si existen temas con `skin = 'adviento'` cuyo `nombre_tema` no contiene la
--     palabra «adviento», tras revertir se resolverán como `default`.
--   * Idempotente: si la columna ya no existe, no hace nada.
--
-- Uso sugerido:
--   mysql -u USUARIO -p BASE_DE_DATOS < 2026-12-01-add-apariencia-skin.rollback.sql

SET @lvj_sql := IF(
  EXISTS(
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'lvj_cfg_apariencia'
      AND COLUMN_NAME = 'skin'
  ),
  'ALTER TABLE lvj_cfg_apariencia DROP COLUMN skin',
  'SELECT 1'
);
PREPARE lvj_stmt FROM @lvj_sql;
EXECUTE lvj_stmt;
DEALLOCATE PREPARE lvj_stmt;
