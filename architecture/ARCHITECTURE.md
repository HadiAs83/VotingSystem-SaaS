# Microservices Architecture — Electronic Voting System

## Overview

The system consists of 5 independent services plus a frontend, each with a single, well-defined responsibility. Services communicate exclusively over HTTP.

```mermaid
flowchart TB
    subgraph Client["User Browser"]
        FE["Frontend (React + Vite)\nNginx :80"]
    end

    subgraph Gateway["API Gateway :4000"]
        GW["Express + express-http-proxy\nRate limiting"]
    end

    subgraph Services["Microservices"]
        AUTH["auth-service :4001\nRegistration / Login / JWT"]
        CAND["candidate-service :4002\nCandidate management"]
        VOTE["voting-service :4003\nVote casting + duplicate-vote prevention"]
        RES["results-service :4004\nResult aggregation"]
    end

    subgraph Data["Storage (each service owns its own database)"]
        DB1[(auth.json)]
        DB2[(candidates.json)]
        DB3[(votes.json)]
    end

    FE --> GW
    GW -->|"/api/auth/*"| AUTH
    GW -->|"/api/candidates/*"| CAND
    GW -->|"/api/votes/*"| VOTE
    GW -->|"/api/results"| RES

    VOTE -->|"Candidate validation"| CAND
    VOTE -->|"Mark voter as voted"| AUTH
    RES -->|"Fetch tally"| VOTE
    RES -->|"Fetch names"| CAND

    AUTH --- DB1
    CAND --- DB2
    VOTE --- DB3
```

## Design Principles

### 1. Single Responsibility

Each service is scoped to exactly one functional domain:

| Service | Responsibility | Port |
|---|---|---|
| `api-gateway` | Single entry point, request routing, rate limiting | 4000 |
| `auth-service` | Registration, login, JWT issuance and validation | 4001 |
| `candidate-service` | Candidate listing, add/remove (admin-only) | 4002 |
| `voting-service` | Vote casting, duplicate-vote prevention, ballot secrecy | 4003 |
| `results-service` | Aggregating results from voting-service and candidate-service | 4004 |

### 2. Database per Service

Each service owns its own data file (`auth.json`, `candidates.json`, `votes.json`), and no service accesses another service's data directly — all interaction happens through the API layer. In a production version, these JSON files should be replaced with a real database (e.g., PostgreSQL for auth, and an event store/queue for voting).

### 3. Ballot Secrecy

`voting-service` maintains two fully separate data structures:

- `votedUserIds`: records only *who* has voted (to prevent duplicate voting)
- `ballots`: records only *who was voted for*, with no reference to the voter's identity

These two sets are never joined, which guarantees ballot secrecy.

### 4. Inter-Service Communication

Services communicate over plain HTTP:

- `voting-service` validates the candidate by calling `candidate-service`.
- After a vote is recorded, `voting-service` notifies `auth-service` on a best-effort, non-blocking basis that the user has voted.
- `results-service` concurrently fetches data from `candidate-service` (names) and `voting-service` (vote counts) and combines them.

Internal endpoints (e.g., `/internal/tally` or `/internal/mark-voted`) are protected with a shared secret header (`x-internal-key`) to prevent unintended direct calls from outside the system. In a true production environment, this should be replaced or reinforced with mTLS or a private network (VPC).

### 5. API Gateway

The frontend only ever talks to `api-gateway` and has no visibility into the internal services. The Gateway:

- Routes requests to the correct service based on path (`/api/auth`, `/api/candidates`, `/api/votes`, `/api/results`).
- Applies rate limiting (particularly on the voting endpoint, to mitigate brute-force attacks).
- Exposes an aggregated health check (`/health/full`) for monitoring overall system status.

### 6. Independent Scalability

Because each service is independent, on election day, for instance, only `voting-service` and `results-service` need to be scaled with additional replicas — there is no need to scale the entire system.

## Known Limitations (for transparency)

This project is an **educational/demo implementation** of a microservices architecture, not a production-ready, national-scale voting system. Before any real-world use, the following must be addressed:

- JSON storage must be replaced with a real transactional database.
- Internal communication must be secured with mTLS or a private network.
- The simple national-ID/password registration must be replaced with a genuine identity-verification mechanism (e.g., two-factor authentication or integration with a civil registry system).
- An independent security audit and penetration test must be conducted.
