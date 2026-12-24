-- Keep immutable Vials when an owner account or live world is removed.
-- Archive payloads remain untouched; only their optional live-world/owner references are cleared.
alter table public.vials alter column world_id drop not null;
alter table public.vials alter column owner_id drop not null;
alter table public.vials drop constraint if exists vials_world_id_fkey;
alter table public.vials add constraint vials_world_id_fkey
 foreign key(world_id) references public.worlds(id) on delete set null;
alter table public.vials drop constraint if exists vials_owner_id_fkey;
alter table public.vials add constraint vials_owner_id_fkey
 foreign key(owner_id) references auth.users(id) on delete set null;

create or replace function public.reject_vial_mutation()
returns trigger language plpgsql as $$
begin
 if TG_OP='DELETE' then
  raise exception 'Vials are immutable archive records';
 end if;
 if (to_jsonb(NEW)-'owner_id'-'world_id') is distinct from (to_jsonb(OLD)-'owner_id'-'world_id') then
  raise exception 'Vial archive content is immutable';
 end if;
 if NEW.owner_id is distinct from OLD.owner_id and NEW.owner_id is not null then
  raise exception 'Vial ownership cannot be reassigned';
 end if;
 if NEW.world_id is distinct from OLD.world_id and NEW.world_id is not null then
  raise exception 'Vial world reference cannot be reassigned';
 end if;
 return NEW;
end; $$;
