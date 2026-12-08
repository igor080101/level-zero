# Level Zero

Plataforma de missões para quem está começando em tecnologia: a pessoa escolhe um problema real de negócio, passa por quatro níveis (entender o problema, construir a solução, medir o impacto e contar a história) e sai com o projeto contado para README, LinkedIn e entrevista.

**Stack:** Next.js (App Router) + Supabase (login e banco Postgres) + Vercel (hospedagem).

## O que já existe

- Login com Google ou link mágico por e-mail.
- Catálogo de missões com filtro por área e progresso por missão.
- Área da missão com briefing, validação de cada nível, dicas de entrevistador e XP.
- Gerador de história em três formatos (README, LinkedIn e STAR).
- Progresso salvo no banco: a pessoa continua de qualquer dispositivo.
- Nota e comentário por missão.
- Página `/admin` com as métricas de validação: cadastros, quem começou, quem concluiu, funil por nível e comentários.

## Colocar no ar (cerca de 15 minutos)

### 1. Banco de dados (Supabase)
1. No painel do Supabase, abra **SQL Editor > New query**.
2. Cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.

Isso cria as tabelas `profiles`, `progress` e `feedback` com as políticas de segurança (RLS): cada pessoa só vê e altera os próprios dados, e só quem é admin lê tudo.

### 2. Login
1. **Authentication > Providers > Email**: deixe ativado (é o link mágico).
2. **Authentication > Providers > Google**: ative e cole o Client ID e o Client Secret criados no Google Cloud Console (OAuth consent screen + Credentials > OAuth client ID, tipo "Web application"). Em "Authorized redirect URIs" do Google, use a URL que o próprio Supabase mostra nessa tela (termina em `/auth/v1/callback`).
3. **Authentication > URL Configuration**:
   - **Site URL**: a URL do site na Vercel (ex.: `https://level-zero.vercel.app`).
   - **Redirect URLs**: adicione `https://SEU-DOMINIO/missoes` e `http://localhost:3000/missoes`.

Se quiser subir rápido, pode pular o Google e usar só o e-mail no começo.

### 3. Hospedagem (Vercel)
1. Em vercel.com, **Add New > Project** e importe o repositório `level-zero`.
2. Em **Environment Variables**, adicione:
   - `NEXT_PUBLIC_SUPABASE_URL` = a URL do projeto (Supabase > Project Settings > API)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = a chave `anon` `public` da mesma tela
3. Clique em **Deploy**. A cada push na branch `main`, o site é atualizado sozinho.

A chave `anon` é pública por design: quem protege os dados são as políticas de RLS. **Nunca** coloque a `service_role` key no site nem no repositório.

### 4. Virar admin
Entre no site uma vez com o seu e-mail. Depois, no SQL Editor do Supabase, rode:

```sql
update public.profiles set is_admin = true where email = 'seu-email@exemplo.com';
```

Recarregue o site: o link **Admin** aparece no menu.

## Rodar no seu computador

```bash
cp .env.example .env.local   # e preencha a anon key
npm install
npm run dev                  # http://localhost:3000
```

## Estrutura

```
app/                 páginas (landing, entrar, missoes, missoes/[id], portfolio, admin)
components/          provider de sessão e progresso, cabeçalho, logo, proteção de rotas
lib/missions.js      missões, validação de cada nível e gerador de histórias
lib/supabase.js      cliente do Supabase
supabase/schema.sql  tabelas, gatilho de perfil e políticas de segurança
```

Para criar uma missão nova, adicione um objeto em `MISSIONS` dentro de `lib/missions.js`.
