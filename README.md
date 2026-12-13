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

Cada missão traz um cliente fictício com um problema real, um **kit de dados próprio** para baixar (cada pessoa recebe números diferentes) e quatro níveis:

| Nível | Etapa | O que a pessoa entrega | Como é validado |
|:---:|---|---|---|
| **0** | Entender o problema | Três respostas tiradas dos dados, o erro escondido numa análise feita por IA e o problema em uma frase | As respostas são conferidas com os dados daquela pessoa |
| **1** | Construir a solução | Repositório no GitHub (e site publicado no Front-end) ou dois documentos em Produto | O app consulta o GitHub: repositório público, com README e commits feitos durante a missão |
| **2** | Medir e se adaptar | Resposta a uma mudança de requisito do cliente e a métrica de antes e depois | Campos obrigatórios com conteúdo mínimo |
| **3** | Avaliar e publicar | Autoavaliação em uma rubrica, comparação com a resposta modelo e a página pública do projeto | A resposta modelo só libera depois da autoavaliação |

A missão acontece numa **conversa com o cliente**: cada pergunta, entrega e mudança de requisito chega como mensagem, e a pessoa responde ali mesmo (`lib/conversa.js` define o roteiro). No fim, a pessoa publica uma **página pública do projeto** (`/p/<slug>`) e compartilha no LinkedIn com o post já escrito.

São 19 missões em cinco áreas: Dados, Front-end, Back-end, Produto e Design. As missões de Design são para quem trabalha com audiovisual (thumbnail, identidade de podcast, legendas acessíveis e identidade de festival) e são entregues como link do Figma, do Canva, do Behance, do Drive ou em PDF.

## Funcionalidades

- **Login** com Google ou link mágico por e-mail (Supabase Auth)
- **19 missões** com filtro por área, briefing em forma de e-mail do cliente e kit de dados em CSV
- **Dados por pessoa**: a mesma história com números diferentes, então a resposta de um não serve para outro
- **Perguntas de verificação** com resposta conferida a partir dos dados
- **Revisão de análise feita por IA**: o cliente recebe uma análise convincente com um erro (base errada, período errado, definição errada) e a pessoa precisa achar e explicar
- **Verificação do repositório** pela API pública do GitHub
- **Reviravolta** no meio da missão, sorteada entre duas por missão
- **Rubrica de autoavaliação** e **resposta modelo** para comparar
- **Página pública do projeto** e compartilhamento no LinkedIn
- **README e resposta STAR** gerados a partir do que a pessoa fez
- **Meu Level**: área única com os projetos da pessoa (com destaque por ★) e o perfil público opcional em `/u/<endereço>`, com horas de prática, missões, acerto de primeira, repositórios verificados, competências com evidência, constância, evolução, projetos e respostas às mudanças de requisito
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
| `showcases` | Página pública de cada projeto publicado | Qualquer pessoa lê; só o dono cria e edita |

O perfil público é lido pela função `public_profile(handle)`, que só devolve perfis marcados como públicos e só campos seguros (nada de e-mail nem das respostas das perguntas). As horas de prática somam o menor valor da estimativa de cada missão concluída e verificada.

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
| `NEXT_PUBLIC_CONTACT_EMAIL` | Opcional. E-mail mostrado na faixa "Para empresas" da landing; sem ele, a faixa não aparece |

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
  admin/               métricas de validação
components/
  AppProvider.js       sessão, perfil, progresso e salvamento automático
  Guard.js             proteção de rotas e da área de admin
  Header.js, Logo.js   navegação e identidade visual
  p/[slug]/            página pública do projeto
  u/[handle]/          perfil público (Meu Level)
  perfil/              Meu Level: projetos, destaques e perfil
  portfolio/           redireciona para /perfil
lib/
  missions.js          missões, competências, versão de cada pessoa (variantOf) e gerador de histórias
  kits.js              geradores dos dados por pessoa e a análise que tira as respostas deles
  kits-legado.js       fatos dos kits fixos, para missões começadas antes dos dados por pessoa
  conversa.js          roteiro da conversa com o cliente
  ficha.js             cálculo dos números do perfil público
  verify.js            verificação do repositório no GitHub
  supabase.js          cliente do Supabase
public/kits/           kits fixos (missões começadas antes dos dados por pessoa)
scripts/testar_kits.mjs confere os geradores e grava lib/kits-legado.js
scripts/gerar_kits.py  gerador original dos kits fixos
supabase/
  schema.sql           tabelas, gatilho, políticas de RLS e grants
```

## Criar uma missão

As missões ficam em `lib/missions.js` e os dados são gerados por pessoa em `lib/kits.js`.

1. Em `lib/kits.js`, escreva `gen(R)`, que monta os arquivos com o sorteio `R`, e `analyze(files)`, que tira dos arquivos os fatos usados nas perguntas e na análise da IA.
2. Crie o objeto da missão em `lib/missions.js` (campos abaixo). As perguntas, a reação do cliente e a análise da IA são funções desses fatos.
3. Rode `node scripts/testar_kits.mjs`: ele gera 300 variações de cada missão e confere se as respostas existem, se estão entre as opções e se a frase errada da IA é mesmo errada.

| Campo | Descrição |
|---|---|
| `id`, `area`, `t`, `h`, `time` | Identificador, área, título, tempo total e tempo de cada nível |
| `cli`, `email`, `rest` | Cliente, e-mail do cliente com o pedido e a restrição principal |
| `kit` | Arquivos do kit e a descrição de cada um |
| `checks(x)` | Perguntas de verificação a partir dos fatos `x`: numéricas (`ans`, `tol`, `unit`) ou de escolha (`opts`, `ans`) |
| `react(x)` | O que o cliente diz quando a pessoa acerta as três perguntas |
| `ai(x)` | Análise feita por IA: duas frases certas (`ok`), uma errada (`bad`), a explicação do erro (`why`) e `valid` |
| `deliver`, `links` | `code` (repositório), `web` (repositório e site) ou `product` (dois links com estes rótulos) |
| `feats`, `crit`, `mets` | Funcionalidades candidatas ao MVP, critérios de aceite e métricas |
| `twist`, `twist2` | As duas mudanças de requisito possíveis no nível 2; cada pessoa recebe uma |
| `model`, `modelX(x)` | A resposta modelo; `modelX` troca os textos que citam números dos dados |
| `qs` | Perguntas prováveis de entrevista |

## Próximos passos

- [ ] Correção automática do código por testes, etapa por etapa
- [ ] Feedback por IA no problema e na história
- [ ] Revisão do portfólio por mentores e simulação de entrevista
- [ ] Missões patrocinadas por empresas com problemas reais
- [ ] Versão em espanhol

---

<div align="center">
Level Zero
</div>
