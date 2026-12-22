import { Router } from "express";
import {
  addMember,
  createProject,
  deleteProject,
  getProjectById,
  listMembers,
  listProjects,
  removeMember,
  updateMemberRole,
  updateProject,
} from "../controllers/project.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { requireProjectRole } from "../middlewares/rbac.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  addMemberValidator,
  projectCreateValidator,
  projectUpdateValidator,
  updateMemberRoleValidator,
} from "../validators/index.js";
import { UserRolesEnum } from "../utils/constants.js";

const router = Router();

// secure routes
router.use(verifyJWT);

router.get("/", listProjects);
router.post("/", projectCreateValidator(), validate, createProject);

router.get("/:projectId", requireProjectRole(), getProjectById);
router.put(
  "/:projectId",
  requireProjectRole(UserRolesEnum.ADMIN),
  projectUpdateValidator(),
  validate,
  updateProject,
);
router.delete(
  "/:projectId",
  requireProjectRole(UserRolesEnum.ADMIN),
  deleteProject,
);

router.get("/:projectId/members", requireProjectRole(), listMembers);
router.post(
  "/:projectId/members",
  requireProjectRole(UserRolesEnum.ADMIN),
  addMemberValidator(),
  validate,
  addMember,
);
router.put(
  "/:projectId/members/:userId",
  requireProjectRole(UserRolesEnum.ADMIN),
  updateMemberRoleValidator(),
  validate,
  updateMemberRole,
);
router.delete(
  "/:projectId/members/:userId",
  requireProjectRole(UserRolesEnum.ADMIN),
  removeMember,
);

export default router;
