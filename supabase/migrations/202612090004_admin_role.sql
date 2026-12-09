create or replace function public.is_store_owner()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $function$
  select (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin';
$function$;
revoke all on function public.is_store_owner() from public, anon;
grant execute on function public.is_store_owner() to authenticated;

create or replace function private.assign_order_to_customer(p_reference text, p_email text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  target_user_id uuid;
  affected_rows integer;
begin
  if not public.is_store_owner() then return false; end if;
  select u.id into target_user_id from auth.users as u where lower(u.email) = lower(trim(p_email)) limit 1;
  if target_user_id is null then return false; end if;
  update public.orders set customer_user_id = target_user_id
  where reference = upper(trim(p_reference)) and (customer_user_id is null or customer_user_id = target_user_id);
  get diagnostics affected_rows = row_count;
  return affected_rows = 1;
end;
$function$;
revoke all on function private.assign_order_to_customer(text, text) from public, anon, authenticated;
grant execute on function private.assign_order_to_customer(text, text) to authenticated;

create or replace function public.assign_order_to_customer(p_reference text, p_email text)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if not public.is_store_owner() then return false; end if;
  return private.assign_order_to_customer(p_reference, p_email);
end;
$function$;
revoke all on function public.assign_order_to_customer(text, text) from public, anon;
grant execute on function public.assign_order_to_customer(text, text) to authenticated;

drop policy if exists "Customers and owner can view orders" on public.orders;
create policy "Customers and owner can view orders"
on public.orders
for select
to authenticated
using (customer_user_id = (select auth.uid()) or (select public.is_store_owner()));

drop policy if exists "Store owner can update orders" on public.orders;
create policy "Store owner can update orders"
on public.orders
for update
to authenticated
using ((select public.is_store_owner()))
with check ((select public.is_store_owner()));
