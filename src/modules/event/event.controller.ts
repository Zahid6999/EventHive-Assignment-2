import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { event_service } from "./event.service";

const create_event = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const organizer_id = req.user?.id;
    if (!organizer_id) {
      throw new AppError(401, "Unauthorized access");
    }

    const { title, description, category, date, location, total_seats, price } =
      req.body ?? {};

    if (
      !title ||
      !description ||
      !category ||
      !date ||
      !location ||
      total_seats === undefined ||
      price === undefined
    ) {
      throw new AppError(400, "All fields are required");
    }

    const event = await event_service.create_event_in_db(
      req.body,
      organizer_id,
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const get_all_events = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const search = req.query.search as string | undefined;
    const events = await event_service.get_all_events_from_db(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: events.rows,
    });
  } catch (error) {
    next(error);
  }
};

const get_single_event = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const event_id = Number(req.params.id);

    if (!Number.isInteger(event_id) || event_id <= 0) {
      throw new AppError(400, "Invalid event id");
    }

    const event = await event_service.get_single_event_from_db(event_id);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const update_event = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const organizer_id = req.user?.id;
    if (!organizer_id) {
      throw new AppError(401, "Unauthorized access");
    }
    const event_id = Number(req.params.id);

    if (!Number.isInteger(event_id) || event_id <= 0) {
      throw new AppError(400, "Invalid event id");
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      throw new AppError(400, "At least one field is required to update");
    }

    const updated_event = await event_service.update_event_in_db(
      event_id,
      organizer_id,
      req.body,
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: updated_event,
    });
  } catch (error) {
    next(error);
  }
};

const delete_event = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const organizer_id = req.user?.id;
    if (!organizer_id) {
      throw new AppError(401, "Unauthorized access");
    }

    const event_id = Number(req.params.id);

    if (!Number.isInteger(event_id) || event_id <= 0) {
      throw new AppError(400, "Invalid event id");
    }

    await event_service.delete_event_from_db(event_id, organizer_id);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const event_controller = {
  create_event,
  get_all_events,
  get_single_event,
  update_event,
  delete_event,
};
