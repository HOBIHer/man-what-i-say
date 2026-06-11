create extension if not exists pgcrypto;

do $$
begin
  create type public.app_gender as enum ('female', 'male');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.relationship_type as enum (
    'ambiguous',
    'dating',
    'long_term',
    'cohabitation',
    'marriage',
    'other'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.score_request_status as enum (
    'pending',
    'accepted',
    'declined',
    'revoked'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 80),
  gender public.app_gender not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.score_requests (
  id uuid primary key default gen_random_uuid(),
  giver_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  points integer not null check (points between 1 and 100),
  relationship_type public.relationship_type not null,
  status public.score_request_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  revoked_at timestamptz,
  constraint score_requests_distinct_users check (giver_id <> receiver_id)
);

create index if not exists profiles_gender_display_name_idx
  on public.profiles (gender, display_name);

create index if not exists score_requests_giver_status_idx
  on public.score_requests (giver_id, status, created_at desc);

create index if not exists score_requests_receiver_status_idx
  on public.score_requests (receiver_id, status, created_at desc);

create index if not exists score_requests_receiver_accepted_idx
  on public.score_requests (receiver_id, giver_id)
  where status = 'accepted';

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.score_requests enable row level security;

drop policy if exists profiles_select_authenticated on public.profiles;
create policy profiles_select_authenticated
on public.profiles
for select
to authenticated
using (true);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists score_requests_select_participants on public.score_requests;
create policy score_requests_select_participants
on public.score_requests
for select
to authenticated
using (auth.uid() = giver_id or auth.uid() = receiver_id);

grant usage on schema public to authenticated;
grant usage on type public.app_gender to authenticated;
grant usage on type public.relationship_type to authenticated;
grant usage on type public.score_request_status to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.score_requests to authenticated;
revoke insert, update, delete on public.score_requests from anon, authenticated;

create or replace function public.create_score_request(
  p_receiver_id uuid,
  p_points integer,
  p_relationship_type public.relationship_type
)
returns public.score_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_giver public.profiles%rowtype;
  v_receiver public.profiles%rowtype;
  v_used_points integer;
  v_inserted public.score_requests%rowtype;
begin
  if auth.uid() is null then
    raise exception 'MISSING_AUTH';
  end if;

  select *
  into v_giver
  from public.profiles
  where id = auth.uid()
  for update;

  if not found then
    raise exception 'MISSING_PROFILE';
  end if;

  if v_giver.gender <> 'female' then
    raise exception 'WRONG_ROLE_FEMALE_ONLY';
  end if;

  if p_receiver_id is null then
    raise exception 'RECEIVER_MUST_BE_MALE';
  end if;

  if p_receiver_id = v_giver.id then
    raise exception 'CANNOT_SCORE_SELF';
  end if;

  if p_points is null or p_points < 1 or p_points > 100 then
    raise exception 'POINTS_MUST_BE_1_TO_100';
  end if;

  if p_relationship_type is null then
    raise exception 'RELATIONSHIP_TYPE_REQUIRED';
  end if;

  select *
  into v_receiver
  from public.profiles
  where id = p_receiver_id;

  if not found or v_receiver.gender <> 'male' then
    raise exception 'RECEIVER_MUST_BE_MALE';
  end if;

  select coalesce(sum(points), 0)::integer
  into v_used_points
  from public.score_requests
  where giver_id = v_giver.id
    and status in ('pending', 'accepted', 'revoked');

  if 100 - v_used_points < p_points then
    raise exception 'NOT_ENOUGH_POINTS';
  end if;

  insert into public.score_requests (
    giver_id,
    receiver_id,
    points,
    relationship_type,
    status
  )
  values (
    v_giver.id,
    v_receiver.id,
    p_points,
    p_relationship_type,
    'pending'
  )
  returning * into v_inserted;

  return v_inserted;
end;
$$;

create or replace function public.respond_score_request(
  p_request_id uuid,
  p_accept boolean
)
returns public.score_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles%rowtype;
  v_request public.score_requests%rowtype;
begin
  if auth.uid() is null then
    raise exception 'MISSING_AUTH';
  end if;

  select *
  into v_profile
  from public.profiles
  where id = auth.uid();

  if not found then
    raise exception 'MISSING_PROFILE';
  end if;

  select *
  into v_request
  from public.score_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'REQUEST_NOT_FOUND';
  end if;

  if v_request.receiver_id <> v_profile.id then
    raise exception 'NOT_REQUEST_RECEIVER';
  end if;

  if v_request.status <> 'pending' then
    raise exception 'REQUEST_ALREADY_NOT_PENDING';
  end if;

  update public.score_requests
  set
    status = case
      when p_accept then 'accepted'::public.score_request_status
      else 'declined'::public.score_request_status
    end,
    responded_at = now()
  where id = p_request_id
  returning * into v_request;

  return v_request;
end;
$$;

create or replace function public.revoke_score_request(
  p_request_id uuid
)
returns public.score_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles%rowtype;
  v_request public.score_requests%rowtype;
begin
  if auth.uid() is null then
    raise exception 'MISSING_AUTH';
  end if;

  select *
  into v_profile
  from public.profiles
  where id = auth.uid();

  if not found then
    raise exception 'MISSING_PROFILE';
  end if;

  select *
  into v_request
  from public.score_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'REQUEST_NOT_FOUND';
  end if;

  if v_request.giver_id <> v_profile.id then
    raise exception 'NOT_REQUEST_GIVER';
  end if;

  if v_request.status <> 'accepted' then
    raise exception 'REQUEST_MUST_BE_ACCEPTED';
  end if;

  update public.score_requests
  set
    status = 'revoked',
    revoked_at = now()
  where id = p_request_id
  returning * into v_request;

  return v_request;
end;
$$;

create or replace function public.get_my_wallet()
returns table (
  total_points integer,
  used_points integer,
  available_points integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles%rowtype;
  v_used_points integer;
begin
  if auth.uid() is null then
    raise exception 'MISSING_AUTH';
  end if;

  select *
  into v_profile
  from public.profiles
  where id = auth.uid();

  if not found then
    raise exception 'MISSING_PROFILE';
  end if;

  if v_profile.gender <> 'female' then
    raise exception 'WRONG_ROLE_FEMALE_ONLY';
  end if;

  select coalesce(sum(points), 0)::integer
  into v_used_points
  from public.score_requests
  where giver_id = v_profile.id
    and status in ('pending', 'accepted', 'revoked');

  return query
  select
    100::integer as total_points,
    v_used_points as used_points,
    (100 - v_used_points)::integer as available_points;
end;
$$;

create or replace function public.get_male_summary(
  p_male_id uuid
)
returns table (
  male_id uuid,
  display_name text,
  total_score integer,
  supporter_count integer,
  average_points numeric,
  revoked_count integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles%rowtype;
  v_male public.profiles%rowtype;
begin
  if auth.uid() is null then
    raise exception 'MISSING_AUTH';
  end if;

  select *
  into v_profile
  from public.profiles
  where id = auth.uid();

  if not found then
    raise exception 'MISSING_PROFILE';
  end if;

  select *
  into v_male
  from public.profiles
  where id = p_male_id
    and gender = 'male';

  if not found then
    raise exception 'MALE_PROFILE_NOT_FOUND';
  end if;

  return query
  with stats as (
    select
      coalesce(sum(points) filter (where status = 'accepted'), 0)::integer as total_score,
      count(distinct giver_id) filter (where status = 'accepted')::integer as supporter_count,
      count(*) filter (where status = 'revoked')::integer as revoked_count
    from public.score_requests
    where receiver_id = p_male_id
  )
  select
    v_male.id as male_id,
    v_male.display_name,
    stats.total_score,
    stats.supporter_count,
    case
      when stats.supporter_count = 0 then 0::numeric
      else round(stats.total_score::numeric / stats.supporter_count::numeric, 2)
    end as average_points,
    stats.revoked_count
  from stats;
end;
$$;

revoke execute on function public.create_score_request(uuid, integer, public.relationship_type) from public;
revoke execute on function public.respond_score_request(uuid, boolean) from public;
revoke execute on function public.revoke_score_request(uuid) from public;
revoke execute on function public.get_my_wallet() from public;
revoke execute on function public.get_male_summary(uuid) from public;

grant execute on function public.create_score_request(uuid, integer, public.relationship_type) to authenticated;
grant execute on function public.respond_score_request(uuid, boolean) to authenticated;
grant execute on function public.revoke_score_request(uuid) to authenticated;
grant execute on function public.get_my_wallet() to authenticated;
grant execute on function public.get_male_summary(uuid) to authenticated;
