import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Paperclip } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import api, { getErrorMessage } from "../../lib/api";
import { TASK_STATUSES } from "../../lib/constants";
import { getUserName } from "../../lib/utils";
import Button from "../ui/Button";
import Input, { Select, Textarea } from "../ui/Input";
import Modal from "../ui/Modal";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 5;
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
];

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be at most 200 characters"),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be at most 2000 characters")
    .optional(),
  status: z.enum(["todo", "in_progress", "done"]),
  assignedTo: z.string().optional(),
});

const validateFiles = (files) => {
  if (files.length > MAX_FILES) {
    return `You can attach at most ${MAX_FILES} files`;
  }

  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return `Unsupported file type: ${file.name}`;
    }
    if (file.size > MAX_FILE_SIZE) {
      return `${file.name} is larger than 5 MB`;
    }
  }

  return "";
};

function TaskFormModalContent({ onClose, projectId, members, task }) {
  const isEdit = Boolean(task);
  const queryClient = useQueryClient();
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      status: task?.status ?? "todo",
      assignedTo: task?.assignedTo?._id ?? task?.assignedTo ?? "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values) => {
      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("description", values.description ?? "");
      formData.append("status", values.status);
      formData.append("assignedTo", values.assignedTo ?? "");
      files.forEach((file) => formData.append("attachments", file));

      return isEdit
        ? api.put(`/tasks/${projectId}/t/${task._id}`, formData)
        : api.post(`/tasks/${projectId}`, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects", projectId, "tasks"],
      });
      toast.success(isEdit ? "Task updated" : "Task created");
      onClose();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const handleFilesChange = (event) => {
    const selected = Array.from(event.target.files ?? []);
    const error = validateFiles(selected);
    setFileError(error);
    setFiles(error ? [] : selected);
  };

  const onSubmit = (values) => {
    if (fileError) return;
    mutation.mutate(values);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "Edit task" : "New task"}
      description={
        isEdit
          ? "Update the task details."
          : "Add a task to your project board."
      }
      className="max-w-lg"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        <Input
          label="Title"
          placeholder="Design landing page"
          error={errors.title?.message}
          {...register("title")}
        />

        <Textarea
          label="Description"
          placeholder="Add details about this task..."
          rows={3}
          error={errors.description?.message}
          {...register("description")}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Status"
            error={errors.status?.message}
            {...register("status")}
          >
            {TASK_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </Select>

          <Select
            label="Assignee"
            error={errors.assignedTo?.message}
            {...register("assignedTo")}
          >
            <option value="">Unassigned</option>
            {members.map(({ user }) => (
              <option key={user._id} value={user._id}>
                {getUserName(user)}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-slate-700">
            Attachments
          </span>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-500 transition-colors hover:border-indigo-300 hover:bg-indigo-50/50">
            <Paperclip className="size-4" />
            <span>Choose files (images or PDF, max 5 MB each)</span>
            <input
              type="file"
              multiple
              accept={ALLOWED_TYPES.join(",")}
              className="hidden"
              onChange={handleFilesChange}
            />
          </label>
          {files.length > 0 && (
            <ul className="space-y-1 text-xs text-slate-600">
              {files.map((file) => (
                <li key={file.name} className="truncate">
                  {file.name}
                </li>
              ))}
            </ul>
          )}
          {fileError && <p className="text-xs text-rose-600">{fileError}</p>}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {isEdit ? "Save changes" : "Create task"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function TaskFormModal({
  open,
  onClose,
  projectId,
  members,
  task = null,
}) {
  if (!open) return null;

  return (
    <TaskFormModalContent
      onClose={onClose}
      projectId={projectId}
      members={members}
      task={task}
    />
  );
}
