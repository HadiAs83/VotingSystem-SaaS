# Electronic Voting System — Microservices Architecture

A complete example of an online voting system, including both frontend and backend components, built using a microservices architecture. For full architectural details, see [`architecture/ARCHITECTURE.md`](./architecture/ARCHITECTURE.md).

## Project Structure

```text
voting-system/
├── docker-compose.yml         # Run the entire system with one command
├── architecture/
│   └── ARCHITECTURE.md        # Full architecture documentation and diagram
├── services/
│   ├── api-gateway/           # Single entry point (port 4000)
│   ├── auth-service/          # Registration, login, and JWT authentication (port 4001)
│   ├── candidate-service/     # Candidate management (port 4002)
│   ├── voting-service/        # Vote submission (port 4003)
│   └── results-service/       # Election results (port 4004)
└── frontend/                  # React + Vite + Tailwind (port 5173)
```

## Running with Docker — Recommended

Prerequisites: [Docker](https://docs.docker.com/get-docker/) and Docker Compose.

```bash
cd voting-system
docker compose up --build
```

After the services start:

* Frontend: http://localhost:5173
* API Gateway: http://localhost:4000
* Full system health check: http://localhost:4000/health/full

Default administrator account for adding or removing candidates:

* National ID: `admin`
* Password: `admin123`

These values can be changed using the `ADMIN_NATIONAL_ID` and `ADMIN_PASSWORD` environment variables in `docker-compose.yml`.

## Running Without Docker — Local Development

Run each service in a separate terminal. Node.js 18 or later is required.

```bash
# Terminal 1
cd services/auth-service && npm install && npm run dev

# Terminal 2
cd services/candidate-service && npm install && npm run dev

# Terminal 3
cd services/voting-service && npm install && npm run dev

# Terminal 4
cd services/results-service && npm install && npm run dev

# Terminal 5
cd services/api-gateway && npm install && npm run dev

# Terminal 6
cd frontend && npm install && npm run dev
```

The frontend will then be available at http://localhost:5173.

## Important Environment Variables

| Variable                               | Description                                                            | Default Value               |
| -------------------------------------- | ---------------------------------------------------------------------- | --------------------------- |
| `JWT_SECRET`                           | Secret key used to sign JWT tokens — **must be changed in production** | `dev-secret-change-me`      |
| `INTERNAL_KEY`                         | Key used to protect internal service-to-service endpoints              | `internal-dev-key`          |
| `ADMIN_NATIONAL_ID` / `ADMIN_PASSWORD` | Initial administrator account credentials                              | `admin` / `admin123`        |
| `VITE_API_BASE_URL`                    | API Gateway address used by the frontend                               | `http://localhost:4000/api` |

## User Workflow

1. A citizen registers or logs in through `/login` using a national ID and password.
2. On `/vote`, the user views the list of candidates, selects one, and submits the vote.
3. The system prevents each user from voting more than once.
4. On `/results`, election results are displayed publicly and updated every five seconds without requiring authentication.

## Quick Testing with curl

```bash
# Register
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nationalId":"0011223344","fullName":"Sara Ahmadi","password":"pass123"}'

# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"nationalId":"0011223344","password":"pass123"}'

# Get candidate list
curl http://localhost:4000/api/candidates

# Submit a vote
# Replace TOKEN with the token returned by the login request
curl -X POST http://localhost:4000/api/votes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"candidateId":"CANDIDATE_ID"}'

# Get results
curl http://localhost:4000/api/results
```

## Testing Status

All major workflows have been tested end-to-end, including registration, login, candidate listing, vote submission, duplicate-vote prevention, and result calculation.

The frontend also builds successfully using `vite build`.

> [!WARNING]
> This project is intended for educational and demonstration purposes only. It is not a production-ready system for real or official elections. Before any real-world use, review the **Known Limitations** section in `ARCHITECTURE.md`.
