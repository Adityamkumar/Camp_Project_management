import mongoose from "mongoose";
import { Project } from "../models/project.models.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const requireProjectRole = (...roles) => {
  return asyncHandler(async (req, res, next) => {
    const { projectId } = req.params;

    if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
      throw new ApiError(400, "Invalid project id");
    }

    const project = await Project.findById(projectId);

    if (!project) {
      throw new ApiError(404, "Project not found");
    }

    const member = project.getMember(req.user._id);

    if (!member) {
      throw new ApiError(403, "You are not a member of this project");
    }

    if (roles.length > 0 && !roles.includes(member.role)) {
      throw new ApiError(
        403,
        "You do not have permission to perform this action",
      );
    }

    req.project = project;
    req.projectRole = member.role;

    next();
  });
};
