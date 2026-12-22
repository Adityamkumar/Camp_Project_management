export const ROLES = {
  ADMIN: "admin",
  PROJECT_ADMIN: "project_admin",
  MEMBER: "member",
};

export const ROLE_META = {
  admin: {
    label: "Admin",
    className: "bg-violet-50 text-violet-700 ring-violet-600/20",
  },
  project_admin: {
    label: "Project Admin",
    className: "bg-sky-50 text-sky-700 ring-sky-600/20",
  },
  member: {
    label: "Member",
    className: "bg-slate-100 text-slate-600 ring-slate-500/20",
  },
};

export const ROLE_OPTIONS = [
  { value: ROLES.ADMIN, label: "Admin" },
  { value: ROLES.PROJECT_ADMIN, label: "Project Admin" },
  { value: ROLES.MEMBER, label: "Member" },
];

export const TASK_STATUSES = [
  { value: "todo", label: "Todo" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

export const TASK_STATUS_META = {
  todo: {
    label: "Todo",
    badge: "bg-slate-100 text-slate-600 ring-slate-500/20",
    dot: "bg-slate-400",
  },
  in_progress: {
    label: "In Progress",
    badge: "bg-amber-50 text-amber-700 ring-amber-600/20",
    dot: "bg-amber-500",
  },
  done: {
    label: "Done",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    dot: "bg-emerald-500",
  },
};

export const canManageProject = (role) => role === ROLES.ADMIN;

export const canManageTasks = (role) =>
  role === ROLES.ADMIN || role === ROLES.PROJECT_ADMIN;

export const canManageNotes = (role) => role === ROLES.ADMIN;

export const canManageMembers = (role) => role === ROLES.ADMIN;
