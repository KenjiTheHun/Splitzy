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

## Docker for DB only, run backend locally with Java

If you have **Java 17** installed and want to run the app locally:

1. From the project root, start only the database:
   ```bash
   docker compose up -d postgres
   ```
2. Run the backend:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
   API: http://localhost:8080. The app connects to the Postgres container using `application.properties` (localhost:5432, postgres/postgres).

To stop: from project root run `docker compose down` (or `docker compose stop`).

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
