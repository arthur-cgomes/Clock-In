# App Clock In API

API REST para gerenciamento de ponto eletronico -- registro de entrada, intervalos e saida de colaboradores.

Desenvolvida com **NestJS**, **Fastify**, **TypeORM** e **PostgreSQL**.

---

## Funcionalidades

- **Autenticacao JWT** com access token (15 min) + refresh token (7 dias) com rotacao automatica
- **Controle de acesso por perfil (RBAC)** com hierarquia de 5 niveis
- **Rate limiting** global (100 req/min) e restrito no login (5 req/min)
- **Registro de ponto** com validacao de sequencia obrigatoria: `entry -> break -> return -> exit`
- **Soft delete** em todos os modulos -- nenhum dado e apagado fisicamente
- **Suporte a fuso horario** por empresa (usando `luxon`)
- **Calculo de horas trabalhadas** e banco de horas por periodo
- **Solicitacao de ajuste de ponto** com fluxo de aprovacao/rejeicao
- **Notificacoes** automaticas via eventos internos
- **Audit Log** de acoes sensiveis (mudanca de cargo, bloqueio, ajustes)
- **Documentacao Swagger** em `/api`

---

## Pre-requisitos

- [Node.js v22 LTS](https://nodejs.org/) (ou use `.nvmrc` com `nvm use`)
- npm >= 10
- [PostgreSQL >= 14](https://www.postgresql.org/) -- ou use o Docker Compose incluso

---

## Instalacao

```bash
# 1. Clone o repositorio
git clone <url-do-repositorio>
cd app-clock-in

# 2. Use a versao correta do Node (opcional, requer nvm)
nvm use

# 3. Configure as variaveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas configuracoes

# 4. Instale as dependencias
npm install
```

---

## Docker

O projeto inclui um `docker-compose.yml` para subir o banco PostgreSQL localmente:

```bash
# Subir o banco de dados
docker-compose up -d db

# Parar os containers
docker-compose down

# Parar e remover volumes (limpa o banco)
docker-compose down -v
```

O banco sera criado automaticamente com as configuracoes do `.env` (padrao: `app_clock_in` na porta `5432`).

---

## Variaveis de Ambiente

Crie um arquivo `.env` na raiz do projeto baseando-se no `.env.example`:

| Variavel                    | Descricao                                        | Exemplo                   |
|-----------------------------|--------------------------------------------------|---------------------------|
| `PORT`                      | Porta da aplicacao                               | `3000`                    |
| `HOST`                      | Host da aplicacao                                | `0.0.0.0`                 |
| `TYPEORM_HOST`              | Host do PostgreSQL                               | `localhost`               |
| `TYPEORM_PORT`              | Porta do PostgreSQL                              | `5432`                    |
| `TYPEORM_USERNAME`          | Usuario do banco                                 | `postgres`                |
| `TYPEORM_PASSWORD`          | Senha do banco                                   | `postgres`                |
| `TYPEORM_DATABASE`          | Nome do banco de dados                           | `app_clock_in`            |
| `AUTH_SECRET`               | Secret do JWT (minimo 64 caracteres)             | `string-aleatoria-longa`  |
| `REFRESH_TOKEN_SECRET`      | Secret do refresh token                          | `outra-string-aleatoria`  |
| `EXPIRE_IN`                 | Expiracao do access token em segundos            | `900`                     |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Expiracao do refresh token em dias               | `7`                       |

---

## Rodando a Aplicacao

```bash
# Desenvolvimento (hot reload)
npm run start:dev

# Producao
npm run start:prod

# Modo watch
npm run start
```

A API estara disponivel em `http://localhost:3000`.
Documentacao Swagger: `http://localhost:3000/api`

---

## Migracoes do Banco de Dados

```bash
# Aplicar todas as migracoes pendentes
npm run migration:run

# Reverter a ultima migracao
npm run migration:revert

# Gerar nova migracao apos alteracao em entidade
npm run migration:generate
```

> **Nota:** As migracoes sao executadas automaticamente no boot da aplicacao (`migrationsRun: true` no `app.module.ts`). Use o CLI apenas para desenvolvimento ou deploys manuais.

---

## Testes

```bash
# Executar testes unitarios (apenas *.service.spec.ts)
npm test

# Executar com cobertura de codigo
npm run test:cov

# Executar em modo watch
npm run test:watch
```

> Os testes cobrem apenas arquivos `*.service.spec.ts`. Cada modulo com service possui uma pasta `__tests__/` com seu respectivo spec.

---

## Modulos e Endpoints

### Auth -- `/auth`
| Metodo | Rota            | Descricao            | Perfil Minimo |
|--------|-----------------|----------------------|---------------|
| POST   | `/auth`         | Login                | Publico       |
| POST   | `/auth/refresh` | Renovar access token | Publico       |
| POST   | `/auth/logout`  | Encerrar sessao      | Autenticado   |

### Company -- `/companies`
| Metodo | Rota              | Descricao         | Perfil Minimo |
|--------|-------------------|-------------------|---------------|
| POST   | `/companies`      | Criar empresa     | Super Admin   |
| PUT    | `/companies/:id`  | Atualizar empresa | Company Admin |
| GET    | `/companies`      | Listar empresas   | Super Admin   |
| GET    | `/companies/:id`  | Buscar por ID     | Company Admin |
| DELETE | `/companies/:id`  | Remover empresa   | Super Admin   |

### Team -- `/teams`
| Metodo | Rota         | Descricao     | Perfil Minimo |
|--------|--------------|---------------|---------------|
| POST   | `/teams`     | Criar time    | Company Admin |
| GET    | `/teams`     | Listar times  | Team Admin    |
| GET    | `/teams/:id` | Buscar por ID | Team Admin    |
| DELETE | `/teams/:id` | Remover time  | Company Admin |

### User -- `/users`
| Metodo | Rota                  | Descricao            | Perfil Minimo |
|--------|-----------------------|----------------------|---------------|
| POST   | `/users`              | Criar usuario        | Company Admin |
| PUT    | `/users/:id`          | Atualizar usuario    | Autenticado   |
| PUT    | `/users/userType`     | Alterar perfil       | Company Admin |
| PUT    | `/users/blockedUser`  | Bloquear/desbloquear | Team Admin    |
| GET    | `/users`              | Listar usuarios      | Autenticado   |
| GET    | `/users/:id`          | Buscar por ID        | Autenticado   |
| DELETE | `/users/:id`          | Remover usuario      | Company Admin |

### Point Record -- `/point-records`
| Metodo | Rota                           | Descricao                 | Perfil Minimo |
|--------|--------------------------------|---------------------------|---------------|
| POST   | `/point-records`               | Registrar ponto           | Autenticado   |
| PUT    | `/point-records`               | Ajustar registro          | Team Admin    |
| GET    | `/point-records/summary`       | Resumo diario por periodo | Autenticado   |
| GET    | `/point-records/bank-of-hours` | Banco de horas por periodo| Autenticado   |
| GET    | `/point-records`               | Listar registros          | Autenticado   |
| GET    | `/point-records/:id`           | Buscar por ID             | Autenticado   |
| DELETE | `/point-records/:id`           | Remover registro          | Company Admin |

### Adjustment Request -- `/adjustment-requests`
| Metodo | Rota                               | Descricao           | Perfil Minimo |
|--------|------------------------------------|---------------------|---------------|
| POST   | `/adjustment-requests`             | Solicitar ajuste    | Autenticado   |
| PUT    | `/adjustment-requests/:id/approve` | Aprovar solicitacao | Team Admin    |
| PUT    | `/adjustment-requests/:id/reject`  | Rejeitar solicitacao| Team Admin    |
| GET    | `/adjustment-requests`             | Listar solicitacoes | Team Admin    |
| GET    | `/adjustment-requests/:id`         | Buscar por ID       | Team Admin    |

### Notification -- `/notifications`
| Metodo | Rota                       | Descricao                  | Perfil Minimo |
|--------|----------------------------|----------------------------|---------------|
| GET    | `/notifications`           | Listar minhas notificacoes | Autenticado   |
| PUT    | `/notifications/:id/read`  | Marcar como lida           | Autenticado   |
| PUT    | `/notifications/read-all`  | Marcar todas como lidas    | Autenticado   |

### Audit Log -- `/audit-logs`
| Metodo | Rota          | Descricao         | Perfil Minimo |
|--------|---------------|-------------------|---------------|
| GET    | `/audit-logs` | Listar audit logs | Super Admin   |

---

## Perfis de Acesso

| Perfil          | Nivel | Descricao                             |
|-----------------|-------|---------------------------------------|
| `super_admin`   | 100   | Acesso total ao sistema               |
| `company_admin` | 80    | Gerencia empresa, times e usuarios    |
| `team_admin`    | 60    | Gerencia pontos e aprovacoes do time  |
| `collaborator`  | 40    | Registra e consulta seu proprio ponto |
| `free_trial`    | 20    | Acesso limitado ao sistema            |

> Cada perfil tem acesso a todas as funcionalidades de niveis inferiores.

---

## Arquitetura

```
src/
+-- common/
|   +-- decorators/          # @CurrentUser, @Roles
|   +-- entity/              # BaseCollection (classe base para entidades)
|   +-- guards/              # RolesGuard
|   +-- mock/                # Utilitarios de teste
+-- config/
|   +-- typeorm.config.ts    # Configuracao do DataSource TypeORM
+-- modules/
|   +-- auth/                # JWT, refresh token, estrategias Passport
|   +-- company/             # Empresas
|   +-- team/                # Times e membros
|   +-- user/                # Usuarios e perfis
|   +-- point-record/        # Registros de ponto, WorkloadConfig
|   +-- adjustment-request/  # Solicitacoes de ajuste
|   +-- notification/        # Notificacoes automaticas
|   +-- audit-log/           # Logs de auditoria
+-- migrations/              # Migracoes TypeORM
+-- app.module.ts
+-- main.ts
```

### Padroes Utilizados
- **Soft Delete**: nenhum registro e apagado fisicamente -- `deleteAt` + `active: false`
- **RBAC Hierarquico**: guard com escala numerica (nao enum simples)
- **Refresh Token Rotation**: token revogado a cada uso, novo par emitido
- **Event-Driven**: `AdjustmentRequest` dispara eventos -> `NotificationService` escuta
- **Timezone-Aware**: validacoes de ponto usam o fuso da empresa via `luxon`
- **DTO Pattern**: arquivos planos com sufixo `.request.dto.ts` / `.response.dto.ts`

---

## Collection Postman

A pasta `docs/` contem:
- `ClockIn.postman_collection.json` -- Collection v2.1 com todos os endpoints
- `README.md` -- Instrucoes de uso e importacao

Importe o arquivo no Postman e configure as variaveis `baseUrl`, `token`, `refreshToken` e `userId`.

---

## Stack Tecnologica

| Tecnologia            | Versao  | Uso                              |
|-----------------------|---------|----------------------------------|
| Node.js               | v22 LTS | Runtime                          |
| NestJS                | ^10     | Framework                        |
| Fastify               | ^4      | Servidor HTTP                    |
| TypeORM               | ^0.3    | ORM                              |
| PostgreSQL            | >= 14   | Banco de dados                   |
| JWT / Passport        | --      | Autenticacao                     |
| bcrypt                | --      | Hash de senhas e tokens          |
| luxon                 | --      | Manipulacao de datas e fusos     |
| @nestjs/throttler     | --      | Rate limiting                    |
| @nestjs/config        | --      | Variaveis de ambiente            |
| @nestjs/event-emitter | --      | Comunicacao entre modulos        |
| Swagger / OpenAPI     | --      | Documentacao interativa          |
| Docker / Compose      | --      | Ambiente de desenvolvimento      |
