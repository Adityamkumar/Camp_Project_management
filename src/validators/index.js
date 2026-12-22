import { body } from "express-validator";
import { AvailableTaskStatus, AvailableUserRole } from "../utils/constants.js";

export const userRegisterValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email is Invalid"),

    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username is required")
      .isLowercase()
      .withMessage("Username must be in lowercase")
      .isLength({ min: 3 })
      .withMessage("Username must be at least 3 characters long"),

    body("password").trim().notEmpty().withMessage("Password is required"),

    body("fullName").optional().trim(),
  ];
};

export const userLoginValidator = () => {
  return [
    body("email")
      .notEmpty()
      .withMessage("Email is Required")
      .isEmail()
      .withMessage("Email is Invalid"),

    body("password").trim().notEmpty().withMessage("Password is Required"),
  ];
};

export const userChangeCurrentPasswordValidator = () => {
  return [
    body("oldPassword").notEmpty().withMessage("Old Password is required"),

    body("newPassword").notEmpty().withMessage("New Password is required"),
  ];
};

export const userForgotPasswordValidator = () => {
  return [
    body("email")
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email is invalid"),
  ];
};

export const userResetForgotPasswordValidator = () => {
  return [body("newPassword").notEmpty().withMessage("Password is required")];
};

export const projectCreateValidator = () => {
  return [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Project name is required")
      .isLength({ max: 100 })
      .withMessage("Project name must be at most 100 characters"),

    body("description")
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage("Description must be at most 1000 characters"),
  ];
};

export const projectUpdateValidator = () => {
  return [
    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Project name cannot be empty")
      .isLength({ max: 100 })
      .withMessage("Project name must be at most 100 characters"),

    body("description")
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage("Description must be at most 1000 characters"),
  ];
};

export const addMemberValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email is invalid"),

    body("role")
      .optional()
      .isIn(AvailableUserRole)
      .withMessage(`Role must be one of: ${AvailableUserRole.join(", ")}`),
  ];
};

export const updateMemberRoleValidator = () => {
  return [
    body("role")
      .notEmpty()
      .withMessage("Role is required")
      .isIn(AvailableUserRole)
      .withMessage(`Role must be one of: ${AvailableUserRole.join(", ")}`),
  ];
};

export const taskCreateValidator = () => {
  return [
    body("title")
      .trim()
      .notEmpty()
      .withMessage("Task title is required")
      .isLength({ max: 200 })
      .withMessage("Task title must be at most 200 characters"),

    body("description")
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage("Description must be at most 2000 characters"),

    body("status")
      .optional({ values: "falsy" })
      .isIn(AvailableTaskStatus)
      .withMessage(`Status must be one of: ${AvailableTaskStatus.join(", ")}`),

    body("assignedTo")
      .optional({ values: "falsy" })
      .isMongoId()
      .withMessage("Invalid assigned user id"),
  ];
};

export const taskUpdateValidator = () => {
  return [
    body("title")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Task title cannot be empty")
      .isLength({ max: 200 })
      .withMessage("Task title must be at most 200 characters"),

    body("description")
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage("Description must be at most 2000 characters"),

    body("status")
      .optional({ values: "falsy" })
      .isIn(AvailableTaskStatus)
      .withMessage(`Status must be one of: ${AvailableTaskStatus.join(", ")}`),

    body("assignedTo")
      .optional({ values: "falsy" })
      .isMongoId()
      .withMessage("Invalid assigned user id"),
  ];
};

export const subtaskCreateValidator = () => {
  return [
    body("title")
      .trim()
      .notEmpty()
      .withMessage("Subtask title is required")
      .isLength({ max: 200 })
      .withMessage("Subtask title must be at most 200 characters"),
  ];
};

export const subtaskUpdateValidator = () => {
  return [
    body("title")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Subtask title cannot be empty")
      .isLength({ max: 200 })
      .withMessage("Subtask title must be at most 200 characters"),

    body("isCompleted")
      .optional()
      .isBoolean()
      .withMessage("isCompleted must be a boolean"),
  ];
};

export const noteValidator = () => {
  return [
    body("content")
      .trim()
      .notEmpty()
      .withMessage("Note content is required")
      .isLength({ max: 5000 })
      .withMessage("Note content must be at most 5000 characters"),
  ];
};
