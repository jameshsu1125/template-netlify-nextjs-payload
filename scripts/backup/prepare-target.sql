-- 還原前清空目標。整段在同一個交易裡，任何一張表有資料就全部取消
-- 不直接刪除 public schema，否則 Netlify 給唯讀帳號的預設權限可能一起消失
-- 不列出一併刪除的關聯
SET client_min_messages = warning;

DO $$
DECLARE
  item record;
  has_rows boolean;
BEGIN
  FOR item IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> 'payload_migrations' LOOP
    EXECUTE format('SELECT EXISTS (SELECT 1 FROM public.%I)', item.tablename) INTO has_rows;
    IF has_rows THEN
      RAISE EXCEPTION '目標資料庫已經有內容，停止還原';
    END IF;
  END LOOP;

  FOR item IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('DROP TABLE public.%I CASCADE', item.tablename);
  END LOOP;

  FOR item IN
    SELECT t.typname FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typtype = 'e'
  LOOP
    EXECUTE format('DROP TYPE public.%I CASCADE', item.typname);
  END LOOP;
END $$;
