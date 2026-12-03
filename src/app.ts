import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/Bookings/booking.route";

export const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.get("/", (_req, res) => {
  res.send("EventHive API is running");
});

app.use(notFoundHandler);
app.use(errorHandler);
