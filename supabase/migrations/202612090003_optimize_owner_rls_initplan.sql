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
