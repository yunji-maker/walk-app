-- 산책기록 PWA — Supabase SQL 에디터에서 그대로 실행한다.
-- lovely-beaming-yeti.md 계획의 §2를 그대로 옮긴 것.

create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  image_url text not null,
  lat float8,
  lng float8,
  caption text,
  tags text[] check (array_length(tags,1) is null or array_length(tags,1) between 3 and 5),
  mood text check (mood is null or mood in ('고요','설렘','쓸쓸','따뜻','활기','몽롱')),
  caption_source text check (caption_source is null or caption_source in ('ai','edited')),
  caption_status text not null default 'pending'
    check (caption_status in ('pending','done','failed','skipped')),
  captured_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.records enable row level security;

drop policy if exists "records_select_own" on public.records;
create policy "records_select_own" on public.records for select using (auth.uid() = user_id);

drop policy if exists "records_insert_own" on public.records;
create policy "records_insert_own" on public.records for insert with check (auth.uid() = user_id);

drop policy if exists "records_update_own" on public.records;
create policy "records_update_own" on public.records for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "records_delete_own" on public.records;
create policy "records_delete_own" on public.records for delete using (auth.uid() = user_id);

create index if not exists records_user_captured_idx on public.records (user_id, captured_at desc);

-- Storage: private 버킷 + 사용자 폴더 스코프. 업로드 경로는 반드시 {user_id}/{uuid}.jpg 형태여야 한다.
insert into storage.buckets (id, name, public)
values ('walk-photos', 'walk-photos', false)
on conflict (id) do nothing;

drop policy if exists "walk_photos_insert_own" on storage.objects;
create policy "walk_photos_insert_own" on storage.objects for insert
  with check (bucket_id = 'walk-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "walk_photos_select_own" on storage.objects;
create policy "walk_photos_select_own" on storage.objects for select
  using (bucket_id = 'walk-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "walk_photos_delete_own" on storage.objects;
create policy "walk_photos_delete_own" on storage.objects for delete
  using (bucket_id = 'walk-photos' and (storage.foldername(name))[1] = auth.uid()::text);
