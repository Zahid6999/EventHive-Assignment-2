import { pool } from "../../config/db";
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

export const event_service = {
  create_event_in_db,
  get_all_events_from_db,
};
