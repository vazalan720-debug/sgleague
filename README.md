# The Best Backend SG

Backend para servidor privado de Stumble Guys (Stumble League 0.56+).

## Stack

- Node.js + Express
- MongoDB
- JWT (Photon custom auth)

## Estrutura

```
src/
  index.js               # Entry point — rotas e bootstrap
  config.js              # Configuração central (env, nome, porta)
  logger.js              # Logger colorido
  data/shared.js         # shared.json (config do jogo)
  utils/crypto.js        # CryptoUtils (encrypt/decrypt/JWT/hash)
  database.js            # Conexão MongoDB + Database
  models/user.js         # UserModel
  middleware/
    auth.js              # authenticate (header auth do jogo)
    errors.js            # error handler global
  services/photon.js     # Photon JWT auth + getAppId
  controllers/           # Um arquivo por domínio
  handlers/misc.js       # sendShared, sendADM, OnlineCheck
  routes/party.js        # /party/update
shared.json              # Dados do jogo (loja, missões, etc)
```

## Setup

```bash
npm install
cp .env.example .env   # preencher variáveis
npm start              # node src/index.js
```

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `PORT` | Porta do servidor (default 8080) |
| `mongoUri` | Connection string do MongoDB |
| `Salt` | Secret do JWT Photon + encrypt |
| `LoginSalt` | Hash de login |
| `SharedSalt` | Hash do shared data |
| `version` | Versão exibida no boot |

## Endpoints principais

- `POST /user/login` — login do jogador (retorna `photonJwt`)
- `POST /photon/auth` — validação Photon (Custom Server auth)
- `GET /photon/get` — retorna AppID criptografado
- `GET /user/config`, `GET /shared/:version/:type` — config do jogo
- `GET /health` — health check
