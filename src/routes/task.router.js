import { Router } from "express";
import {
  createSubtask,
  createTask,
  deleteSubtask,
  deleteTask,
  getTaskById,
  listTasks,
  updateSubtask,
  updateTask,
} from "../controllers/task.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { uploadTaskAttachments } from "../middlewares/multer.middleware.js";
import { requireProjectRole } from "../middlewares/rbac.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  subtaskCreateValidator,
  subtaskUpdateValidator,
  taskCreateValidator,
  taskUpdateValidator,
} from "../validators/index.js";
import { UserRolesEnum } from "../utils/constants.js";

const router = Router();

// secure routes
router.use(verifyJWT);

router.get("/:projectId", requireProjectRole(), listTasks);
router.post(
  "/:projectId",
  requireProjectRole(UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN),
  uploadTaskAttachments,
  taskCreateValidator(),
  validate,
  createTask,
);

router.get("/:projectId/t/:taskId", requireProjectRole(), getTaskById);
router.put(
  "/:projectId/t/:taskId",
  requireProjectRole(UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN),
  uploadTaskAttachments,
  taskUpdateValidator(),
  validate,
  updateTask,
);
router.delete(
  "/:projectId/t/:taskId",
  requireProjectRole(UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN),
  deleteTask,
);

router.post(
  "/:projectId/t/:taskId/subtasks",
  requireProjectRole(UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN),
  subtaskCreateValidator(),
  validate,
  createSubtask,
);
router.put(
  "/:projectId/st/:subTaskId",
  requireProjectRole(),
  subtaskUpdateValidator(),
  validate,
  updateSubtask,
);
router.delete(
  "/:projectId/st/:subTaskId",
  requireProjectRole(UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN),
  deleteSubtask,
);

export default router;
