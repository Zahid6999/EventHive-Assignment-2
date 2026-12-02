import { Router } from "express";
import { auth } from "../../middleware/auth.middleware";
import { event_controller } from "./event.controller";

const router = Router();

router.post("/", auth("organizer"), event_controller.create_event);

export const eventRoute = router;
