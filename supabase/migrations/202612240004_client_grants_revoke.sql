-- Least-privilege grants for all client-facing tables.
revoke all on table public.companion_links from anon,authenticated;
grant select,update on table public.companion_links to authenticated;

revoke all on table public.vials from anon,authenticated;
grant select on table public.vials to anon,authenticated;

revoke all on table public.world_events from anon,authenticated;
grant select on table public.world_events to authenticated;

-- Revocation invalidates the stored token hash immediately without exposing it.
create or replace function public.revoke_companion_link(p_world_id uuid)
returns boolean language plpgsql security definer set search_path=public as $$
declare changed boolean;
begin
 if auth.uid() is null or not exists(select 1 from public.worlds where id=p_world_id and owner_id=auth.uid()) then
   raise exception 'Not allowed';
 end if;
 update public.companion_links set active=false,revoked_at=now()
 where world_id=p_world_id and active=true;
 changed:=found;
 return changed;
end; $$;
revoke all on function public.revoke_companion_link(uuid) from public,anon;
grant execute on function public.revoke_companion_link(uuid) to authenticated;
