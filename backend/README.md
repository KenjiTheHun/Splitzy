# Bill Splitter Backend

Spring Boot API with PostgreSQL and Redis.

## Environment Setup

The backend requires an Anthropic API key for receipt scanning with Claude. Create a `.env` file in the **project root** (not inside `backend/` or `frontend/`):

```bash
ANTHROPIC_API_KEY=sk-ant-...
```

Docker Compose automatically reads this file and passes the key to the backend container.

## Run everything with Docker

From the **project root**:

```bash
docker compose up -d
```

This starts PostgreSQL, Redis, and the backend (Java 17 runtime is inside the backend container).
- API: **http://localhost:8080**
- Redis is used as a job queue for async receipt scanning. The backend worker polls Redis for scan jobs, processes them with Claude, and broadcasts results over WebSocket.

Tables are created on first run. Rebuild after code changes: `docker compose up -d --build`

## Verify the database (Docker)

From the **project root** (with containers running):

- **Check Postgres is accepting connections**
  ```bash
  docker compose exec postgres pg_isready -U postgres
  ```
  You should see: `bill-splitter-db:5432 - accepting connections`.

- **List tables** (after the backend has started at least once)
  ```bash
  docker compose exec postgres psql -U postgres -d bill_splitter -c "\dt"
  ```
  You should see `receipts`, `group_members`, `receipt_items`, `claims`.

- **Interactive psql session**
  ```bash
  docker compose exec postgres psql -U postgres -d bill_splitter
  ```
  Then run `\dt` to list tables, `\d receipts` to describe a table, or any SQL. Type `\q` to quit.

## Without Docker

If you use local PostgreSQL and Redis instances:

1. Create the database: `createdb bill_splitter`
2. Start Redis: `redis-server`
3. Set your Anthropic API key and override credentials via env:
   ```bash
   export ANTHROPIC_API_KEY=sk-ant-...
   export SPRING_DATASOURCE_USERNAME=your_user
   export SPRING_DATASOURCE_PASSWORD=your_password
   ./mvnw spring-boot:run
   ```
   Or add `src/main/resources/application-local.properties` (gitignored) with your username/password.
