# EventHive API

Event and ticket booking backend. Organizers create events, attendees book tickets, and seat counts stay in sync with every booking and cancellation.

- **GitHub:** https://github.com/Zahid6999/EventHive-Assignment-2
- **Live URL:** https://eventhive-api-eta.vercel.app
- **Interview video:** https://drive.google.com/drive/folders/1EGwukbmn-0AMr3kQgg44uoYiUQ9-0qLR

## Tech stack

Node.js 22+, TypeScript (strict), Express 5, PostgreSQL with the `pg` driver (raw parameterized SQL, no ORM), bcrypt, jsonwebtoken.

## Folder structure

```
src/
├── app.ts
├── server.ts
├── config/        db.ts (pool + tables), env.ts
├── middleware/    auth.middleware.ts, error.middleware.ts, express.d.ts
├── utils/         AppError.ts
└── modules/
    ├── auth/      route, controller, service, interface
    ├── event/     route, controller, service, interface
    └── Bookings/  route, controller, service, interface
```

## Setup

```bash
git clone https://github.com/Zahid6999/EventHive-Assignment-2.git
cd EventHive-Assignment-2
npm install
cp .env.example .env   # then fill in your values
npm run dev
```

Tables (`users`, `events`, `bookings`) are created automatically when the server starts.

### Environment variables

| Name | Example | Description |
|---|---|---|
| `PORT` | `5000` | Server port |
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string (NeonDB) |
| `JWT_SECRET` | `your_jwt_secret` | Secret used to sign tokens |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |

## Authentication

Protected routes need the token in the `Authorization` header. Both forms work:

```
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

JWT payload: `{ "id": <user id>, "role": "attendee" | "organizer" }`

## API endpoints

Base URL: `/api/v1`

| # | Method | Endpoint | Access |
|---|---|---|---|
| 1 | POST | `/auth/signup` | Public |
| 2 | POST | `/auth/login` | Public |
| 3 | POST | `/events` | Organizer |
| 4 | GET | `/events?search=` | Public |
| 5 | GET | `/events/:id` | Public |
| 6 | PATCH | `/events/:id` | Organizer (owner) |
| 7 | DELETE | `/events/:id` | Organizer (owner) |
| 8 | POST | `/bookings` | Attendee or organizer |
| 9 | GET | `/bookings` | Logged-in user |
| 10 | PATCH | `/bookings/:id/cancel` | Booking owner |

### 1. Register: `POST /auth/signup`

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional (default `attendee`).
`201` returns the user without the password. Errors: `400` missing fields or bad role, `409` email already registered.

### 2. Login: `POST /auth/login`

```json
{ "email": "sarah@eventhive.com", "password": "securePassword123" }
```

`200` returns `{ token, user }`. Errors: `400` missing fields, `401` invalid email or password.

### 3. Create event: `POST /events`

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.0
}
```

`organizer_id` comes from the token, and `available_seats` starts equal to `total_seats`.
`201` returns the event. Errors: `400`, `401`, `403` not an organizer.

### 4. Get all events: `GET /events`

Optional `?search=` matches title or description (case-insensitive). Newest first.
`200` returns an array (`[]` if nothing matches).

### 5. Get single event: `GET /events/:id`

`200` returns the event with an `organizer` object (`id`, `name`, `email`). Errors: `400` invalid id, `404` not found.

### 6. Update event: `PATCH /events/:id`

```json
{ "title": "TypeScript Masterclass", "total_seats": 60 }
```

Only the fields sent are changed. If `total_seats` changes, `available_seats = new total_seats - confirmed tickets sold`.
`200` returns the updated event. Errors: `400` empty body or `total_seats` below tickets sold, `401`, `403` not the owner, `404`.

### 7. Delete event: `DELETE /events/:id`

`200` with `"data": null`. Cancelled bookings are removed with the event (cascade).
Errors: `400` event has confirmed bookings, `401`, `403` not the owner, `404`.

### 8. Book tickets: `POST /bookings`

```json
{ "event_id": 1, "tickets_booked": 2 }
```

`total_price = price * tickets_booked`, and `available_seats` goes down.
`201` returns the booking. Errors: `400` validation, not enough seats or event already passed; `401`; `403` organizer booking their own event; `404` event not found.

### 9. My bookings: `GET /bookings`

`200` returns the user's bookings, newest first, each with a nested `event` (`id`, `title`, `date`, `location`).

### 10. Cancel booking: `PATCH /bookings/:id/cancel`

Sets status to `cancelled` and gives the seats back to the event.
`200` returns the booking. Errors: `400` invalid id or event already passed, `401`, `403` not your booking, `404`, `409` already cancelled.

## Response format

Success:

```json
{ "success": true, "message": "Operation description", "data": {} }
```

Error:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```
