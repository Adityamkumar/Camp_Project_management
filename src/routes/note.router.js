import { Router } from "express";
import {
  createNote,
  deleteNote,
  getNoteById,
  listNotes,
  updateNote,
} from "../controllers/note.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { requireProjectRole } from "../middlewares/rbac.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import { noteValidator } from "../validators/index.js";
import { UserRolesEnum } from "../utils/constants.js";

const router = Router();

// secure routes
router.use(verifyJWT);

router.get("/:projectId", requireProjectRole(), listNotes);
router.post(
  "/:projectId",
  requireProjectRole(UserRolesEnum.ADMIN),
  noteValidator(),
  validate,
  createNote,
);

router.get("/:projectId/n/:noteId", requireProjectRole(), getNoteById);
router.put(
  "/:projectId/n/:noteId",
  requireProjectRole(UserRolesEnum.ADMIN),
  noteValidator(),
  validate,
  updateNote,
);
router.delete(
  "/:projectId/n/:noteId",
  requireProjectRole(UserRolesEnum.ADMIN),
  deleteNote,
);

export default router;
