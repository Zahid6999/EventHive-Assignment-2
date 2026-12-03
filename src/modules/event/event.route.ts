import { Router } from "express";
import { auth } from "../../middleware/auth.middleware";
import { event_controller } from "./event.controller";

const router = Router();

router.post("/", auth("organizer"), event_controller.create_event);
router.get("/", event_controller.get_all_events);

export const eventRoute = router;
