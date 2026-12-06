# Paywatch Backend

Production-oriented API foundation for the Paywatch user portal.

## Stack
- Node.js + TypeScript + Express
- PostgreSQL + Prisma
- Redis + BullMQ
- JWT access tokens + rotating, database-backed refresh sessions

## Local development
1. Copy `.env.example` to `.env` and fill real secrets.
2. Start PostgreSQL and Redis (see `docker-compose.yml`).
3. Run `npm install`.
4. Run `npm run prisma:generate`.
5. Run `npm run prisma:migrate` for an existing development database, or `prisma migrate deploy` in production.
6. Run `npm run dev`.

## Important production notes
- Put a managed edge WAF/CDN (for example Cloudflare/AWS WAF) in front of the API. The included WAF middleware is an application-layer defense-in-depth check, not a replacement for a managed WAF.
- Use long random JWT secrets and never commit `.env`.
- Use managed PostgreSQL with automated backups, point-in-time recovery and read replicas as traffic grows.
- Run API instances statelessly behind a load balancer. Run BullMQ workers as separate processes/containers.
- Use a managed Redis deployment for high availability.
- Configure `RESEND_API_KEY` and `EMAIL_FROM` for real password-reset delivery.
- Payment card data must remain with the payment processor; Paywatch stores only tokenized references and last four digits.

## API areas
`/api/v1/auth`, `/dashboard`, `/subscriptions`, `/billing`, `/payment-methods`, `/transactions`, `/notifications`, `/activity`, `/insights`, `/users`.
