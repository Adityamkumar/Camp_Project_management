import { Task } from "../models/task.models.js";
import { Subtask } from "../models/subtask.models.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { UserRolesEnum } from "../utils/constants.js";

const buildAttachments = (files = []) => {
  return files.map((file) => ({
    url: `/images/${file.filename}`,
    mimeType: file.mimetype,
    size: file.size,
  }));
};

const findSubtaskInProject = async (subTaskId, projectId) => {
  const subtask = await Subtask.findById(subTaskId);

  if (!subtask) {
    return null;
  }

  const taskExists = await Task.exists({
    _id: subtask.task,
    project: projectId,
  });

  return taskExists ? subtask : null;
};

export const listTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ project: req.project._id })
    .populate("assignedTo", "username email fullName avatar")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, { tasks }, "Tasks fetched successfully"));
});

export const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, assignedTo } = req.body;

  if (assignedTo && !req.project.getMember(assignedTo)) {
    throw new ApiError(400, "Assigned user must be a member of the project");
  }

  const task = await Task.create({
    title,
    description,
    status: status || undefined,
    assignedTo: assignedTo || undefined,
    assignedBy: req.user._id,
    project: req.project._id,
    attachments: buildAttachments(req.files),
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { task }, "Task created successfully"));
});

export const getTaskById = asyncHandler(async (req, res) => {
  const { taskId } = req.params;

  const task = await Task.findOne({
    _id: taskId,
    project: req.project._id,
  }).populate("assignedTo", "username email fullName avatar");

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  const subtasks = await Subtask.find({ task: task._id }).sort({
    createdAt: 1,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { task, subtasks },
        "Task fetched successfully",
      ),
    );
});

export const updateTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { title, description, status, assignedTo } = req.body;

  const task = await Task.findOne({ _id: taskId, project: req.project._id });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  if (assignedTo && !req.project.getMember(assignedTo)) {
    throw new ApiError(400, "Assigned user must be a member of the project");
  }

  const attachments = buildAttachments(req.files);

  if (
    title === undefined &&
    description === undefined &&
    !status &&
    assignedTo === undefined &&
    attachments.length === 0
  ) {
    throw new ApiError(400, "At least one field is required to update");
  }

  if (title !== undefined) {
    task.title = title;
  }

  if (description !== undefined) {
    task.description = description;
  }

  if (status) {
    task.status = status;
  }

  if (assignedTo) {
    task.assignedTo = assignedTo;
  } else if (assignedTo === "") {
    task.assignedTo = undefined;
  }

  if (attachments.length > 0) {
    task.attachments.push(...attachments);
  }

  await task.save();

  return res
    .status(200)
    .json(new ApiResponse(200, { task }, "Task updated successfully"));
});

export const deleteTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;

  const task = await Task.findOneAndDelete({
    _id: taskId,
    project: req.project._id,
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  await Subtask.deleteMany({ task: task._id });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Task deleted successfully"));
});

export const createSubtask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { title } = req.body;

  const task = await Task.exists({
    _id: taskId,
    project: req.project._id,
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  const subtask = await Subtask.create({
    title,
    task: task._id,
    createdBy: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { subtask }, "Subtask created successfully"));
});

export const updateSubtask = asyncHandler(async (req, res) => {
  const { subTaskId } = req.params;
  const { title, isCompleted } = req.body;

  if (title === undefined && isCompleted === undefined) {
    throw new ApiError(400, "At least one field is required to update");
  }

  if (req.projectRole === UserRolesEnum.MEMBER && title !== undefined) {
    throw new ApiError(
      403,
      "Members can only update subtask completion status",
    );
  }

  const subtask = await findSubtaskInProject(subTaskId, req.project._id);

  if (!subtask) {
    throw new ApiError(404, "Subtask not found in this project");
  }

  if (title !== undefined) {
    subtask.title = title;
  }

  if (isCompleted !== undefined) {
    subtask.isCompleted = isCompleted;
  }

  await subtask.save();

  return res
    .status(200)
    .json(new ApiResponse(200, { subtask }, "Subtask updated successfully"));
});

export const deleteSubtask = asyncHandler(async (req, res) => {
  const { subTaskId } = req.params;

  const subtask = await findSubtaskInProject(subTaskId, req.project._id);

  if (!subtask) {
    throw new ApiError(404, "Subtask not found in this project");
  }

  await subtask.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Subtask deleted successfully"));
});
