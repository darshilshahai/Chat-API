# Chat API

REST API for user authentication and chat rooms.

**Base URL:** `http://localhost:3000`

## Setup

### 1. Supabase (PostgreSQL)

1. Create a project at [supabase.com](https://supabase.com).
2. Open **Project Settings → Database → Connection string**.
3. Copy the **URI** string (use **Transaction pooler**, port `6543`).
4. Paste it into `.env`:

```env
DATABASE_URL=postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
DB_SSL=true
```

5. Run migrations to create tables in Supabase:

```bash
npm run migrate
```

6. View stored data in the Supabase dashboard under **Table Editor** or **SQL Editor**.

### 2. Redis (local)

```bash
docker compose up -d
```

### 3. Run the API

```bash
npm install
npm run dev
```

---

## Authentication

Protected routes require a JWT in the `Authorization` header:

```
Authorization: Bearer <token>
```

Obtain a token from `POST /auth/register` or `POST /auth/login`.

---

## Endpoints

### Health

#### `GET /health`

Check if the server is running.

**Auth:** None

**Response `200`**

```json
{
  "status": "ok"
}
```

---

### Auth

#### `POST /auth/register`

Create a new user account.

**Auth:** None

**Request body**

```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepass123"
}
```

| Field      | Type   | Rules                          |
| ---------- | ------ | ------------------------------ |
| `username` | string | 3–50 characters, trimmed       |
| `email`    | string | Valid email, trimmed, lowercased |
| `password` | string | 8–100 characters, trimmed      |

**Response `201`**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "johndoe"
}
```

---

#### `POST /auth/login`

Log in with an existing account.

**Auth:** None

**Request body**

```json
{
  "email": "john@example.com",
  "password": "securepass123"
}
```

| Field      | Type   | Rules                          |
| ---------- | ------ | ------------------------------ |
| `email`    | string | Valid email, trimmed, lowercased |
| `password` | string | Required, trimmed              |

**Response `200`**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "johndoe"
}
```

---

### Rooms

All room routes require authentication.

#### `POST /rooms`

Create a group chat room.

**Auth:** Required

**Request body**

```json
{
  "name": "General Chat"
}
```

| Field  | Type   | Rules                    |
| ------ | ------ | ------------------------ |
| `name` | string | 1–100 characters, trimmed |

**Response `201`**

```json
{
  "roomId": "550e8400-e29b-41d4-a716-446655440000"
}
```

---

#### `POST /rooms/direct`

Create or retrieve a direct message room with another user.

**Auth:** Required

**Request body**

```json
{
  "targetUserId": "660e8400-e29b-41d4-a716-446655440001"
}
```

| Field          | Type | Rules        |
| -------------- | ---- | ------------ |
| `targetUserId` | uuid | Target user's ID |

**Response `201`**

```json
{
  "roomId": "770e8400-e29b-41d4-a716-446655440002"
}
```

---

#### `GET /rooms`

List all rooms the authenticated user belongs to.

**Auth:** Required

**Response `200`**

```json
{
  "rooms": []
}
```

---

#### `GET /rooms/:roomId/members`

List members of a specific room.

**Auth:** Required

**URL params**

| Param    | Type | Description |
| -------- | ---- | ----------- |
| `roomId` | uuid | Room ID     |

**Response `200`**

```json
{
  "members": []
}
```