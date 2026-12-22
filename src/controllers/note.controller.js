import { Note } from "../models/note.models.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listNotes = asyncHandler(async (req, res) => {
  const notes = await Note.find({ project: req.project._id })
    .populate("createdBy", "username email fullName avatar")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, { notes }, "Notes fetched successfully"));
});

export const createNote = asyncHandler(async (req, res) => {
  const { content } = req.body;

  const note = await Note.create({
    content,
    project: req.project._id,
    createdBy: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { note }, "Note created successfully"));
});

export const getNoteById = asyncHandler(async (req, res) => {
  const { noteId } = req.params;

  const note = await Note.findOne({
    _id: noteId,
    project: req.project._id,
  }).populate("createdBy", "username email fullName avatar");

  if (!note) {
    throw new ApiError(404, "Note not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { note }, "Note fetched successfully"));
});

export const updateNote = asyncHandler(async (req, res) => {
  const { noteId } = req.params;
  const { content } = req.body;

  const note = await Note.findOneAndUpdate(
    { _id: noteId, project: req.project._id },
    { $set: { content } },
    { new: true, runValidators: true },
  );

  if (!note) {
    throw new ApiError(404, "Note not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { note }, "Note updated successfully"));
});

export const deleteNote = asyncHandler(async (req, res) => {
  const { noteId } = req.params;

  const note = await Note.findOneAndDelete({
    _id: noteId,
    project: req.project._id,
  });

  if (!note) {
    throw new ApiError(404, "Note not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Note deleted successfully"));
});
