import { useQuery } from "@tanstack/react-query";
import { FolderKanban, Plus, Users } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import ProjectFormModal from "../components/projects/ProjectFormModal";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import api, { getErrorMessage } from "../lib/api";
import { ROLE_META } from "../lib/constants";
import { formatDate } from "../lib/utils";

export default function DashboardPage() {
  const [createOpen, setCreateOpen] = useState(false);

  const {
    data: projects = [],
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["projects"],
    queryFn: () =>
      api.get("/projects").then((response) => response.data.data.projects),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Projects
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            All projects you own or collaborate on.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" /> New project
        </Button>
      </div>

      {isPending && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-44 animate-pulse rounded-2xl bg-slate-200/60"
            />
          ))}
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

      {!isPending && !isError && projects.length === 0 && (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create your first project to organize tasks, notes and team members."
          action={
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" /> New project
            </Button>
          }
        />
      )}

      {!isPending && !isError && projects.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project._id}
              to={`/projects/${project._id}`}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-100">
                  <FolderKanban className="size-5" />
                </div>
                {project.role && ROLE_META[project.role] && (
                  <Badge className={ROLE_META[project.role].className}>
                    {ROLE_META[project.role].label}
                  </Badge>
                )}
              </div>

              <h3 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-indigo-700">
                {project.name}
              </h3>
              <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">
                {project.description || "No description provided."}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="size-3.5" />
                  {project.membersCount}{" "}
                  {project.membersCount === 1 ? "member" : "members"}
                </span>
                <span>Updated {formatDate(project.updatedAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <ProjectFormModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
