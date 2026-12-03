import { Router } from "express";
import { auth } from "../../middleware/auth.middleware";
import { event_controller } from "./event.controller";

const router = Router();

router.post("/", auth("organizer"), event_controller.create_event);
router.get("/", event_controller.get_all_events);
router.get("/:id", event_controller.get_single_event);
router.patch("/:id", auth("organizer"), event_controller.update_event);
router.delete("/:id", auth("organizer"), event_controller.delete_event);

export const eventRoute = router;
