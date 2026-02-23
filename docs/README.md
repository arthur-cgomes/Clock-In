# Clock In — Documentação de Requests

Esta pasta contém a collection de requests do Postman para a API ClockIn v2.0.

---

## Importando a Collection no Postman

1. Abra o **Postman**
2. Clique em **Import** (botão no canto superior esquerdo)
3. Selecione a aba **File**
4. Clique em **Upload Files** e selecione o arquivo `ClockIn.postman_collection.json`
5. Clique em **Import**

A collection será importada com todas as requests organizadas por módulo.

---

## Configurando as Variáveis de Ambiente

A collection utiliza variáveis para facilitar a troca de ambiente. Para configurá-las:

1. No Postman, clique em **Environments** (ícone de olho no canto superior direito)
2. Clique em **Add** para criar um novo ambiente (ex: `ClockIn Local`)
3. Adicione as seguintes variáveis:

| Variável        | Valor Inicial              | Descrição                          |
|-----------------|----------------------------|------------------------------------|
| `baseUrl`       | `http://localhost:3000`    | URL base da API                    |
| `token`         | *(vazio)*                  | Access token JWT (preenchido após login) |
| `refreshToken`  | *(vazio)*                  | Refresh token (preenchido após login) |
| `userId`        | *(vazio)*                  | ID do usuário logado               |

4. Salve o ambiente e selecione-o no seletor do canto superior direito

---

## Testando o Fluxo Completo

### Passo 1 — Login

Execute a request **Auth → Login** com as credenciais de um usuário cadastrado:

```json
{
  "email": "admin@empresa.com",
  "password": "SuaSenha@123"
}
```

A resposta retornará:
```json
{
  "accessToken": "eyJ...",
  "refreshToken": "uuid-opaco",
  "expiresIn": 900,
  "userId": "uuid-do-usuario"
}
```

Copie os valores e atualize as variáveis `token`, `refreshToken` e `userId` no seu ambiente.

### Passo 2 — Utilizar o Token

Todas as requests protegidas já incluem o header `Authorization: Bearer {{token}}`. Basta selecionar o ambiente configurado e as requests serão autenticadas automaticamente.

### Passo 3 — Renovar o Token (Refresh)

O access token expira em **15 minutos**. Quando expirar, use a request **Auth → Refresh Token**:

```json
{
  "refreshToken": "{{refreshToken}}",
  "userId": "{{userId}}"
}
```

A resposta retornará um novo par de tokens. Atualize as variáveis `token` e `refreshToken`.

### Passo 4 — Logout

Para encerrar a sessão, execute **Auth → Logout**. Todos os refresh tokens do usuário serão revogados.

---

## Módulos da Collection

### Auth
Autenticação e gerenciamento de sessão.
- `POST /auth` — Login com email e senha
- `POST /auth/refresh` — Renovar access token
- `POST /auth/logout` — Encerrar sessão

### Company
Gerenciamento de empresas. Requer perfil **Super Admin**.
- `POST /companies` — Criar empresa
- `PUT /companies/:id` — Atualizar empresa
- `GET /companies` — Listar todas as empresas
- `GET /companies/:id` — Buscar empresa por ID
- `DELETE /companies/:id` — Remover empresa (soft delete)

### Team
Gerenciamento de times. Criação/exclusão requer **Company Admin**.
- `POST /teams` — Criar time
- `GET /teams` — Listar todos os times
- `GET /teams/:id` — Buscar time por ID
- `DELETE /teams/:id` — Remover time (soft delete)

### User
Gerenciamento de usuários. Criação requer **Company Admin**.
- `POST /users` — Criar usuário
- `PUT /users/:id` — Atualizar dados do usuário
- `PUT /users/userType` — Alterar tipo/perfil do usuário
- `PUT /users/blockedUser` — Bloquear/desbloquear usuário
- `GET /users` — Listar todos os usuários
- `GET /users/:id` — Buscar usuário por ID
- `DELETE /users/:id` — Remover usuário (soft delete)

### Point Record
Registro e consulta de pontos. Sequência obrigatória: **entry → break → return → exit**.
- `POST /point-records` — Registrar ponto
- `PUT /point-records` — Ajustar registro (requer Team Admin)
- `GET /point-records` — Listar registros
- `GET /point-records/summary` — Resumo diário por período
- `GET /point-records/bank-of-hours` — Banco de horas por período
- `GET /point-records/:id` — Buscar registro por ID
- `DELETE /point-records/:id` — Remover registro (soft delete, requer Company Admin)

### Adjustment Request
Solicitações de ajuste de ponto. Aprovação requer **Team Admin**.
- `POST /adjustment-requests` — Solicitar ajuste
- `PUT /adjustment-requests/:id/approve` — Aprovar solicitação
- `PUT /adjustment-requests/:id/reject` — Rejeitar solicitação
- `GET /adjustment-requests` — Listar solicitações
- `GET /adjustment-requests/:id` — Buscar solicitação por ID

### Notification
Notificações do usuário logado.
- `GET /notifications` — Listar minhas notificações
- `PUT /notifications/:id/read` — Marcar notificação como lida
- `PUT /notifications/read-all` — Marcar todas como lidas

### Audit Log
Histórico de ações. Requer **Super Admin** ou **Company Admin**.
- `GET /audit-logs` — Listar logs de auditoria

---

## Perfis de Acesso (Hierarquia)

| Perfil           | Nível | Descrição                              |
|------------------|-------|----------------------------------------|
| `super_admin`    | 100   | Acesso total ao sistema                |
| `company_admin`  | 80    | Gerencia empresa, times e usuários     |
| `team_admin`     | 60    | Gerencia pontos e aprovações do time   |
| `collaborator`   | 40    | Registra e consulta seu próprio ponto  |
| `free_trial`     | 20    | Acesso limitado                        |

> **Nota:** Cada role tem acesso a tudo o que a role abaixo também tem acesso.

---

## Observações Importantes

- **Rate Limit:** O endpoint de login permite no máximo **5 requisições por minuto** por IP. Endpoints gerais: 100/min.
- **Soft Delete:** Nenhum dado é apagado permanentemente. Registros removidos ficam marcados com `active: false`.
- **Fuso Horário:** O registro de ponto considera o fuso horário da empresa (`timezone` configurado na empresa).
- **Sequência de Ponto:** A ordem deve ser `entry → break → return → exit`. Registros fora de sequência são rejeitados.
