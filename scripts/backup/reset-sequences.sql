-- 備份不含序號的目前值，依各表最大的 id 重設，否則新增內容時 id 會重複
DO $$
DECLARE
  item record;
  max_id bigint;
BEGIN
  FOR item IN
    SELECT s.oid::regclass AS sequence_name, t.oid::regclass AS table_name, a.attname AS column_name
    FROM pg_class s
    JOIN pg_depend d ON d.classid = 'pg_class'::regclass AND d.objid = s.oid
      AND d.refclassid = 'pg_class'::regclass AND d.deptype IN ('a', 'i')
    JOIN pg_class t ON t.oid = d.refobjid
    JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = d.refobjsubid
    WHERE s.relkind = 'S' AND s.relnamespace = 'public'::regnamespace
  LOOP
    EXECUTE format('SELECT max(%I) FROM %s', item.column_name, item.table_name) INTO max_id;
    PERFORM setval(item.sequence_name, coalesce(max_id, 1), max_id IS NOT NULL);
  END LOOP;
END $$;
