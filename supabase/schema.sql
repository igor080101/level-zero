-- Level Zero: rode este arquivo inteiro no Supabase > SQL Editor > New query > Run.
-- Pode rodar de novo sem problema: tudo é criado só se ainda não existir.

-- Perfis: um por usuário, criado automaticamente no cadastro.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Progresso de cada pessoa em cada missão.
create table if not exists public.progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  mission_id text not null,
  done boolean[] not null default array[false, false, false, false],
  fields jsonb not null default '{}'::jsonb,
  cur smallint not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, mission_id)
);

-- Nota e comentário sobre cada missão (é o dado de validação).
create table if not exists public.feedback (
  user_id uuid not null references auth.users (id) on delete cascade,
  mission_id text not null,
  rating smallint check (rating between 1 and 5),
  comment text,
  updated_at timestamptz not null default now(),
  primary key (user_id, mission_id)
);

-- Diz se quem está logado é admin. security definer evita recursão nas políticas.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- Cria o perfil quando alguém se cadastra.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.feedback enable row level security;

-- Perfis: cada um vê o seu; admin vê todos. Ninguém consegue se promover a admin pelo app.
drop policy if exists "perfil: ler o proprio ou admin" on public.profiles;
create policy "perfil: ler o proprio ou admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
drop policy if exists "perfil: editar o proprio" on public.profiles;
create policy "perfil: editar o proprio" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated, anon;
grant update (name) on public.profiles to authenticated;

-- Progresso: cada um mexe só no seu; admin só lê.
drop policy if exists "progresso: ler o proprio ou admin" on public.progress;
create policy "progresso: ler o proprio ou admin" on public.progress
  for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "progresso: criar o proprio" on public.progress;
create policy "progresso: criar o proprio" on public.progress
  for insert with check (user_id = auth.uid());
drop policy if exists "progresso: editar o proprio" on public.progress;
create policy "progresso: editar o proprio" on public.progress
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Feedback: mesma lógica.
drop policy if exists "feedback: ler o proprio ou admin" on public.feedback;
create policy "feedback: ler o proprio ou admin" on public.feedback
  for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "feedback: criar o proprio" on public.feedback;
create policy "feedback: criar o proprio" on public.feedback
  for insert with check (user_id = auth.uid());
drop policy if exists "feedback: editar o proprio" on public.feedback;
create policy "feedback: editar o proprio" on public.feedback
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Páginas públicas dos projetos (uma por pessoa e missão). Qualquer pessoa lê; só o dono cria e edita.
create table if not exists public.showcases (
  user_id uuid not null references auth.users (id) on delete cascade,
  mission_id text not null,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,80}$'),
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, mission_id)
);
alter table public.showcases enable row level security;
drop policy if exists "vitrine: leitura publica" on public.showcases;
create policy "vitrine: leitura publica" on public.showcases for select using (true);
drop policy if exists "vitrine: criar a propria" on public.showcases;
create policy "vitrine: criar a propria" on public.showcases for insert with check (user_id = auth.uid());
drop policy if exists "vitrine: editar a propria" on public.showcases;
create policy "vitrine: editar a propria" on public.showcases for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Ficha de nível: campos públicos do perfil, escolhidos pela própria pessoa.
alter table public.profiles add column if not exists handle text;
alter table public.profiles add column if not exists is_public boolean not null default false;
alter table public.profiles add column if not exists headline text;
alter table public.profiles add column if not exists seeking text;
alter table public.profiles add column if not exists contact_url text;
alter table public.profiles add column if not exists featured text[] not null default '{}';
alter table public.profiles add column if not exists avatar_url text;
create unique index if not exists profiles_handle_key on public.profiles (handle);
alter table public.profiles drop constraint if exists profiles_handle_format;
alter table public.profiles add constraint profiles_handle_format check (handle is null or handle ~ '^[a-z0-9-]{3,30}$');
alter table public.profiles drop constraint if exists profiles_text_limits;
alter table public.profiles add constraint profiles_text_limits check (
  coalesce(length(headline), 0) <= 280 and coalesce(length(seeking), 0) <= 120
  and (contact_url is null or contact_url ~ '^https://') and cardinality(featured) <= 3
  and (avatar_url is null or avatar_url ~ '^https://'));

-- Dados da ficha pública. Só devolve perfis marcados como públicos e só campos seguros:
-- nada de respostas das perguntas, e-mail ou textos privados das missões.
create or replace function public.public_profile(p_handle text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'profile', jsonb_build_object(
      'name', p.name, 'handle', p.handle, 'headline', p.headline, 'seeking', p.seeking,
      'contact_url', p.contact_url, 'featured', to_jsonb(p.featured), 'avatar_url', p.avatar_url, 'since', p.created_at),
    'progress', coalesce((
      select jsonb_agg(jsonb_build_object(
        'mission_id', pr.mission_id, 'done', to_jsonb(pr.done), 'updated_at', pr.updated_at,
        'doneAt', pr.fields -> 'doneAt', 'firstTry', pr.fields -> 'firstTry', 'tries', pr.fields -> 'tries',
        'repoOk', coalesce((pr.fields -> 'repoCheck' ->> 'ok')::boolean, false),
        'twistResp', pr.fields ->> 'twistResp', 'rubric', pr.fields -> 'rubric',
        'twistIdx', case when jsonb_typeof(pr.fields -> 'seed') = 'number' and (pr.fields ->> 'seed')::bigint % 2 = 1 then 1 else 0 end,
        'aiFound', coalesce(length(pr.fields ->> 'aiWhy'), 0) >= 40,
        'nfeats', case when jsonb_typeof(pr.fields -> 'feats') = 'array' then jsonb_array_length(pr.fields -> 'feats') else 0 end))
      from public.progress pr where pr.user_id = p.id), '[]'::jsonb),
    'showcases', coalesce((
      select jsonb_agg(jsonb_build_object('mission_id', s.mission_id, 'slug', s.slug, 'data', s.data, 'updated_at', s.updated_at))
      from public.showcases s where s.user_id = p.id), '[]'::jsonb))
  from public.profiles p
  where p.handle = lower(p_handle) and p.is_public;
$$;
grant update (name, handle, is_public, headline, seeking, contact_url, featured, avatar_url) on public.profiles to authenticated;
-- Contas criadas antes do gatilho de perfil podem criar a própria linha (nunca como admin).
drop policy if exists "perfil: criar o proprio" on public.profiles;
create policy "perfil: criar o proprio" on public.profiles
  for insert with check (id = auth.uid());
grant insert (id, email, name, handle, is_public, headline, seeking, contact_url, featured, avatar_url) on public.profiles to authenticated;
revoke all on function public.public_profile(text) from public;
grant execute on function public.public_profile(text) to anon, authenticated;

-- Acesso pela API do site (supabase-js). Projetos novos do Supabase não liberam
-- tabelas novas automaticamente: sem estes grants, nada é lido nem salvo.
-- As políticas de RLS acima continuam decidindo quais linhas cada pessoa vê.
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update on public.progress to authenticated;
grant select, insert, update on public.feedback to authenticated;
grant execute on function public.is_admin() to authenticated;
grant usage on schema public to anon;
grant select on public.showcases to anon, authenticated;
grant insert, update on public.showcases to authenticated;

-- Foto de perfil: bucket público "avatars", até 2 MB, só imagem. Cada pessoa só mexe na pasta com o próprio id.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "avatar: ver a propria pasta" on storage.objects;
create policy "avatar: ver a propria pasta" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatar: enviar na propria pasta" on storage.objects;
create policy "avatar: enviar na propria pasta" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatar: apagar da propria pasta" on storage.objects;
create policy "avatar: apagar da propria pasta" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Perfis de quem entrou antes deste script existir.
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

-- Depois do seu primeiro login no site, torne-se admin (troque pelo seu e-mail):
-- update public.profiles set is_admin = true where email = 'seu-email@exemplo.com';
