# Splitzy

Split bills with your friends, no drama attached.

## Prerequisites

- Docker & Docker Compose
- Node.js (for the frontend)

## Environment Setup

Create a `.env` file in **this directory** (the project root):

```bash
ANTHROPIC_API_KEY=sk-ant-...
```

This is required for the receipt scanning feature, which uses Claude to extract line items from receipt images. Docker Compose reads this file automatically.

## Getting Started

1. Start the backend services (PostgreSQL, Redis, Spring Boot):
   ```bash
   docker compose up -d
   ```

2. Start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. Open **http://localhost:3000**

## Project Structure

```
├── backend/          # Spring Boot API (Java 17)
├── frontend/         # Next.js app
├── docs/rfcs/        # Design RFCs
├── docker-compose.yml
└── .env              # Anthropic API key (create this, gitignored)
```

See `backend/README.md` for database and backend-specific setup details.
