import { Router } from "express";
import { auth } from "../../middleware/auth.middleware";
import { booking_controller } from "./booking.controller";

const router = Router();

router.post(
  "/",
  auth("attendee", "organizer"),
  booking_controller.create_booking,
);

export const bookingRoute = router;
