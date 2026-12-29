# WATCHWEB API

A backend service for registering websites or API endpoints and monitoring their availability. WATCHWEB performs endpoint checks, records monitoring results, and provides API access to endpoint and monitoring data.

## Features

- User registration and JWT-based authentication.
- Register and manage monitored endpoints.
- Check endpoint availability and capture HTTP status, response time, and error details.
- Store application and monitoring data in PostgreSQL.
- Queue monitoring jobs with BullMQ and Redis.
- Send email through the configured Nodemailer transport.
- Retrieve monitoring summaries, including endpoint totals and average response time.

## Technology Stack

| Area | Technology |
| --- | --- |
| Runtime | Node.js |
| Web framework | Express 5 |
| Database | PostgreSQL (Neon) |
| Database client | `pg` |
| Queue | BullMQ |
| Queue storage | Redis (Upstash) |
| Authentication | JWT (`jsonwebtoken`) |
| Password hashing | `bcrypt` |
| Email | Nodemailer |
| API testing | Postman |

## Architecture

```text
Client / Postman
       |
       v
Express API
       |
       +------ Authentication and API routes
       |
       +------ Services and controllers
       |             |
       |             +------ Neon PostgreSQL
       |
       +------ BullMQ queues
                     |
                     v
                  Redis
                     |
                     v
              Monitoring worker
                     |
                     v
             Endpoint check results
```

The API handles incoming requests. Background monitoring is handled by a worker that consumes jobs from BullMQ. Redis is used by BullMQ to coordinate queued and scheduled work.

## Project Structure

```text
backend/
├── api/
│   └── index.js
├── src/
│   ├── config/
│   │   ├── db.js
│   │   └── redis.js
│   ├── controllers/
│   ├── middlewares/
│   ├── queues/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── workers/
│   ├── app.js
│   └── server.js
├── .env
├── .gitignore
├── package.json
├── package-lock.json
└── vercel.json
```

## Requirements

- Node.js 20 or later
- npm
- A PostgreSQL database
- A Redis instance compatible with BullMQ
- Email account credentials if email functionality is being used

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/Rifat-Alam-Chowdhury/watchweb-api.git
cd watchweb-api
```

If the backend is inside a subdirectory in your checkout, move into that directory before running the following commands.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the backend project root:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=replace_with_a_long_random_secret
REDIS_URL=your_redis_connection_url
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password
```

Use the connection strings provided by your database and Redis providers. Keep `.env` out of Git; never commit real credentials or tokens.

### 4. Start the development server

```bash
npm run dev
```

The API should be available at:

```text
http://localhost:5000
```

The project also defines a production start command:

```bash
npm start
```

## API Route Groups

The Express application mounts these route groups:

| Route prefix | Purpose |
| --- | --- |
| `/api/auth` | Authentication and user-related operations |
| `/api/endpoints` | Endpoint registration and management |
| `/api/monitoring` | Monitoring checks and monitoring data |

The exact request paths, HTTP methods, request bodies, and authentication requirements are defined in the corresponding files under `src/routes/`. Check those route definitions when integrating a client or adding requests to Postman.

### Health Check

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | Confirms that the API responds. |

Example response:

```json
{
  "success": true,
  "message": "WATCHWEB API is running"
}
```

## Test with Postman

A starter collection is included at:

```text
postman/WatchWeb.postman_collection.json
```

### Import the collection

1. Open Postman.
2. Select **Import**.
3. Select `postman/WatchWeb.postman_collection.json`.
4. Open the **WATCHWEB API - Starter** collection.
5. Set the `baseUrl` collection variable to either your local or deployed API URL.

Local value:

```text
http://localhost:5000
```

Production value:

```text
https://watchweb-api.vercel.app
```

Run **Health Check** first. The starter collection contains this confirmed request; add the authentication, endpoint, and monitoring requests using the exact definitions in the corresponding route files.

## Monitoring Workflow

1. A user registers and authenticates with the API.
2. The user registers an endpoint to be monitored.
3. Monitoring work is placed on the BullMQ queue.
4. A monitoring worker performs the check.
5. The result records availability, HTTP status where available, response time, error details, and check time.
6. Monitoring APIs expose the stored results and summary information.

## Deployment Notes

The API is configured for Vercel through `api/index.js` and `vercel.json`. PostgreSQL and Redis are external managed services configured through environment variables.

**Background worker deployment is separate from the Vercel API function.** The Vercel entry point imports the Express application; it does not start `src/server.js`, the monitoring worker, or the scheduler. For continuous background monitoring, run the worker/scheduler process on a persistent Node.js hosting service and configure it with the same required database and Redis environment variables. Do not assume that deploying the API function alone keeps BullMQ workers running continuously.

## Security

- Do not commit `.env` files, database URLs, Redis URLs, JWT secrets, or email credentials.
- Use strong, unique secrets in deployed environments.
- Use HTTPS for deployed API traffic.
- Keep production credentials in the hosting provider's environment-variable settings.

## Repository

[WATCHWEB API on GitHub](https://github.com/Rifat-Alam-Chowdhury/watchweb-api)
