create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.order_catalog (
  product_id text primary key,
  brand text not null,
  unit_price numeric(12, 2) not null check (unit_price > 0),
  currency text not null default 'EGP' check (currency = 'EGP')
);
revoke all on private.order_catalog from public, anon, authenticated;

insert into private.order_catalog (product_id, brand, unit_price) values
  ('balas-rose', 'IBRAQ', 2100),
  ('nude-coral-diamond', 'IBRAQ', 2100),
  ('blue-diamond-aqua', 'IBRAQ', 2100),
  ('emerald-soul-diamond', 'IBRAQ', 2100),
  ('white-regent-diamond', 'IBRAQ', 2100),
  ('pink-diamond-sakura', 'IBRAQ', 2100),
  ('purple-heart-diamond', 'IBRAQ', 2100),
  ('powder-musk', 'IBRAQ', 1400),
  ('abaq-pomegranate', 'IBRAQ', 1300),
  ('diamond-grey-box', 'IBRAQ', 3400),
  ('diamond-grey-single', 'IBRAQ', 1100),
  ('diamond-burgundy-box', 'IBRAQ', 3400),
  ('diamond-burgundy-single', 'IBRAQ', 1100),
  ('tobacco-collection-box', 'IBRAQ', 4000),
  ('tobacco-collection-single', 'IBRAQ', 800),
  ('musk-collection-box', 'IBRAQ', 1500),
  ('musk-collection-single', 'IBRAQ', 400),
  ('miss-arrogate-deluxe', 'ASSAF', 2600),
  ('dangerous-arrogate', 'ASSAF', 2400),
  ('lip-stick', 'ASSAF', 2400),
  ('first-night', 'ASSAF', 2200),
  ('gris-erik-luxury', 'ASSAF', 2400),
  ('miss-gris-intense', 'ASSAF', 2000),
  ('miss-laverne-bloom', 'LAVERNE', 2100),
  ('miss-laverne-garden-set', 'LAVERNE', 5000),
  ('fearless', 'LAVERNE', 1950),
  ('blue-laverne-elixir', 'LAVERNE', 1950),
  ('musk-garden', 'LAVERNE', 1850),
  ('miss-laverne-little-garden', 'LAVERNE', 1700),
  ('laverne-mini-garden-set', 'LAVERNE', 1800),
  ('match-carora-girl', 'MATCH', 1300),
  ('match-rouge', 'MATCH', 1300),
  ('match-number-5', 'MATCH', 1300),
  ('match-sumer-hamer', 'MATCH', 1300),
  ('match-blue-horse', 'MATCH', 1300),
  ('bridal-musk', 'MATCH', 1300),
  ('match-sauv', 'MATCH', 1300),
  ('match-lina', 'MATCH', 1300),
  ('match-million', 'MATCH', 1300)
on conflict (product_id) do update
set brand = excluded.brand, unit_price = excluded.unit_price, currency = excluded.currency;

create or replace function private.create_order(
  p_reference text,
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_governorate text,
  p_payment_method text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_item jsonb;
  v_product private.order_catalog%rowtype;
  v_quantity integer;
  v_items jsonb := '[]'::jsonb;
  v_subtotal numeric(12, 2) := 0;
  v_shipping numeric(12, 2);
  v_total numeric(12, 2);
  v_deposit numeric(12, 2);
  v_governorate_name text;
  v_reference text := upper(pg_catalog.btrim(p_reference));
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if v_reference is null or v_reference !~ '^SO-[A-Z0-9-]{8,40}$' then raise exception 'Invalid reference' using errcode = '22023'; end if;
  if p_customer_name is null or pg_catalog.length(pg_catalog.btrim(p_customer_name)) not between 2 and 120 then raise exception 'Invalid customer name' using errcode = '22023'; end if;
  if p_customer_phone is null or p_customer_phone !~ '^\+20(10|11|12|15)[0-9]{8}$' then raise exception 'Invalid Egyptian mobile number' using errcode = '22023'; end if;
  if p_customer_address is null or pg_catalog.length(pg_catalog.btrim(p_customer_address)) not between 4 and 500 then raise exception 'Invalid address' using errcode = '22023'; end if;
  if p_payment_method is null or p_payment_method not in ('wallet', 'instapay') then raise exception 'Invalid payment method' using errcode = '22023'; end if;
  if pg_catalog.jsonb_typeof(p_items) is distinct from 'array' or pg_catalog.jsonb_array_length(p_items) not between 1 and 50 then raise exception 'Invalid items' using errcode = '22023'; end if;

  case p_governorate
    when 'cairo' then v_governorate_name := 'القاهرة'; v_shipping := 100;
    when 'giza' then v_governorate_name := 'الجيزة'; v_shipping := 100;
    when 'alexandria' then v_governorate_name := 'الإسكندرية'; v_shipping := 150;
    when 'qalyubia' then v_governorate_name := 'القليوبية'; v_shipping := 150;
    when 'sharqia' then v_governorate_name := 'الشرقية'; v_shipping := 150;
    when 'dakahlia' then v_governorate_name := 'الدقهلية'; v_shipping := 150;
    when 'beheira' then v_governorate_name := 'البحيرة'; v_shipping := 150;
    when 'gharbia' then v_governorate_name := 'الغربية'; v_shipping := 150;
    when 'monufia' then v_governorate_name := 'المنوفية'; v_shipping := 150;
    when 'kafr-el-sheikh' then v_governorate_name := 'كفر الشيخ'; v_shipping := 150;
    when 'damietta' then v_governorate_name := 'دمياط'; v_shipping := 150;
    when 'port-said' then v_governorate_name := 'بورسعيد'; v_shipping := 150;
    when 'ismailia' then v_governorate_name := 'الإسماعيلية'; v_shipping := 150;
    when 'suez' then v_governorate_name := 'السويس'; v_shipping := 150;
    when 'north-sinai' then v_governorate_name := 'شمال سيناء'; v_shipping := 150;
    when 'south-sinai' then v_governorate_name := 'جنوب سيناء'; v_shipping := 150;
    when 'fayoum' then v_governorate_name := 'الفيوم'; v_shipping := 150;
    when 'beni-suef' then v_governorate_name := 'بني سويف'; v_shipping := 150;
    when 'minya' then v_governorate_name := 'المنيا'; v_shipping := 150;
    when 'asyut' then v_governorate_name := 'أسيوط'; v_shipping := 150;
    when 'sohag' then v_governorate_name := 'سوهاج'; v_shipping := 150;
    when 'qena' then v_governorate_name := 'قنا'; v_shipping := 150;
    when 'luxor' then v_governorate_name := 'الأقصر'; v_shipping := 150;
    when 'aswan' then v_governorate_name := 'أسوان'; v_shipping := 150;
    when 'red-sea' then v_governorate_name := 'البحر الأحمر'; v_shipping := 150;
    when 'new-valley' then v_governorate_name := 'الوادي الجديد'; v_shipping := 150;
    when 'matruh' then v_governorate_name := 'مطروح'; v_shipping := 150;
    else raise exception 'Invalid governorate' using errcode = '22023';
  end case;

  for v_item in select value from pg_catalog.jsonb_array_elements(p_items)
  loop
    if pg_catalog.jsonb_typeof(v_item) <> 'object' then raise exception 'Invalid item' using errcode = '22023'; end if;
    select * into v_product from private.order_catalog where product_id = v_item ->> 'id';
    if not found then raise exception 'Unknown product' using errcode = '22023'; end if;
    if v_item ->> 'quantity' is null or (v_item ->> 'quantity') !~ '^[0-9]{1,2}$' then raise exception 'Invalid quantity' using errcode = '22023'; end if;
    v_quantity := (v_item ->> 'quantity')::integer;
    if v_quantity < 1 or v_quantity > 20 then raise exception 'Invalid quantity' using errcode = '22023'; end if;
    v_subtotal := v_subtotal + v_product.unit_price * v_quantity;
    v_items := v_items || pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object(
      'id', v_product.product_id,
      'name', coalesce(nullif(pg_catalog.left(pg_catalog.btrim(v_item ->> 'name'), 120), ''), pg_catalog.initcap(pg_catalog.replace(v_product.product_id, '-', ' '))),
      'nameAr', coalesce(nullif(pg_catalog.left(pg_catalog.btrim(v_item ->> 'nameAr'), 120), ''), pg_catalog.initcap(pg_catalog.replace(v_product.product_id, '-', ' '))),
      'brand', v_product.brand,
      'quantity', v_quantity,
      'currency', v_product.currency,
      'unit_price', v_product.unit_price,
      'line_total', v_product.unit_price * v_quantity
    ));
  end loop;

  v_total := v_subtotal + v_shipping;
  v_deposit := pg_catalog.round(v_total * 0.10);
  v_items := v_items || pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object(
    'id', 'shipping', 'name', 'Shipping (' || v_governorate_name || ')', 'brand', 'SOUL',
    'quantity', 1, 'currency', 'EGP', 'line_total', v_shipping
  ));

  insert into public.orders (
    reference, customer_user_id, customer_name, customer_phone, customer_address,
    items, totals, total_amount, deposit_amount, currency, payment_method, status
  ) values (
    v_reference, v_user_id, pg_catalog.btrim(p_customer_name), p_customer_phone,
    v_governorate_name || ' — ' || pg_catalog.btrim(p_customer_address),
    v_items,
    pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object(
      'currency', 'EGP', 'amount', v_total, 'deposit', v_deposit,
      'remaining', v_total - v_deposit, 'shipping', v_shipping
    )),
    v_total, v_deposit, 'EGP', p_payment_method, 'awaiting_deposit'
  );

  return pg_catalog.jsonb_build_object(
    'reference', v_reference, 'currency', 'EGP', 'total_amount', v_total,
    'deposit_amount', v_deposit, 'remaining_amount', v_total - v_deposit,
    'shipping_amount', v_shipping
  );
end;
$function$;

revoke all on function private.create_order(text, text, text, text, text, text, jsonb) from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.create_order(text, text, text, text, text, text, jsonb) to authenticated;

create or replace function public.create_order(
  p_reference text,
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_governorate text,
  p_payment_method text,
  p_items jsonb
)
returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.create_order(p_reference, p_customer_name, p_customer_phone, p_customer_address, p_governorate, p_payment_method, p_items);
$function$;
revoke all on function public.create_order(text, text, text, text, text, text, jsonb) from public, anon;
grant execute on function public.create_order(text, text, text, text, text, text, jsonb) to authenticated;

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
grant usage on schema private to authenticated;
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

drop policy if exists "Customers can submit orders" on public.orders;
revoke insert on public.orders from anon, authenticated;
