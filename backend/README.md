# Bill Splitter Backend

Spring Boot API with PostgreSQL.

## Run everything with Docker

From the **project root**:

```bash
docker compose up -d
```

This starts PostgreSQL and the backend (Java 17 runtime is inside the backend container).  
API: **http://localhost:8080**. Tables are created on first run.

Rebuild after code changes: `docker compose up -d --build`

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

If you use a local PostgreSQL instance:

1. Create the database: `createdb bill_splitter`
2. Override credentials via env or a local config file:
   ```bash
   export SPRING_DATASOURCE_USERNAME=your_user
   export SPRING_DATASOURCE_PASSWORD=your_password
   ./mvnw spring-boot:run
   ```
   Or add `src/main/resources/application-local.properties` (gitignored) with your username/password.

## API

- (Add your endpoints here as you build them.)
