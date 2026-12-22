import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import api, { getErrorMessage } from "../../lib/api";
import Button from "../ui/Button";
import { Textarea } from "../ui/Input";
import Modal from "../ui/Modal";

const schema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Note content is required")
    .max(5000, "Note content must be at most 5000 characters"),
});

function NoteFormModalContent({ onClose, projectId, note }) {
  const isEdit = Boolean(note);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { content: note?.content ?? "" },
  });

  const mutation = useMutation({
    mutationFn: (values) =>
      isEdit
        ? api.put(`/notes/${projectId}/n/${note._id}`, values)
        : api.post(`/notes/${projectId}`, values),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects", projectId, "notes"],
      });
      toast.success(isEdit ? "Note updated" : "Note created");
      onClose();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "Edit note" : "New note"}
      description={
        isEdit
          ? "Update this project note."
          : "Share context, decisions or reminders with your team."
      }
      className="max-w-lg"
    >
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="space-y-4"
        noValidate
      >
        <Textarea
          label="Content"
          placeholder="Write your note..."
          rows={7}
          error={errors.content?.message}
          {...register("content")}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {isEdit ? "Save changes" : "Create note"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function NoteFormModal({ open, onClose, projectId, note = null }) {
  if (!open) return null;

  return (
    <NoteFormModalContent
      onClose={onClose}
      projectId={projectId}
      note={note}
    />
  );
}
