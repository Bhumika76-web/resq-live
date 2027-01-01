# resq. LIVE — Every second matters

A simulated disaster coordination platform built with React, TypeScript, Spring Boot, MySQL, Flyway, JWT, STOMP WebSockets and Leaflet.

**Portfolio demonstration only. For real emergencies in India call 112.**

## Features
Citizen reporting and incident history; administrator verification and priority scoring; distance and readiness based responder matching; transactional dispatch; responder operation lifecycle; private real-time invalidation events and reconnect snapshots; rotating refresh cookies; simulated resource allocation and release.

## Architecture
React → REST / STOMP → Spring Boot modular monolith → MySQL. REST snapshots remain authoritative. Resource stock is decremented atomically with a conditional SQL update; releases are locked and transactional. Recommendations are deterministic, not AI.

## Local setup
Java 17, Maven, Node 22 and MySQL 8. Create `resq_live` and a dedicated `resq_app` user with migration permissions. In backend run `$env:AUTH_COOKIE_SECURE="false"` then `powershell -ExecutionPolicy Bypass -File .\start-backend.ps1`. In frontend run `npm ci` and `npm run dev`. Open http://localhost:5173. Register citizens through the UI. Admin/responder roles and responder profiles require authorized local database provisioning; existing local demo accounts are not seeded into fresh databases.

## Docker (local demonstration)
Create an ignored `.env` with DB_PASSWORD, MYSQL_ROOT_PASSWORD and JWT_SECRET (base64 of at least 32 random bytes). Run `docker compose up --build` and open http://localhost:8081. Fresh Docker database does not contain existing local users. For public deployment configure HTTPS, secure cookies, allowed origin, secrets, backups and role provisioning. Compose is not a production deployment.

## Verification
Run `mvn test` in backend with database credentials configured; run `npm run lint` and `npm run build` in frontend. Verify allocation, insufficient stock, release, duplicate release and responder visibility manually. Resource recommendations have unit tests.

## Known limitations
Single-instance WebSocket broker, no external emergency dispatch, no real-time GPS tracking, manual resource release, fixed seeded inventory, no allocation idempotency key, no production load testing. Public geocoding and map services have usage policies. Deployment and new resource tests must be verified before claiming completion.

## Resume summary
Built a full-stack disaster response coordination platform with role-based access, transactional incident dispatch, rule-based responder matching, live WebSocket updates and resource inventory tracking.
