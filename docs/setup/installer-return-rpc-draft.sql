-- REVIEW ONLY: apply after installer-return-schema-draft.sql in isolated test database.
begin;
create function public.wo2_register_return(p_id uuid,p_header jsonb,p_items jsonb)
returns uuid language plpgsql security invoker set search_path='' as $$
declare uid uuid := auth.uid(); item jsonb;
begin
 if uid is null or p_id is null then raise exception 'Authorized session and record ID required'; end if;
 if jsonb_typeof(p_items) is distinct from 'array' then raise exception 'Items required'; end if;
 if jsonb_array_length(p_items) not between 1 and 100 then raise exception 'Invalid item count'; end if;
 insert into public.installer_returns(id,user_id,return_number,job_name,job_number,po_number,installer_name,sales_rep,received_date,warehouse,return_location,notes)
 values(p_id,uid,'RT-'||p_id::text,p_header->>'job_name',p_header->>'job_number',p_header->>'po_number',p_header->>'installer_name',p_header->>'sales_rep',(p_header->>'received_date')::date,p_header->>'warehouse',p_header->>'return_location',p_header->>'notes');
 for item in select value from jsonb_array_elements(p_items) loop
 insert into public.installer_return_items(return_id,user_id,description,quantity,unit,condition,disposition)
 values(p_id,uid,item->>'description',(item->>'quantity')::numeric,item->>'unit',item->>'condition','pending');
 end loop;
 return p_id;
end $$;
create function public.wo2_lookup_return(p_id uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('header',to_jsonb(r),'items',coalesce((select jsonb_agg(to_jsonb(i) order by i.id) from public.installer_return_items i where i.return_id=r.id and i.user_id=r.user_id),'[]'::jsonb))
 from public.installer_returns r where r.id=p_id and r.user_id=auth.uid();
$$;
revoke all on function public.wo2_register_return(uuid,jsonb,jsonb),public.wo2_lookup_return(uuid) from public,anon;
grant execute on function public.wo2_register_return(uuid,jsonb,jsonb),public.wo2_lookup_return(uuid) to authenticated;
commit;
-- Duplicate ID fails without inserting another record. After an ambiguous network failure,
-- lookup the same ID and compare payload before allowing print. No automatic retry.
-- Owner-only RLS remains in force; no inventory mutation or photo upload.
