# Activity Portal (Dockerized: React + Express + Postgres)

A containerized internal portal with:
- **Dashboard** (date range KPIs + OEM/BM/Month-wise)
- **Activity Records** (filterable/paged)
- **Project Records**
- **Certificate Records** (with file uploads + downloads)
- **Operations**: Add Activity, Add Certificate
- **Account**: Settings, Change Password, Sign Out
- **Auth**: Email+password login → JWT (client guard)

## 🚀 Quickstart

> Requirements: Docker & Docker Compose

```bash
# from the repo root
docker compose up -d --build
