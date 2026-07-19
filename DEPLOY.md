# Guia de Deploy — Tools Help rAthena (Vercel + Banco na nuvem)

Passo a passo para publicar o site na Vercel, com banco de dados MySQL gerenciado
e domínio próprio.

---

## 1. Subir o código para o GitHub (via GitHub Desktop)

O código já está com git inicializado e 3 commits prontos.

1. Abra o **GitHub Desktop**.
2. `File > Add local repository` e selecione a pasta `Desktop\tools-main`.
3. Clique em **Publish repository** (canto superior direito).
   - Nome: `tools-help-rathena` (ou o que preferir).
   - **Marque "Keep this code private"** (o histórico do banco tem dados de usuários).
   - Publish.

Pronto, o código está no GitHub. A cada `Push` futuro, a Vercel republica sozinha.

---

## 2. Criar o banco de dados na nuvem (TiDB Cloud Serverless — grátis)

Recomendado por ser MySQL-compatível, ter plano grátis generoso (25 GB) e SSL que
funciona direto com a Vercel sem configuração extra.

1. Acesse **https://tidbcloud.com** e crie uma conta (pode entrar com o próprio GitHub).
2. Crie um cluster **Serverless** (grátis) — escolha a região mais próxima
   (ex: `AWS / São Paulo` ou `us-east-1`).
3. Depois de criado, clique em **Connect**:
   - Em "Connect With" escolha **General** / parâmetros.
   - Anote: **Host**, **Port** (geralmente 4000), **User**, **Password**, **Database**.
   - Marque para criar/definir a senha (guarde-a).

### Importar seus dados
Ainda na tela Connect, use o **SQL Editor** (ou o Chat2Query) do TiDB, ou conecte
por um cliente (DBeaver/HeidiSQL) e importe o arquivo `u415631594_toolshelpdb.sql`
que está na raiz do projeto. Isso recria as tabelas com os 655 usuários e os arquivos.

> As senhas dos usuários antigos estão em texto puro no dump. Não tem problema:
> o login novo detecta isso, valida uma vez e converte para hash bcrypt
> automaticamente no primeiro acesso de cada um.

### Depois de importar, rode as otimizações
No SQL Editor do TiDB, rode o conteúdo de `database/migrations.sql` (índices).

---

## 3. Importar o projeto na Vercel

1. Acesse **https://vercel.com** e entre com o **GitHub**.
2. **Add New > Project** e selecione o repositório `tools-help-rathena`.
3. A Vercel detecta Next.js sozinha. **Não mude** Build/Output.
4. Antes de clicar em Deploy, abra **Environment Variables** e adicione (valores do passo 2):

| Nome | Valor |
|------|-------|
| `DB_HOST` | host do TiDB |
| `DB_PORT` | `4000` |
| `DB_USER` | usuário do TiDB |
| `DB_PASSWORD` | senha do TiDB |
| `DB_NAME` | nome do banco |
| `DB_SSL` | `true` |
| `AUTH_SECRET` | gere com `openssl rand -base64 32` |
| `AUTH_URL` | `https://SEUDOMINIO.com` |
| `AUTH_TRUST_HOST` | `true` |

Opcionais (só se usar login social): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
`DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`.

5. Clique em **Deploy** e aguarde. O site sobe num endereço `*.vercel.app`.

---

## 4. Conectar o seu domínio

1. No projeto da Vercel: **Settings > Domains > Add** e digite seu domínio
   (ex: `seudominio.com` e `www.seudominio.com`).
2. A Vercel mostra os registros DNS a configurar. No painel do seu domínio:
   - Domínio raiz (`seudominio.com`): registro **A** para `76.76.21.21`.
   - `www`: registro **CNAME** para `cname.vercel-dns.com`.
   - (A Vercel mostra os valores exatos — sempre use os que ela indicar.)
3. Aguarde a propagação (minutos a algumas horas). A Vercel emite o HTTPS sozinha.
4. Depois que o domínio estiver ativo, confirme que `AUTH_URL` = seu domínio e
   **redeploy** (Deployments > ... > Redeploy) para os logins funcionarem certo.

---

## 5. Se usar login com Google/Discord

Nos consoles de cada um, adicione a URL de callback autorizada:
- Google: `https://SEUDOMINIO.com/api/auth/callback/google`
- Discord: `https://SEUDOMINIO.com/api/auth/callback/discord`

---

## Checklist rápido
- [ ] Repositório publicado (privado) no GitHub
- [ ] Banco TiDB criado + dump importado + `migrations.sql` rodado
- [ ] Variáveis de ambiente configuradas na Vercel
- [ ] Deploy verde
- [ ] Domínio apontado e HTTPS ativo
- [ ] `AUTH_URL` com o domínio final + redeploy
