-- ═══════════════════════════════════════════════════════════════
--  Plateforme d'anniversaire — à coller dans Supabase › SQL Editor
--  Ton e-mail est déjà rempli : copie tout et clique sur Run.
-- ═══════════════════════════════════════════════════════════════

-- Moment d'ouverture : 26 décembre à 00:00 (nuit du 25 au 26).
-- +00 = heure GMT. Paris en hiver : '2026-12-26 00:00:00+01'
create or replace function public.date_ouverture() returns timestamptz
language sql stable as $$ select timestamptz '2026-12-26 00:00:00+00' $$;

-- ── Table des messages ─────────────────────────────────────────
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  auteur      text check (auteur is null or char_length(auteur) <= 80),   -- null = anonyme
  message     text not null check (char_length(message) between 1 and 4000),
  legende     text check (legende is null or char_length(legende) <= 300),
  photo_path  text
);
alter table public.messages enable row level security;
-- Droits de base (les projets récents ne les donnent plus par défaut)
grant insert on public.messages to anon, authenticated;
grant select on public.messages to authenticated;

-- Limite de 25 messages + fermeture à l'ouverture
create or replace function public.verifier_message() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(271225);
  if now() >= date_ouverture() then raise exception 'FERME'; end if;
  if (select count(*) from messages) >= 25 then raise exception 'COMPLET'; end if;
  new.created_at := now();
  return new;
end $$;

drop trigger if exists avant_insertion on public.messages;
create trigger avant_insertion before insert on public.messages
  for each row execute function public.verifier_message();

-- Tout le monde peut déposer un message…
drop policy if exists "deposer" on public.messages;
create policy "deposer" on public.messages for insert to anon, authenticated with check (true);

-- …mais seule toi peux les lire, et seulement après l'ouverture.
drop policy if exists "lire" on public.messages;
create policy "lire" on public.messages for select to authenticated
  using ((auth.jwt() ->> 'email') = 'mariehoba01@gmail.com' and now() >= date_ouverture());

-- Compteur public (le nombre, jamais le contenu)
create or replace function public.nombre_messages() returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from messages $$;
grant execute on function public.nombre_messages() to anon, authenticated;

-- ── Photos-souvenirs (bucket privé) ────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('souvenirs', 'souvenirs', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "deposer photo" on storage.objects;
create policy "deposer photo" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'souvenirs' and now() < public.date_ouverture());

drop policy if exists "lire photo" on storage.objects;
create policy "lire photo" on storage.objects for select to authenticated
  using (bucket_id = 'souvenirs'
         and (auth.jwt() ->> 'email') = 'mariehoba01@gmail.com'
         and now() >= public.date_ouverture());
