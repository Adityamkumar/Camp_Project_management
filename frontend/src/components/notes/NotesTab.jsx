import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, StickyNote, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import api, { getErrorMessage } from "../../lib/api";
import { canManageNotes } from "../../lib/constants";
import { formatDate, getUserName } from "../../lib/utils";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";
import EmptyState from "../ui/EmptyState";
import Spinner from "../ui/Spinner";
import NoteFormModal from "./NoteFormModal";

export default function NotesTab({ projectId, role }) {
  const queryClient = useQueryClient();
  const notesKey = ["projects", projectId, "notes"];
  const [formState, setFormState] = useState(null);
  const [deletingNote, setDeletingNote] = useState(null);

  const {
    data: notes = [],
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: notesKey,
    queryFn: () =>
      api.get(`/notes/${projectId}`).then((response) => response.data.data.notes),
  });

  const deleteMutation = useMutation({
    mutationFn: (noteId) => api.delete(`/notes/${projectId}/n/${noteId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notesKey });
      toast.success("Note deleted");
      setDeletingNote(null);
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const editable = canManageNotes(role);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {editable
            ? "Share important context and decisions with your team."
            : "Read project notes shared by admins."}
        </p>
        {editable && (
          <Button size="sm" onClick={() => setFormState({ note: null })}>
            <Plus className="size-4" /> New note
          </Button>
        )}
      </div>

      {isPending && (
        <div className="flex justify-center py-16">
          <Spinner className="size-6" />
        </div>
      )}

      {isError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
          <p>{getErrorMessage(error)}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 cursor-pointer font-medium underline"
          >
            Try again
          </button>
        </div>
      )}

      {!isPending && !isError && notes.length === 0 && (
        <EmptyState
          icon={StickyNote}
          title="No notes yet"
          description={
            editable
              ? "Add your first project note to keep everyone on the same page."
              : "Notes shared by project admins will appear here."
          }
          action={
            editable ? (
              <Button size="sm" onClick={() => setFormState({ note: null })}>
                <Plus className="size-4" /> New note
              </Button>
            ) : null
          }
        />
      )}

      {!isPending && !isError && notes.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {notes.map((note) => (
            <article
              key={note._id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="flex-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                  {note.content}
                </p>
                {editable && (
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setFormState({ note })}
                      title="Edit note"
                      aria-label="Edit note"
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="danger-ghost"
                      size="icon"
                      onClick={() => setDeletingNote(note)}
                      title="Delete note"
                      aria-label="Delete note"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <Avatar name={getUserName(note.createdBy)} size="sm" />
                <span className="font-medium text-slate-600">
                  {getUserName(note.createdBy)}
                </span>
                <span>·</span>
                <span>{formatDate(note.createdAt)}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      <NoteFormModal
        open={formState !== null}
        onClose={() => setFormState(null)}
        projectId={projectId}
        note={formState?.note ?? null}
      />

      <ConfirmDialog
        open={deletingNote !== null}
        onClose={() => setDeletingNote(null)}
        onConfirm={() => deleteMutation.mutate(deletingNote._id)}
        loading={deleteMutation.isPending}
        title="Delete this note?"
        description="This will permanently delete the note for everyone in the project."
        confirmLabel="Delete note"
      />
    </div>
  );
}
