import { Project } from "../models/project.models.js";
import { Task } from "../models/task.models.js";
import { Subtask } from "../models/subtask.models.js";
import { Note } from "../models/note.models.js";
import { User } from "../models/user.models.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { UserRolesEnum } from "../utils/constants.js";
import { projectInvitationMailgenContent, sendEmail } from "../utils/mail.js";

export const listProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({ "members.user": req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  const userProjects = projects.map(({ members, ...project }) => {
    const currentUserMember = members.find(
      (member) => member.user.toString() === req.user._id.toString(),
    );

    return {
      ...project,
      membersCount: members.length,
      role: currentUserMember?.role,
    };
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { projects: userProjects },
        "Projects fetched successfully",
      ),
    );
});

export const createProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  const project = await Project.create({
    name,
    description,
    createdBy: req.user._id,
    members: [{ user: req.user._id, role: UserRolesEnum.ADMIN }],
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { project }, "Project created successfully"));
});

export const getProjectById = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(
      new ApiResponse(200, { project: req.project }, "Project fetched successfully"),
    );
});

export const updateProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  if (name === undefined && description === undefined) {
    throw new ApiError(400, "At least one field is required to update");
  }

  if (name !== undefined) {
    req.project.name = name;
  }

  if (description !== undefined) {
    req.project.description = description;
  }

  await req.project.save();

  return res
    .status(200)
    .json(
      new ApiResponse(200, { project: req.project }, "Project updated successfully"),
    );
});

export const deleteProject = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ project: req.project._id }).select("_id");
  const taskIds = tasks.map((task) => task._id);

  await Promise.all([
    Subtask.deleteMany({ task: { $in: taskIds } }),
    Task.deleteMany({ project: req.project._id }),
    Note.deleteMany({ project: req.project._id }),
    req.project.deleteOne(),
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Project deleted successfully"));
});

export const listMembers = asyncHandler(async (req, res) => {
  await req.project.populate("members.user", "username email fullName avatar");

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { members: req.project.members },
        "Members fetched successfully",
      ),
    );
});

export const addMember = asyncHandler(async (req, res) => {
  const { email, role = UserRolesEnum.MEMBER } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(404, "User does not exist with this email");
  }

  if (req.project.getMember(user._id)) {
    throw new ApiError(409, "User is already a member of this project");
  }

  req.project.members.push({ user: user._id, role });
  await req.project.save();

  await sendEmail({
    email: user.email,
    subject: `You have been added to the project "${req.project.name}"`,
    mailgenContent: projectInvitationMailgenContent(
      user.fullName || user.username,
      req.project.name,
    ),
  });

  await req.project.populate("members.user", "username email fullName avatar");
  const addedMember = req.project.members[req.project.members.length - 1];

  return res
    .status(201)
    .json(new ApiResponse(201, { member: addedMember }, "Member added successfully"));
});

export const updateMemberRole = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { role } = req.body;

  const member = req.project.getMember(userId);

  if (!member) {
    throw new ApiError(404, "Member not found in this project");
  }

  if (member.role === UserRolesEnum.ADMIN && role !== UserRolesEnum.ADMIN) {
    const adminCount = req.project.members.filter(
      (m) => m.role === UserRolesEnum.ADMIN,
    ).length;

    if (adminCount === 1) {
      throw new ApiError(400, "Project must have at least one admin");
    }
  }

  member.role = role;
  await req.project.save();

  return res
    .status(200)
    .json(new ApiResponse(200, { member }, "Member role updated successfully"));
});

export const removeMember = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const member = req.project.getMember(userId);

  if (!member) {
    throw new ApiError(404, "Member not found in this project");
  }

  if (member.role === UserRolesEnum.ADMIN) {
    const adminCount = req.project.members.filter(
      (m) => m.role === UserRolesEnum.ADMIN,
    ).length;

    if (adminCount === 1) {
      throw new ApiError(400, "Cannot remove the last admin of the project");
    }
  }

  req.project.members = req.project.members.filter(
    (m) => m.user.toString() !== userId.toString(),
  );
  await req.project.save();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Member removed successfully"));
});
