<div align="center">

# levelzero

**Projetos de portfólio que resolvem problemas reais, com a história pronta para a entrevista.**

[Acessar o app](https://level-zero-eight.vercel.app) · [Como funciona](#como-funciona) · [Rodar localmente](#rodar-localmente) · [Arquitetura](#arquitetura)

![Next.js](https://img.shields.io/badge/Next.js-16-16141A?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-16141A?logo=react&logoColor=61DAFB)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-16141A?logo=supabase&logoColor=3ECF8E)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-16141A?logo=vercel&logoColor=white)

</div>

---

## Por que o Level Zero existe

Quem está começando em tecnologia costuma ter projetos de tutorial no portfólio: uma Pokédex, uma lista de tarefas, um clone de streaming. Eles mostram que a pessoa sabe usar uma ferramenta, mas não respondem ao que o recrutador quer saber: **que problema você resolveu, para quem e o que mudou**.

O Level Zero transforma o projeto de portfólio numa **missão**. Cada missão traz um cliente com uma dor de negócio, dados e restrições. A pessoa avança por quatro níveis e termina com o projeto e a narrativa prontos para o README, o LinkedIn e a entrevista.

## Como funciona

| Nível | Etapa | O que a pessoa entrega |
|:---:|---|---|
| **0** | Entender o problema | O problema em uma frase, sem citar tecnologia, e quem sofre com ele |
| **1** | Construir a solução | O escopo mínimo, os critérios de aceite atendidos e a stack usada |
| **2** | Medir o impacto | Uma métrica de sucesso, com o antes e o depois |
| **3** | Contar a história | O texto gerado para README, LinkedIn e entrevista no formato STAR |

Cada nível tem validações e dicas de entrevistador. Por exemplo: se a frase do problema cita uma tecnologia, o app avisa que ela descreve a solução, não o problema. Cada nível concluído vale XP.

## Funcionalidades

- **Login** com Google ou link mágico por e-mail (Supabase Auth)
- **Catálogo de missões** com filtro por área: Dados, Front-end, Back-end e Produto
- **Área da missão** com briefing do cliente, trilha de níveis e salvamento automático
- **Gerador de histórias** em três formatos, com botão de copiar
- **Perguntas prováveis de entrevista** para cada missão
- **Portfólio** com as missões concluídas
- **Avaliação** com nota e comentário por missão
- **Painel de administração** com métricas de validação: cadastros, ativação, conclusão, funil por nível e comentários

## Arquitetura

```mermaid
flowchart LR
  U[Navegador] -->|Next.js na Vercel| A[App React]
  A -->|supabase-js + publishable key| S[(Supabase)]
  S --> AU[Auth: Google e e-mail]
  S --> DB[(Postgres com RLS)]
```

O app é um front-end Next.js (App Router) que conversa direto com o Supabase pelo `supabase-js`. Não há servidor próprio: a segurança fica no banco, com **Row Level Security**.

### Modelo de dados

| Tabela | Conteúdo | Quem acessa |
|---|---|---|
| `profiles` | Um perfil por usuário, criado por gatilho no cadastro, com a flag `is_admin` | A própria pessoa; admins leem todos |
| `progress` | Progresso por missão: níveis concluídos, respostas e nível atual | A própria pessoa; admins leem todos |
| `feedback` | Nota de 1 a 5 e comentário por missão | A própria pessoa; admins leem todos |

### Segurança

- Todas as tabelas têm **RLS** ativado: cada pessoa só lê e altera as próprias linhas.
- A flag `is_admin` não pode ser alterada pelo app: o papel `authenticated` só pode editar a coluna `name` de `profiles`.
- O acesso à Data API é liberado com `GRANT` explícito, só para o papel `authenticated`, conforme o modelo atual do Supabase.
- O front-end usa apenas a **publishable key**. A secret key nunca entra no código nem nas variáveis da Vercel.

## Rodar localmente

**Pré-requisitos:** Node.js 20 ou superior e um projeto no Supabase.

```bash
git clone https://github.com/igor080101/level-zero.git
cd level-zero
cp .env.example .env.local
npm install
npm run dev
```

O app abre em `http://localhost:3000`.

### Variáveis de ambiente

| Variável | Onde encontrar |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase > botão **Connect**, ou Project Settings > Data API > Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase > Project Settings > API Keys > **Publishable key** (`sb_publishable_...`) |

A variável mantém o nome `ANON_KEY` por compatibilidade, mas deve receber a publishable key, que substitui a antiga anon key com os mesmos privilégios.

## Configurar um ambiente novo

1. **Banco:** rode `supabase/schema.sql` no SQL Editor do Supabase. O script pode ser executado mais de uma vez sem duplicar nada.
2. **Login:** em Authentication > Sign In / Providers, ative Email e, se quiser, Google. Para o Google, crie um OAuth client do tipo *Web application* no Google Cloud com o redirect `https://<projeto>.supabase.co/auth/v1/callback`.
3. **URLs:** em Authentication > URL Configuration, defina a *Site URL* do deploy e adicione `<site>/missoes` às *Redirect URLs*.
4. **Deploy:** importe o repositório na Vercel e configure as duas variáveis de ambiente em **Production** e **Preview**. Variáveis `NEXT_PUBLIC_` entram no build: depois de alterá-las, faça um novo deploy.
5. **Admin:** entre no app uma vez e rode:
   ```sql
   update public.profiles set is_admin = true where email = 'seu-email@exemplo.com';
   ```

## Estrutura do projeto

```
app/
  page.js              landing
  entrar/              login com Google e link mágico
  missoes/             catálogo
  missoes/[id]/        área da missão com os quatro níveis
  portfolio/           missões concluídas
  admin/               métricas de validação
components/
  AppProvider.js       sessão, perfil, progresso e salvamento automático
  Guard.js             proteção de rotas e da área de admin
  Header.js, Logo.js   navegação e identidade visual
lib/
  missions.js          missões, validação dos níveis e gerador de histórias
  supabase.js          cliente do Supabase
supabase/
  schema.sql           tabelas, gatilho, políticas de RLS e grants
```

## Criar uma missão

As missões ficam em `lib/missions.js`. Cada uma é um objeto com:

| Campo | Descrição |
|---|---|
| `id`, `area`, `t`, `h` | Identificador, área, título e tempo estimado |
| `cli`, `ctx`, `dor`, `dados`, `rest` | O briefing: cliente, contexto, dor, dados disponíveis e restrições |
| `feats` | Funcionalidades candidatas ao MVP, das essenciais às que são escopo demais |
| `crit` | Critérios de aceite |
| `mets` | Métricas de impacto que a pessoa pode escolher |
| `qs` | Perguntas prováveis de entrevista |

As missões atuais usam clientes e dados fictícios, criados para o exercício.

## Próximos passos

- [ ] Ampliar o catálogo de missões nas quatro áreas
- [ ] Revisão do portfólio por mentores e simulação de entrevista
- [ ] Missões patrocinadas por empresas com problemas reais
- [ ] Versão em espanhol

---

<div align="center">
Feito por <a href="https://github.com/igor080101">Igor</a> · Level Zero
</div>
