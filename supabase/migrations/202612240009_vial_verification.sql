-- Recompute a Vial checksum from its immutable JSONB snapshot before display/export.
create or replace function public.verify_vial_checksum(p_vial_id uuid)
returns boolean language plpgsql security definer set search_path=public,extensions as $$
declare snap jsonb; stored text; owner uuid; public_read boolean; computed text;
begin
 select snapshot,checksum_sha256,owner_id,is_public
 into snap,stored,owner,public_read
 from public.vials where id=p_vial_id;
 if not found then return false; end if;
 if not public_read and (auth.uid() is null or auth.uid()<>owner) then return false; end if;
 computed:=encode(extensions.digest(convert_to(snap::text,'UTF8'),'sha256'),'hex');
 return computed=stored;
end; $$;
revoke all on function public.verify_vial_checksum(uuid) from public;
grant execute on function public.verify_vial_checksum(uuid) to anon,authenticated;
