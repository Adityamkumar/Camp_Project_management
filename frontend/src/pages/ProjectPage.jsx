import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ListTodo,
  Pencil,
  StickyNote,
  Trash2,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import ProjectFormModal from "../components/projects/ProjectFormModal";
import TasksTab from "../components/tasks/TasksTab";
import NotesTab from "../components/notes/NotesTab";
import MembersTab from "../components/members/MembersTab";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Spinner from "../components/ui/Spinner";
import { useAuthStore } from "../store/auth.store";
import api, { getErrorMessage } from "../lib/api";
import { ROLE_META, canManageProject } from "../lib/constants";
import { cn } from "../lib/utils";

const TABS = [
  { id: "tasks", label: "Tasks", icon: ListTodo },
  { id: "notes", label: "Notes", icon: StickyNote },
  { id: "members", label: "Members", icon: Users },
];

export default function ProjectPage() {
  const { projectId } = useParams();
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("tasks");
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const projectQuery = useQuery({
    queryKey: ["projects", projectId],
    queryFn: () =>
      api
        .get(`/projects/${projectId}`)
        .then((response) => response.data.data.project),
  });

  const membersQuery = useQuery({
    queryKey: ["projects", projectId, "members"],
    queryFn: () =>
      api
        .get(`/projects/${projectId}/members`)
        .then((response) => response.data.data.members),
    enabled: projectQuery.isSuccess,
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/projects/${projectId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project deleted");
      navigate("/projects", { replace: true });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (projectQuery.isPending) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner className="size-6" />
      </div>
    );
  }

  if (projectQuery.isError) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="text-base font-semibold text-slate-900">
          Unable to load project
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {getErrorMessage(projectQuery.error)}
        </p>
        <Link
          to="/projects"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-500"
        >
          <ArrowLeft className="size-4" /> Back to projects
        </Link>
      </div>
    );
  }

  const project = projectQuery.data;
  const members = membersQuery.data ?? [];
  const role =
    members.find((member) => member.user?._id === user?._id)?.role ??
    project.members?.find((member) => member.user === user?._id)?.role;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-800"
        >
          <ArrowLeft className="size-4" /> All projects
        </Link>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="truncate text-2xl font-bold tracking-tight text-slate-900">
                {project.name}
              </h1>
              {role && ROLE_META[role] && (
                <Badge className={ROLE_META[role].className}>
                  {ROLE_META[role].label}
                </Badge>
              )}
            </div>
            <p className="mt-1 max-w-2xl text-sm text-slate-500">
              {project.description || "No description provided."}
            </p>
          </div>

          {canManageProject(role) && (
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="size-3.5" /> Edit
              </Button>
              <Button
                variant="danger-ghost"
                size="sm"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="size-3.5" /> Delete
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-1 border-b border-slate-200">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={cn(
              "-mb-px inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
              activeTab === id
                ? "border-indigo-600 text-indigo-700"
                : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800",
            )}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>

      {activeTab === "tasks" && (
        <TasksTab projectId={projectId} role={role} members={members} />
      )}
      {activeTab === "notes" && <NotesTab projectId={projectId} role={role} />}
      {activeTab === "members" && (
        <MembersTab
          projectId={projectId}
          role={role}
          members={members}
          isLoading={membersQuery.isPending}
        />
      )}

      <ProjectFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        project={project}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        loading={deleteMutation.isPending}
        title="Delete this project?"
        description={`This will permanently delete "${project.name}" along with its tasks, subtasks and notes. This action cannot be undone.`}
        confirmLabel="Delete project"
      />
    </div>
  );
}
