# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run start:dev          # Start with hot-reload (watch mode)
npm run build              # Compile TypeScript to dist/
npm run start:prod         # Run compiled output

# Testing
npm test                   # Run all service tests with coverage
npm test -- --testPathPattern=user.service   # Run a single spec file

# Linting
npm run lint               # ESLint with auto-fix

# Database migrations
npm run migration:generate -- src/migrations/MigrationName   # Generate from entity changes
npm run migration:run      # Apply pending migrations
npm run migration:revert   # Roll back last migration

# Docker (PostgreSQL only)
docker-compose up -d       # Start the database container
```

## Architecture

**NestJS + Fastify + TypeORM + PostgreSQL** REST API for employee clock-in/out management.

### Module structure

```
src/modules/
  auth/               JWT authentication + refresh token rotation
  user/               User CRUD + role/block management
  company/            Company/tenant management
  team/               Team management (belongs to company)
  point-record/       Clock-in records + daily summary + bank of hours
  adjustment-request/ Workflow to request correction of a point record
  notification/       In-app notifications (event-driven via @OnEvent)
  audit-log/          Immutable log of create/update/delete operations
src/common/
  entity/base.entity.ts   BaseCollection (id, createdAt, updatedAt, deleteAt, active)
  guards/roles.guard.ts   Hierarchical RBAC guard
  mock/test.util.ts       repositoryMockFactory for unit tests
src/config/typeorm.config.ts  AppDataSource (used by CLI and app.module)
src/migrations/             TypeORM migration files
```

### Key patterns

**Soft delete**: Never hard-delete. Set `active = false` and `deleteAt = new Date().toISOString()`, then save.

**Base entity**: All entities extend `BaseCollection` (`src/common/entity/base.entity.ts`), which provides `id` (UUID), timestamps, `deleteAt`, and `active`. All queries filter by `active: true`.

**RBAC hierarchy**: `RolesGuard` compares numeric levels — SUPER_ADMIN(100) > COMPANY_ADMIN(80) > TEAM_ADMIN(60) > COLLABORATOR(40) > FREE_TRIAL(20). A user passes if their level ≥ the minimum required level. Apply with `@UseGuards(AuthGuard(), RolesGuard)` + `@Roles(UserTypeEnum.X)` on controller methods.

**Event-driven notifications**: `AdjustmentRequestService` emits `adjustment.approved` / `adjustment.rejected` via `EventEmitter2`. `NotificationService` listens with `@OnEvent(...)`.

**Timezone-aware clock-in**: `PointRecordService.getTimezone()` reads the user's company timezone (falls back to `America/Sao_Paulo`). All day-boundary calculations use `luxon`.

**Validation**: Global `ValidationPipe` with `whitelist: true`, `transform: true`, `forbidNonWhitelisted: true`. DTOs use `class-validator` decorators.

**Pagination**: Services return `{ skip: number | null, total: number, <entities>: T[] }`. The `skip` field is `null` when no more pages remain, otherwise `currentSkip + take`.

### Authentication flow

1. `POST /auth` → validates credentials, returns `{ accessToken, refreshToken, expiresIn, userId }`
2. Access token expires in `EXPIRE_IN` seconds (default 900). Refresh token stored hashed in DB.
3. `POST /auth/refresh` → loops through stored tokens, bcrypt-compares, rotates (revokes old, issues new).
4. `POST /auth/logout` → revokes all active refresh tokens for the user.

### Testing conventions

- Only `*.service.spec.ts` files are picked up by Jest (`testRegex: ".*.service.spec.ts$"`).
- Coverage is collected only from `**/*.service.ts`.
- All specs live in `src/modules/<module>/__tests__/`.
- Use `repositoryMockFactory<Entity>()` from `src/common/mock/test.util.ts` to mock TypeORM repositories. Expose additional repository mocks (e.g. `workloadConfigRepoMock`) at the `describe` scope so all tests can access them.
- The real `UserService` class (not a mock value) is often used so that `jest.spyOn` can intercept individual methods.

### Environment variables

| Variable | Default | Notes |
|---|---|---|
| `TYPEORM_HOST` | `localhost` | |
| `TYPEORM_PORT` | `5432` | |
| `TYPEORM_USERNAME` | `postgres` | |
| `TYPEORM_PASSWORD` | `postgres` | |
| `TYPEORM_DATABASE` | `app_clock_in` | |
| `AUTH_SECRET` | — | Required, min 64 chars |
| `REFRESH_TOKEN_SECRET` | — | Required |
| `EXPIRE_IN` | `900` | Access token lifetime (seconds) |
| `REFRESH_TOKEN_EXPIRE_DAYS` | `7` | |
| `PORT` | `3000` | |
