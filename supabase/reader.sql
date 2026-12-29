-- Apply to a disposable project first. Leaves legacy D1 tables untouched.
begin;
create table public.reader_progress_v2 (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9-]{1,120}$'),
  position jsonb,
  "positionRevision" integer not null default 0,
  answers jsonb not null default '{}',
  "correctQuizzes" jsonb not null default '{}',
  done boolean not null default false,
  completion_set boolean not null default false,
  updated bigint not null default 0,
  primary key (owner, slug),
  check (jsonb_typeof(answers) = 'object' and jsonb_typeof("correctQuizzes") = 'object')
);
alter table public.reader_progress_v2 enable row level security;
revoke all on public.reader_progress_v2 from public, anon, authenticated;
grant select, insert, update on public.reader_progress_v2 to authenticated;
create policy own_progress on public.reader_progress_v2 for all to authenticated
  using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);

-- Serialize writes on each account/lecture. Guest imports only fill missing fields.
create function public.save_reader_change(change jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  r public.reader_progress_v2;
  old jsonb := change->'import';
  q jsonb := change->'quiz';
  stamp bigint := floor(extract(epoch from clock_timestamp()) * 1000);
begin
  if auth.uid() is null or octet_length(change::text) > 262144 then
    raise exception 'Invalid reader request';
  end if;
  insert into public.reader_progress_v2(slug) values (change->>'slug')
    on conflict do nothing;
  select * into strict r from public.reader_progress_v2
    where owner = auth.uid() and slug = change->>'slug' for update;
  if old is not null then
    r.answers := coalesce(old->'answers', '{}') || r.answers;
    r."correctQuizzes" := coalesce(old->'correctQuizzes', '{}') || r."correctQuizzes";
    if r.position is null and jsonb_typeof(old->'position') = 'object' then
      r.position := old->'position';
      r."positionRevision" := 1;
    end if;
    if not r.completion_set and jsonb_typeof(old->'done') = 'boolean' then
      r.done := (old->>'done')::boolean;
      r.completion_set := true;
    end if;
    stamp := greatest(r.updated, least(stamp, coalesce((old->>'updated')::bigint, stamp)));
  elsif q is not null then
    r.answers := r.answers || jsonb_build_object(q->>'id', q->'answer');
    if q->>'correct' = 'true' then
      r."correctQuizzes" := r."correctQuizzes" || jsonb_build_object(q->>'id', true);
    end if;
  elsif jsonb_typeof(change->'done') = 'boolean' then
    r.done := (change->>'done')::boolean;
    r.completion_set := true;
  elsif jsonb_typeof(change->'position') = 'object' then
    if r."positionRevision" is distinct from (change->>'positionRevision')::integer then
      return jsonb_build_object('record', to_jsonb(r), 'conflict', true);
    end if;
    r.position := change->'position';
    r."positionRevision" := r."positionRevision" + 1;
  else
    raise exception 'Unknown reader change';
  end if;
  update public.reader_progress_v2 set position = r.position, "positionRevision" = r."positionRevision",
    answers = r.answers, "correctQuizzes" = r."correctQuizzes", done = r.done,
    completion_set = r.completion_set, updated = stamp
    where owner = auth.uid() and slug = r.slug returning * into r;
  return jsonb_build_object('record', to_jsonb(r), 'conflict', false);
end;
$$;
revoke all on function public.save_reader_change(jsonb) from public, anon;
grant execute on function public.save_reader_change(jsonb) to authenticated;
commit;
