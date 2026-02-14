# Bill Splitter Backend

Spring Boot API with PostgreSQL.

## Requirements

- **Java 17**
- **Docker** (for the database), or a local PostgreSQL 16+ instance

## Quick start (recommended: Docker for DB)

From the **project root** (one level above `backend/`):

1. **Start the database**
   ```bash
   docker compose up -d
   ```
   This starts PostgreSQL 16 on `localhost:5432` with database `bill_splitter`, user `postgres`, password `postgres`. The app is already configured to use these defaults.

2. **Run the backend**
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
   The API runs at http://localhost:8080. Tables are created automatically on first run.

To stop the database later: from the project root run `docker compose down`.

## Without Docker

If you use a local PostgreSQL instance instead:

1. Create the database: `createdb bill_splitter`
2. Either set environment variables so the app uses your user/password:
   ```bash
   export SPRING_DATASOURCE_USERNAME=your_user
   export SPRING_DATASOURCE_PASSWORD=your_password
   ./mvnw spring-boot:run
   ```
   Or add `src/main/resources/application-local.properties` (this file is gitignored) with:
   ```properties
   spring.datasource.username=your_user
   spring.datasource.password=your_password
   ```
   Then run `./mvnw spring-boot:run` as usual.
