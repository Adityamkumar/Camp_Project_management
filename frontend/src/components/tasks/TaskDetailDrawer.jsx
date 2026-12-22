import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  FileText,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import api, { getErrorMessage } from "../../lib/api";
import {
  TASK_STATUSES,
  TASK_STATUS_META,
  canManageTasks,
} from "../../lib/constants";
import {
  cn,
  formatDate,
  formatFileSize,
  getUserName,
} from "../../lib/utils";
import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";
import { Select } from "../ui/Input";
import Spinner from "../ui/Spinner";
import TaskFormModal from "./TaskFormModal";

export default function TaskDetailDrawer({
  projectId,
  taskId,
  role,
  members,
  onClose,
}) {
  const queryClient = useQueryClient();
  const detailKey = ["projects", projectId, "tasks", taskId];
  const tasksKey = ["projects", projectId, "tasks"];

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [subtaskTitle, setSubtaskTitle] = useState("");
  const [editingSubtaskId, setEditingSubtaskId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  const { data, isPending, isError, error } = useQuery({
    queryKey: detailKey,
    queryFn: () =>
      api
        .get(`/tasks/${projectId}/t/${taskId}`)
        .then((response) => response.data.data),
  });

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const invalidateDetail = () =>
    queryClient.invalidateQueries({ queryKey: detailKey });

  const statusMutation = useMutation({
    mutationFn: (status) =>
      api.put(`/tasks/${projectId}/t/${taskId}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tasksKey });
      toast.success("Task status updated");
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/tasks/${projectId}/t/${taskId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tasksKey });
      toast.success("Task deleted");
      onClose();
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const toggleSubtaskMutation = useMutation({
    mutationFn: (subtask) =>
      api.put(`/tasks/${projectId}/st/${subtask._id}`, {
        isCompleted: !subtask.isCompleted,
      }),
    onSuccess: invalidateDetail,
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const addSubtaskMutation = useMutation({
    mutationFn: (title) =>
      api.post(`/tasks/${projectId}/t/${taskId}/subtasks`, { title }),
    onSuccess: () => {
      setSubtaskTitle("");
      invalidateDetail();
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const updateSubtaskMutation = useMutation({
    mutationFn: ({ id, title }) =>
      api.put(`/tasks/${projectId}/st/${id}`, { title }),
    onSuccess: () => {
      setEditingSubtaskId(null);
      setEditingTitle("");
      invalidateDetail();
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const deleteSubtaskMutation = useMutation({
    mutationFn: (id) => api.delete(`/tasks/${projectId}/st/${id}`),
    onSuccess: () => {
      invalidateDetail();
      toast.success("Subtask deleted");
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const editable = canManageTasks(role);
  const task = data?.task;
  const subtasks = data?.subtasks ?? [];
  const completedCount = subtasks.filter((subtask) => subtask.isCompleted).length;

  const handleAddSubtask = (event) => {
    event.preventDefault();
    const title = subtaskTitle.trim();
    if (!title) return;
    addSubtaskMutation.mutate(title);
  };

  const handleSaveSubtask = (event, id) => {
    event.preventDefault();
    const title = editingTitle.trim();
    if (!title) return;
    updateSubtaskMutation.mutate({ id, title });
  };

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <aside className="absolute inset-y-0 right-0 flex w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Task details
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="scrollbar-slim flex-1 overflow-y-auto px-5 py-5">
          {isPending && (
            <div className="flex justify-center py-16">
              <Spinner className="size-6" />
            </div>
          )}

          {isError && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {getErrorMessage(error)}
            </p>
          )}

          {task && (
            <div className="space-y-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {task.title}
                  </h3>
                  {editable && (
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditOpen(true)}
                        title="Edit task"
                        aria-label="Edit task"
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="danger-ghost"
                        size="icon"
                        onClick={() => setDeleteOpen(true)}
                        title="Delete task"
                        aria-label="Delete task"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  )}
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Status
                    </p>
                    {editable ? (
                      <Select
                        className="mt-1.5"
                        value={task.status}
                        disabled={statusMutation.isPending}
                        onChange={(event) =>
                          statusMutation.mutate(event.target.value)
                        }
                        aria-label="Task status"
                      >
                        {TASK_STATUSES.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <div className="mt-1.5">
                        <Badge className={TASK_STATUS_META[task.status]?.badge}>
                          {TASK_STATUS_META[task.status]?.label}
                        </Badge>
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Assignee
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      {task.assignedTo ? (
                        <>
                          <Avatar name={getUserName(task.assignedTo)} size="sm" />
                          <span className="truncate text-sm text-slate-700">
                            {getUserName(task.assignedTo)}
                          </span>
                        </>
                      ) : (
                        <span className="text-sm text-slate-400">
                          Unassigned
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Description
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                    {task.description || "No description provided."}
                  </p>
                </div>

                {task.attachments?.length > 0 && (
                  <div className="mt-5">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Attachments
                    </p>
                    <ul className="mt-2 space-y-2">
                      {task.attachments.map((attachment) => (
                        <li key={attachment.url}>
                          <a
                            href={attachment.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50/50"
                          >
                            <FileText className="size-4 shrink-0 text-slate-400" />
                            <span className="flex-1 truncate">
                              {attachment.url.split("/").pop()}
                            </span>
                            <span className="shrink-0 text-xs text-slate-400">
                              {formatFileSize(attachment.size)}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="mt-5 text-xs text-slate-400">
                  Created {formatDate(task.createdAt)}
                </p>
              </div>

              <div className="border-t border-slate-200 pt-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-900">
                    Subtasks
                  </h4>
                  {subtasks.length > 0 && (
                    <span className="text-xs text-slate-500">
                      {completedCount} of {subtasks.length} completed
                    </span>
                  )}
                </div>

                <ul className="mt-3 space-y-1.5">
                  {subtasks.length === 0 && (
                    <p className="text-sm text-slate-400">No subtasks yet.</p>
                  )}

                  {subtasks.map((subtask) => (
                    <li
                      key={subtask._id}
                      className="flex items-center gap-2 rounded-lg px-1 py-1.5 hover:bg-slate-50"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSubtaskMutation.mutate(subtask)}
                        className={cn(
                          "flex size-4 shrink-0 cursor-pointer items-center justify-center rounded border transition-colors",
                          subtask.isCompleted
                            ? "border-indigo-600 bg-indigo-600 text-white"
                            : "border-slate-300 bg-white hover:border-indigo-400",
                        )}
                        aria-label={
                          subtask.isCompleted
                            ? "Mark as incomplete"
                            : "Mark as complete"
                        }
                      >
                        {subtask.isCompleted && <Check className="size-3" />}
                      </button>

                      {editingSubtaskId === subtask._id ? (
                        <form
                          onSubmit={(event) =>
                            handleSaveSubtask(event, subtask._id)
                          }
                          className="flex flex-1 items-center gap-1.5"
                        >
                          <input
                            value={editingTitle}
                            onChange={(event) =>
                              setEditingTitle(event.target.value)
                            }
                            autoFocus
                            className="min-w-0 flex-1 rounded-md border border-slate-200 px-2 py-1 text-sm outline-none focus:border-indigo-400"
                          />
                          <Button
                            type="submit"
                            size="icon"
                            variant="ghost"
                            disabled={updateSubtaskMutation.isPending}
                            aria-label="Save subtask"
                          >
                            <Check className="size-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setEditingSubtaskId(null)}
                            aria-label="Cancel edit"
                          >
                            <X className="size-4" />
                          </Button>
                        </form>
                      ) : (
                        <>
                          <span
                            className={cn(
                              "flex-1 truncate text-sm",
                              subtask.isCompleted
                                ? "text-slate-400 line-through"
                                : "text-slate-700",
                            )}
                          >
                            {subtask.title}
                          </span>
                          {editable && (
                            <span className="flex shrink-0 items-center">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setEditingSubtaskId(subtask._id);
                                  setEditingTitle(subtask.title);
                                }}
                                aria-label="Edit subtask"
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              <Button
                                variant="danger-ghost"
                                size="icon"
                                onClick={() =>
                                  deleteSubtaskMutation.mutate(subtask._id)
                                }
                                aria-label="Delete subtask"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </span>
                          )}
                        </>
                      )}
                    </li>
                  ))}
                </ul>

                {editable && (
                  <form onSubmit={handleAddSubtask} className="mt-3 flex gap-2">
                    <input
                      value={subtaskTitle}
                      onChange={(event) => setSubtaskTitle(event.target.value)}
                      placeholder="Add a subtask..."
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition-shadow focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      disabled={!subtaskTitle.trim()}
                      loading={addSubtaskMutation.isPending}
                    >
                      <Plus className="size-4" /> Add
                    </Button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>

      {task && editable && (
        <TaskFormModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          projectId={projectId}
          members={members}
          task={task}
        />
      )}

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        loading={deleteMutation.isPending}
        title="Delete this task?"
        description="This will permanently delete the task and all of its subtasks."
        confirmLabel="Delete task"
      />
    </div>
  );
}
