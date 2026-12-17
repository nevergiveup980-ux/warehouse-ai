-- REVIEW ONLY. Do not apply to production without approval.
-- Personal pilot; shared sales approval requires a separate membership model.
begin;
create table if not exists public.installer_returns (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id),
 return_number text not null check (length(trim(return_number)) > 0),
 job_name text not null, job_number text not null, po_number text,
 installer_name text not null, sales_rep text not null,
 received_date date not null, warehouse text, return_location text,
 notes text, created_at timestamptz not null default now(),
 unique(user_id, return_number), unique(id,user_id)
);
create table if not exists public.installer_return_items (
 id uuid primary key default gen_random_uuid(),
 return_id uuid not null, user_id uuid not null,
 description text not null check(length(trim(description)) > 0),
 quantity numeric not null check(quantity > 0),
 unit text not null check(length(trim(unit)) > 0),
 condition text, disposition text not null default 'pending'
 check(disposition in ('pending','stock','hold','supplier','dispose')),
 approval_reference text, approved_at timestamptz,
 check(disposition = 'pending' or (approval_reference is not null and approved_at is not null)),
 foreign key(return_id,user_id) references public.installer_returns(id,user_id)
);
alter table public.installer_returns enable row level security;
alter table public.installer_return_items enable row level security;
create policy installer_returns_read on public.installer_returns for select to authenticated using(user_id=(select auth.uid()));
create policy installer_returns_insert on public.installer_returns for insert to authenticated with check(user_id=(select auth.uid()));
create policy installer_return_items_read on public.installer_return_items for select to authenticated using(user_id=(select auth.uid()));
create policy installer_return_items_insert on public.installer_return_items for insert to authenticated with check(user_id=(select auth.uid()) and disposition='pending');
grant select,insert on public.installer_returns,public.installer_return_items to authenticated;
-- No update/delete grants are added; no stock mutations or approval RPC.
-- Before deployment verify existing grants, policies, and tenant isolation.
commit;
