# Mestric Monorepo

Fullstack dashboard with:

- `apps/web`: React + Vite + RTL Arabic UI
- `apps/api`: NestJS + Prisma + PostgreSQL + JWT + RBAC
- `apps/site`: واجهة المستخدم النهائية (الموقع الخارجي) مرتبطة مباشرة بالـ API

## Quick start

```bash
npm install
```

Copy env files:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Run migrations + seed (after PostgreSQL is available):

```bash
npm run db:migrate
npm run db:seed
```

Run dashboard + api:

```bash
npm run dev
```

Run dashboard + api + user website:

```bash
npm run dev:all
```

Default local URLs:

- Dashboard: `http://localhost:5173`
- API: `http://localhost:3000`
- User Website: `http://localhost:5174`

## Default seed accounts

- Admin:
  - email: `admin@mestric.local`
  - password: `Admin@123`
- Restaurant Manager:
  - email: `manager@mestric.local`
  - password: `Manager@123`

## Useful commands

```bash
npm run build
npm run test
npm run db:studio
```

## API docs

- Swagger: `http://localhost:3000/api/docs`
