# English4U Mobile

Aplicativo React Native com Expo Router. O app consome a API Express de produção/local; ele não se conecta diretamente ao Supabase. No iOS e Android, sessões ficam no Expo SecureStore; na versão web, ficam no armazenamento local do navegador, pois o SecureStore não oferece suporte web.

## Telas e rotas da API

| Tela | Rota Mobile | API |
| --- | --- | --- |
| Entrar | `/` | `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` |
| Cadastro | `/cadastro` | `POST /auth/register` |
| Biblioteca e filtros | `/estudar` | `GET /api/opcoes`, `GET /api/questoes` |
| Detalhe/resposta | `/questao/[id]` | `GET /api/questoes/id/:id`, `POST /api/questoes/verificar` |
| Minhas questões | `/minhas` | `GET /api/questoes/minhas`, `DELETE /api/questoes/id/:id` |
| Nova/editar questão | `/questao/form` | `POST /api/questoes`, `PUT /api/questoes/id/:id` |
| Sobre | `/sobre` | — |

## Configuração

1. Instale Node.js 22.13+.
2. `npm ci`
3. Se `.env` ainda não existir, rode `Copy-Item .env.example .env` no PowerShell; não sobrescreva a configuração local existente.
4. Defina `EXPO_PUBLIC_API_BASE_URL` como endereço da API. Expo Go no telefone precisa do IP LAN do computador; a URL publicada deve ser HTTPS.
5. `npx expo start --clear` e escaneie o QR code com a câmera/Expo Go.

## Validação

```powershell
npx expo lint
npx tsc --noEmit
```

## Segurança

O `EXPO_PUBLIC_API_BASE_URL` não é segredo. Não colocar `DATABASE_URL`, `JWT_SECRET` ou chaves Supabase neste aplicativo. O token JWT de sessão é guardado pelo SecureStore do sistema.

A documentação técnica consolidada é distribuída com a entrega acadêmica.
