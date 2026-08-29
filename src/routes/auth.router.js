import { Router } from "express";
import { loginUser, registerUser } from "../controllers/auth.controller.js";
import { userRegisterValidator } from "../validators/index.js";
import { validate } from "../middlewares/validator.middleware.js";

const router = Router();

router.post("/register", userRegisterValidator(), validate, registerUser);
router.post("/login", loginUser)

export default router;
