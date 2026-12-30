-- =====================================================================
-- PLAYVERSE — Production Supabase Schema, RLS, Storage & Piece Locking
-- Run this migration inside Supabase SQL Editor (or via supabase db push)
-- =====================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  avatar_url text,
  xp integer not null default 0,
  level integer not null default 1,
  games_played integer not null default 0,
  games_completed integer not null default 0,
  total_playtime_seconds integer not null default 0,
  best_streak integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. GAMES CATALOG
create table if not exists public.games (
  id text primary key,
  title text not null,
  category text not null,
  difficulty text not null,
  is_multiplayer boolean not null default false,
  play_count bigint not null default 0,
  created_at timestamptz not null default now()
);

-- 3. USER SCORES
create table if not exists public.user_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  guest_id text,
  display_name text not null default 'Player',
  game_id text not null references public.games(id) on delete cascade,
  score integer not null,
  time_seconds integer,
  difficulty text not null default 'medium',
  won boolean not null default true,
  created_at timestamptz not null default now(),
  constraint score_positive check (score >= 0)
);
create index if not exists idx_user_scores_game on public.user_scores(game_id, score desc);

-- 4. PUZZLE IMAGES (Storage metadata)
create table if not exists public.puzzle_images (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  guest_id text,
  storage_path text not null,
  public_url text not null,
  width integer not null,
  height integer not null,
  mime_type text not null,
  created_at timestamptz not null default now()
);

-- 5. PUZZLES
create table if not exists public.puzzles (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  title text not null,
  description text,
  category text not null default 'Community Creations',
  difficulty text not null default 'Medium',
  piece_count integer not null check (piece_count in (9, 16, 25, 50, 100, 200, 500)),
  rows integer not null,
  cols integer not null,
  image_id uuid references public.puzzle_images(id) on delete set null,
  image_url text not null,
  creator_id uuid references public.profiles(id) on delete set null,
  creator_name text not null default 'Guest',
  is_public boolean not null default true,
  plays integer not null default 0,
  seed integer not null default floor(random() * 2147483647)::int,
  created_at timestamptz not null default now()
);
create index if not exists idx_puzzles_category on public.puzzles(category, created_at desc);

-- 6. PUZZLE COLLECTIONS
create table if not exists public.puzzle_collections (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  puzzle_ids uuid[] not null default '{}',
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. PUZZLE ROOMS
create table if not exists public.puzzle_rooms (
  id uuid primary key default gen_random_uuid(),
  room_code text unique not null,
  title text not null,
  puzzle_id uuid references public.puzzles(id) on delete cascade,
  puzzle_title text not null,
  image_url text not null,
  piece_count integer not null,
  rows integer not null,
  cols integer not null,
  seed integer not null default 12345,
  host_session_id text not null,
  host_name text not null,
  is_public boolean not null default true,
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  progress_pct numeric(5,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);
create index if not exists idx_puzzle_rooms_code on public.puzzle_rooms(room_code);
create index if not exists idx_puzzle_rooms_public on public.puzzle_rooms(is_public, status, updated_at desc);

-- 8. ROOM PLAYERS
create table if not exists public.room_players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.puzzle_rooms(id) on delete cascade,
  session_id text not null,
  user_id uuid references public.profiles(id) on delete set null,
  display_name text not null,
  cursor_color text not null,
  pieces_placed integer not null default 0,
  is_host boolean not null default false,
  is_online boolean not null default true,
  last_seen_at timestamptz not null default now(),
  unique(room_id, session_id)
);

-- 9. PUZZLE PIECES (authoritative positions)
create table if not exists public.puzzle_pieces (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.puzzle_rooms(id) on delete cascade,
  piece_index integer not null,
  row_idx integer not null,
  col_idx integer not null,
  x double precision not null,
  y double precision not null,
  rotation integer not null default 0,
  is_placed boolean not null default false,
  group_id integer not null,
  placed_by text,
  updated_at timestamptz not null default now(),
  unique(room_id, piece_index)
);
create index if not exists idx_puzzle_pieces_room on public.puzzle_pieces(room_id);

-- 10. PIECE LOCKS (server-authoritative short TTL locks)
create table if not exists public.piece_locks (
  room_id uuid not null references public.puzzle_rooms(id) on delete cascade,
  piece_index integer not null,
  locked_by_session text not null,
  locked_by_name text not null,
  locked_color text not null,
  expires_at timestamptz not null,
  primary key(room_id, piece_index)
);

-- 11. PUZZLE CHAT
create table if not exists public.puzzle_chat (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.puzzle_rooms(id) on delete cascade,
  session_id text not null,
  sender_name text not null,
  sender_color text not null,
  message text not null check (char_length(message) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists idx_puzzle_chat_room on public.puzzle_chat(room_id, created_at asc);

-- 12. ACHIEVEMENTS
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  achievement_key text not null,
  unlocked_at timestamptz not null default now(),
  unique(user_id, achievement_key)
);

-- 13. FAVOURITES
create table if not exists public.favourites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  puzzle_id uuid references public.puzzles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, puzzle_id)
);

-- =====================================================================
-- SERVER-AUTHORITATIVE PIECE LOCKING RPCs
-- Prevents conflicting drags & auto-expires stale locks after 12 seconds
-- =====================================================================

create or replace function public.claim_piece_lock(
  p_room_id uuid,
  p_piece_index integer,
  p_session_id text,
  p_name text,
  p_color text,
  p_ttl_seconds integer default 12
) returns jsonb
language plpgsql
security definer
as $$
declare
  v_existing public.piece_locks%rowtype;
  v_expires timestamptz := now() + make_interval(secs => greatest(5, least(p_ttl_seconds, 30)));
begin
  -- Clear expired locks for this piece
  delete from public.piece_locks
  where room_id = p_room_id and piece_index = p_piece_index and expires_at < now();

  select * into v_existing
  from public.piece_locks
  where room_id = p_room_id and piece_index = p_piece_index
  for update;

  if not found then
    insert into public.piece_locks(room_id, piece_index, locked_by_session, locked_by_name, locked_color, expires_at)
    values (p_room_id, p_piece_index, p_session_id, p_name, p_color, v_expires);
    return jsonb_build_object('acquired', true, 'expires_at', v_expires);
  elsif v_existing.locked_by_session = p_session_id then
    update public.piece_locks
    set expires_at = v_expires
    where room_id = p_room_id and piece_index = p_piece_index;
    return jsonb_build_object('acquired', true, 'expires_at', v_expires);
  else
    return jsonb_build_object(
      'acquired', false,
      'locked_by_name', v_existing.locked_by_name,
      'locked_color', v_existing.locked_color,
      'expires_at', v_existing.expires_at
    );
  end if;
end;
$$;

create or replace function public.release_piece_lock(
  p_room_id uuid,
  p_piece_index integer,
  p_session_id text
) returns void
language plpgsql
security definer
as $$
begin
  delete from public.piece_locks
  where room_id = p_room_id
    and piece_index = p_piece_index
    and (locked_by_session = p_session_id or expires_at < now());
end;
$$;

create or replace function public.commit_piece_move(
  p_room_id uuid,
  p_piece_index integer,
  p_session_id text,
  p_x double precision,
  p_y double precision,
  p_rotation integer,
  p_is_placed boolean,
  p_group_id integer
) returns jsonb
language plpgsql
security definer
as $$
declare
  v_lock public.piece_locks%rowtype;
  v_total integer;
  v_placed integer;
  v_pct numeric(5,2);
begin
  select * into v_lock from public.piece_locks
  where room_id = p_room_id and piece_index = p_piece_index and expires_at >= now();

  if found and v_lock.locked_by_session <> p_session_id then
    return jsonb_build_object('ok', false, 'reason', 'locked_by_other');
  end if;

  update public.puzzle_pieces
  set x = p_x,
      y = p_y,
      rotation = p_rotation,
      is_placed = p_is_placed,
      group_id = p_group_id,
      placed_by = case when p_is_placed then coalesce(placed_by, p_session_id) else placed_by end,
      updated_at = now()
  where room_id = p_room_id and piece_index = p_piece_index;

  delete from public.piece_locks
  where room_id = p_room_id and piece_index = p_piece_index and locked_by_session = p_session_id;

  select count(*), count(*) filter (where is_placed) into v_total, v_placed
  from public.puzzle_pieces
  where room_id = p_room_id;

  v_pct := case when v_total > 0 then round((v_placed::numeric / v_total::numeric) * 100, 2) else 0 end;

  update public.puzzle_rooms
  set progress_pct = v_pct,
      status = case when v_pct >= 100 then 'completed' else 'active' end,
      completed_at = case when v_pct >= 100 and completed_at is null then now() else completed_at end,
      updated_at = now()
  where id = p_room_id;

  if p_is_placed then
    update public.room_players
    set pieces_placed = pieces_placed + 1, last_seen_at = now()
    where room_id = p_room_id and session_id = p_session_id;
  end if;

  return jsonb_build_object('ok', true, 'progress_pct', v_pct);
end;
$$;

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.user_scores enable row level security;
alter table public.puzzle_images enable row level security;
alter table public.puzzles enable row level security;
alter table public.puzzle_collections enable row level security;
alter table public.puzzle_rooms enable row level security;
alter table public.room_players enable row level security;
alter table public.puzzle_pieces enable row level security;
alter table public.piece_locks enable row level security;
alter table public.puzzle_chat enable row level security;
alter table public.achievements enable row level security;
alter table public.favourites enable row level security;

-- Public readable catalog & leaderboards
create policy "games_read" on public.games for select using (true);
create policy "scores_read" on public.user_scores for select using (true);
create policy "scores_insert" on public.user_scores for insert with check (score >= 0);

-- Profiles (self-edit)
create policy "profiles_read" on public.profiles for select using (true);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);

-- Puzzles & images (public gallery + user uploads)
create policy "puzzles_read_public" on public.puzzles for select using (is_public = true or creator_id = auth.uid());
create policy "puzzles_insert" on public.puzzles for insert with check (true);
create policy "puzzle_images_read" on public.puzzle_images for select using (true);
create policy "puzzle_images_insert" on public.puzzle_images for insert with check (true);

-- Collections, achievements, favourites (owner-only)
create policy "collections_own" on public.puzzle_collections for all using (owner_id = auth.uid() or is_public = true);
create policy "achievements_own" on public.achievements for all using (user_id = auth.uid());
create policy "favourites_own" on public.favourites for all using (user_id = auth.uid());

-- Collaborative rooms (accessible by room code for guests & signed-in players)
create policy "rooms_read" on public.puzzle_rooms for select using (true);
create policy "rooms_insert" on public.puzzle_rooms for insert with check (true);
create policy "rooms_update" on public.puzzle_rooms for update using (true);
create policy "room_players_all" on public.room_players for all using (true) with check (true);
create policy "puzzle_pieces_read" on public.puzzle_pieces for select using (true);
create policy "puzzle_pieces_insert" on public.puzzle_pieces for insert with check (true);
create policy "piece_locks_read" on public.piece_locks for select using (true);
create policy "puzzle_chat_read" on public.puzzle_chat for select using (true);
create policy "puzzle_chat_insert" on public.puzzle_chat for insert with check (char_length(message) between 1 and 500);

-- Realtime Publication
alter publication supabase_realtime add table public.puzzle_rooms;
alter publication supabase_realtime add table public.room_players;
alter publication supabase_realtime add table public.puzzle_pieces;
alter publication supabase_realtime add table public.piece_locks;
alter publication supabase_realtime add table public.puzzle_chat;

-- Storage bucket for user-uploaded puzzle images
insert into storage.buckets (id, name, public)
values ('puzzle-uploads', 'puzzle-uploads', true)
on conflict (id) do nothing;

create policy "puzzle_uploads_read" on storage.objects for select using (bucket_id = 'puzzle-uploads');
create policy "puzzle_uploads_insert" on storage.objects for insert with check (bucket_id = 'puzzle-uploads');
