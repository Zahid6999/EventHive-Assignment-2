import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { EventType } from "./event.interface";

const create_event_in_db = async (
  eventData: EventType,
  organizer_id: number,
) => {
  const { title, description, category, date, location, total_seats, price } =
    eventData;

  const available_seats = total_seats;

  const event = await pool.query(
    `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
    ],
  );

  return event.rows[0];
};

const get_all_events_from_db = async (search?: string) => {
  if (search) {
    return await pool.query(
      `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC`,
      [`%${search}%`],
    );
  } else {
    return await pool.query(`SELECT * FROM events ORDER BY created_at DESC`);
  }
};

const get_single_event_from_db = async (event_id: number) => {
  const event = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    event_id,
  ]);

  if (event.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const organizer = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [event.rows[0].organizer_id],
  );

  const { created_at, updated_at, ...event_info } = event.rows[0];

  return {
    ...event_info,
    organizer: organizer.rows[0],
    created_at,
    updated_at,
  };
};

const update_event_in_db = async (
  event_id: number,
  organizer_id: number,
  eventData: Partial<EventType>,
) => {
  const existing_event = await pool.query(
    `SELECT organizer_id FROM events WHERE id = $1`,
    [event_id],
  );

  if (existing_event.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  if (existing_event.rows[0].organizer_id !== organizer_id) {
    throw new AppError(403, "You can only update your own events");
  }

  const { title, description, category, date, location, total_seats, price } =
    eventData;

  let available_seats = null;

  if (total_seats !== undefined) {
    const booking = await pool.query(
      `SELECT SUM(tickets_booked) AS sold FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
      [event_id],
    );

    const sold = Number(booking.rows[0].sold);
    available_seats = total_seats - sold;

    if (available_seats < 0) {
      throw new AppError(400, "total_seats cannot be lower than tickets sold");
    }
  }

  const event = await pool.query(
    `UPDATE events
       SET
       title = COALESCE($1, title),
       description = COALESCE($2, description),
       category = COALESCE($3, category),
       date = COALESCE($4, date),
       location = COALESCE($5, location),
       total_seats = COALESCE($6, total_seats),
       price = COALESCE($7, price),
       available_seats = COALESCE($8, available_seats),
       updated_at = NOW()
       WHERE id = $9 RETURNING *`,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      available_seats,
      event_id,
    ],
  );

  return event.rows[0];
};

const delete_event_from_db = async (event_id: number, organizer_id: number) => {
  const event = await pool.query(
    `SELECT organizer_id FROM events WHERE id = $1`,
    [event_id],
  );

  if (event.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  if (event.rows[0].organizer_id !== organizer_id) {
    throw new AppError(403, "You can only delete your own events");
  }

  const booking = await pool.query(
    `SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
    [event_id],
  );

  if (booking.rowCount !== 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  await pool.query(`DELETE FROM events WHERE id = $1`, [event_id]);
};

export const event_service = {
  create_event_in_db,
  get_all_events_from_db,
  get_single_event_from_db,
  update_event_in_db,
  delete_event_from_db,
};
