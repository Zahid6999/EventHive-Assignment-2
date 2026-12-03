# EventHive API

This is my assignment 2 backend. Organizers can create events and attendees can book tickets for them. When someone books or cancels, the available seats of the event are updated.

Live URL: https://eventhive-api-eta.vercel.app

GitHub: https://github.com/Zahid6999/EventHive-Assignment-2

Interview video: https://drive.google.com/drive/folders/1EGwukbmn-0AMr3kQgg44uoYiUQ9-0qLR

## Features

- Signup and login with JWT
- Two roles: attendee and organizer
- Organizer can create, update and delete their own events
- Anyone can see all events and search by title or description
- Logged in users can book tickets, see their bookings and cancel a booking
- Seats go down after booking and come back after cancel

## Tech used

- Node.js, Express, TypeScript
- PostgreSQL (Neon) with the pg package
- bcrypt for password hashing
- jsonwebtoken for auth
- Vercel for deploy

## How to run locally

```bash
git clone https://github.com/Zahid6999/EventHive-Assignment-2.git
cd EventHive-Assignment-2
npm install
```

Make a `.env` file in the root (see `.env.example`):

```
PORT=5000
DATABASE_URL=your_neon_database_url
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

Then run:

```bash
npm run dev
```

The tables (users, events, bookings) are created automatically when the server starts.

## Auth

Send the token in the Authorization header. Both of these work:

```
Authorization: Bearer <token>
Authorization: <token>
```

## API endpoints

Base URL: `/api/v1`

| Method | Endpoint | Access | Work |
|---|---|---|---|
| POST | /auth/signup | Public | Create a new user |
| POST | /auth/login | Public | Login and get token |
| POST | /events | Organizer | Create event |
| GET | /events | Public | Get all events, `?search=` for search |
| GET | /events/:id | Public | Get single event with organizer info |
| PATCH | /events/:id | Organizer (owner) | Update event |
| DELETE | /events/:id | Organizer (owner) | Delete event |
| POST | /bookings | Attendee or organizer | Book tickets |
| GET | /bookings | Logged in user | Get my bookings |
| PATCH | /bookings/:id/cancel | Booking owner | Cancel booking |

### Request body examples

Signup (`role` is optional, default is attendee):

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

Login:

```json
{ "email": "sarah@eventhive.com", "password": "securePassword123" }
```

Create event:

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

Book tickets:

```json
{ "event_id": 1, "tickets_booked": 2 }
```

## Some rules I handled

- An organizer can not book their own event
- Can not book more tickets than available seats
- Can not book or cancel if the event date has passed
- An event with confirmed bookings can not be deleted
- When total_seats is updated, available_seats = new total_seats - confirmed tickets
- A booking that is already cancelled can not be cancelled again

## Response format

Success:

```json
{ "success": true, "message": "...", "data": {} }
```

Error:

```json
{ "success": false, "message": "..." }
```
