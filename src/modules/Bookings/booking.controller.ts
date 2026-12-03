import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { booking_service } from "./booking.service";

const create_booking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const attendee_id = req.user?.id;
    if (!attendee_id) {
      throw new AppError(401, "Unauthorized access");
    }

    const { event_id, tickets_booked } = req.body ?? {};

    if (!Number.isInteger(event_id) || event_id <= 0) {
      throw new AppError(400, "Validation Error", [
        { field: "event_id", message: "Must be a valid event id" },
      ]);
    }

    if (!Number.isInteger(tickets_booked) || tickets_booked < 1) {
      throw new AppError(400, "Validation Error", [
        { field: "tickets_booked", message: "Must be at least 1" },
      ]);
    }

    const booking = await booking_service.create_booking_in_db(
      { event_id, tickets_booked },
      attendee_id,
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

const get_my_bookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const attendee_id = req.user?.id;
    if (!attendee_id) {
      throw new AppError(401, "Unauthorized access");
    }

    const bookings = await booking_service.get_my_bookings_from_db(attendee_id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

const cancel_booking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const attendee_id = req.user?.id;
    if (!attendee_id) {
      throw new AppError(401, "Unauthorized access");
    }

    const booking_id = Number(req.params.id);

    if (!Number.isInteger(booking_id) || booking_id <= 0) {
      throw new AppError(400, "Invalid booking id");
    }

    const booking = await booking_service.cancel_booking_in_db(
      booking_id,
      attendee_id,
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const booking_controller = {
  create_booking,
  get_my_bookings,
  cancel_booking,
};
