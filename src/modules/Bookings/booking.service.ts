import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { CreateBooking } from "./booking.interface";

const create_booking_in_db = async (
  booking_data: CreateBooking,
  attendee_id: number,
) => {
  const { event_id, tickets_booked } = booking_data;

  const event = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    event_id,
  ]);

  if (event.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  if (event.rows[0].organizer_id === attendee_id) {
    throw new AppError(403, "Organizers cannot book their own events");
  }

  if (new Date(event.rows[0].date) < new Date()) {
    throw new AppError(400, "Event has already passed");
  }

  if (event.rows[0].available_seats < tickets_booked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const total_price = Number(event.rows[0].price) * tickets_booked;

  const update_seats = await pool.query(
    `UPDATE events
       SET available_seats = available_seats - $1, updated_at = NOW()
       WHERE id = $2 AND available_seats >= $1`,
    [tickets_booked, event_id],
  );

  if (update_seats.rowCount === 0) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const booking = await pool.query(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
       VALUES ($1, $2, $3, $4) RETURNING *`,
    [event_id, attendee_id, tickets_booked, total_price],
  );

  return booking.rows[0];
};

const get_my_bookings_from_db = async (attendee_id: number) => {
  const result = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title, e.date, e.location
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.attendee_id = $1
       ORDER BY b.created_at DESC`,
    [attendee_id],
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.title,
      date: row.date,
      location: row.location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancel_booking_in_db = async (booking_id: number, attendee_id: number) => {
  const booking = await pool.query(`SELECT * FROM bookings WHERE id = $1`, [
    booking_id,
  ]);

  if (booking.rowCount === 0) {
    throw new AppError(404, "Booking not found");
  }

  if (booking.rows[0].attendee_id !== attendee_id) {
    throw new AppError(403, "You can only cancel your own bookings");
  }

  if (booking.rows[0].status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  const event = await pool.query(`SELECT date FROM events WHERE id = $1`, [
    booking.rows[0].event_id,
  ]);

  if (new Date(event.rows[0].date) < new Date()) {
    throw new AppError(400, "Event has already passed");
  }

  const cancelled = await pool.query(
    `UPDATE bookings SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1 AND status = 'confirmed' RETURNING *`,
    [booking_id],
  );

  if (cancelled.rowCount === 0) {
    throw new AppError(409, "Booking is already cancelled");
  }

  await pool.query(
    `UPDATE events SET available_seats = available_seats + $1, updated_at = NOW()
       WHERE id = $2`,
    [booking.rows[0].tickets_booked, booking.rows[0].event_id],
  );

  return cancelled.rows[0];
};

export const booking_service = {
  create_booking_in_db,
  get_my_bookings_from_db,
  cancel_booking_in_db,
};
