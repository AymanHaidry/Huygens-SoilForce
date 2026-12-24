-- Pin the renderer alongside the simulation engine in every new Vial.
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
   'schemaVersion',1,'engineVersion',w.engine_version,'rendererVersion','0.1.0',
   'worldTime',w.world_time,'tickCount',w.tick_count,'state',w.state,'controls',w.controls
 );
 digest:=encode(extensions.digest(convert_to(snap::text,'UTF8'),'sha256'),'hex');
 insert into public.vials(world_id,owner_id,title,description,schema_version,engine_version,asset_manifest,snapshot,checksum_sha256,is_public)
 values(w.id,w.owner_id,trim(p_title),coalesce(p_description,''),1,w.engine_version,
   jsonb_build_object('rendererVersion','0.1.0','rendererSource','web/app.mjs'),snap,digest,p_is_public)
 returning id into new_id;
 return query select new_id,digest;
end; $$;
revoke all on function public.create_vial_from_world(uuid,text,text,boolean) from public,anon;
grant execute on function public.create_vial_from_world(uuid,text,text,boolean) to authenticated;
