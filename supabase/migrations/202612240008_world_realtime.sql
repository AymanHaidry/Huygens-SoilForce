-- Enable owner-world change notifications through Supabase Realtime.
do $$
begin
 if not exists (
  select 1 from pg_publication_tables
  where pubname='supabase_realtime' and schemaname='public' and tablename='worlds'
 ) then
  alter publication supabase_realtime add table public.worlds;
 end if;
end $$;
