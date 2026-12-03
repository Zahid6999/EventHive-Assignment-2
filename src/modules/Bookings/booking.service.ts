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

export const booking_service = {
  create_booking_in_db,
};
