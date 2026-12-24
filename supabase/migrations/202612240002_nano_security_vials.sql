-- Security boundary and immutable Vial creation.
alter table public.worlds
  add column if not exists controls jsonb not null default '{"sun":0.68,"cloud":0.25,"rain":0.32,"wind":0.16,"snow":0}'::jsonb;

-- Owners can read/create their own world and update only the control sliders.
revoke all on table public.worlds from anon,authenticated;
grant select,insert on table public.worlds to authenticated;
grant update(controls) on table public.worlds to authenticated;
drop policy if exists "Owners can update their world controls" on public.worlds;
create policy "Owners can update their world controls" on public.worlds
 for update to authenticated using (auth.uid()=owner_id) with check (auth.uid()=owner_id);

-- Vials are created through a transaction that locks and copies one committed world state.
-- The server computes the checksum; the browser cannot submit a fabricated checksum.
revoke insert,update,delete on table public.vials from anon,authenticated;
drop policy if exists "Owners create Vials" on public.vials;
create or replace function public.create_vial_from_world(
  p_world_id uuid,p_title text,p_description text default '',p_is_public boolean default false
)
returns table(vial_id uuid,checksum_sha256 text)
language plpgsql security definer set search_path=public,extensions as $$
declare w public.worlds%rowtype; snap jsonb; digest text; new_id uuid;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_title is null or length(trim(p_title))<1 or length(p_title)>80 then raise exception 'Title must be 1–80 characters'; end if;
 select * into w from public.worlds where id=p_world_id and owner_id=auth.uid() for share;
 if not found then raise exception 'World not found'; end if;
 snap:=jsonb_build_object(
   'schemaVersion',1,'engineVersion',w.engine_version,'worldTime',w.world_time,
   'tickCount',w.tick_count,'state',w.state,'controls',w.controls
 );
 digest:=encode(extensions.digest(convert_to(snap::text,'UTF8'),'sha256'),'hex');
 insert into public.vials(world_id,owner_id,title,description,schema_version,engine_version,asset_manifest,snapshot,checksum_sha256,is_public)
 values(w.id,w.owner_id,trim(p_title),coalesce(p_description,''),1,w.engine_version,'{}'::jsonb,snap,digest,p_is_public)
 returning id into new_id;
 return query select new_id,digest;
end; $$;
revoke all on function public.create_vial_from_world(uuid,text,text,boolean) from public,anon;
grant execute on function public.create_vial_from_world(uuid,text,text,boolean) to authenticated;

-- Revoke the generic write path for world_events; only the service worker will append events.
revoke insert,update,delete on table public.world_events from anon,authenticated;
