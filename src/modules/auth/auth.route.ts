import { Router } from "express";
import { auth_controller } from "./auth.controller";

const router = Router();

router.post("/signup", auth_controller.create_user);

export const authRoute = router;
