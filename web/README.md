# English4U Web e API

Site React/Vite para praticar inglês. O site e o aplicativo Mobile usam a mesma API Express, que acessa o PostgreSQL pela Data API do Supabase.

## Instalação

Você precisa de Node.js 22.13 ou superior, npm e um projeto Supabase. Para um banco novo, execute os arquivos SQL de `supabase/migrations/` em ordem pelo SQL Editor. Se o banco já existir, confira quais arquivos foram aplicados antes de continuar.

### API

Em um terminal PowerShell na raiz deste repositório:

```powershell
cd BACKEND
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Preencha `SUPABASE_URL`, `SUPABASE_SECRET_KEY` e `JWT_SECRET` (valor aleatório de pelo menos 32 caracteres). Ajuste `PORT` e `WEB_ORIGIN` se usar portas diferentes. A chave privada do Supabase fica somente no ambiente da API.

```powershell
npm run dev
```

Com a porta padrão, confira `http://localhost:3000/health`.

### Site

Abra outro terminal na raiz deste repositório:

```powershell
cd FRONTEND
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Defina `VITE_API_BASE_URL` em `FRONTEND/.env` para a URL da API, por exemplo `http://localhost:3000`. Rode `npm run dev` e abra o endereço exibido pelo Vite, normalmente `http://localhost:5173`. Se mudar a porta do Vite, confira `WEB_ORIGIN` na API.

## Verificação e publicação

Em `FRONTEND/`, execute `npm run lint` e `npm run build`. Na Vercel, use `FRONTEND` como raiz do site e `BACKEND` como raiz da API. Defina as variáveis em cada ambiente e use a URL HTTPS da API no site e no Mobile.

A documentação técnica consolidada é distribuída com a entrega acadêmica.
