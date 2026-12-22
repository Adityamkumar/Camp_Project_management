import {
  DndContext,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ListTodo, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import api, { getErrorMessage } from "../../lib/api";
import {
  TASK_STATUSES,
  TASK_STATUS_META,
  canManageTasks,
} from "../../lib/constants";
import { cn } from "../../lib/utils";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import Spinner from "../ui/Spinner";
import TaskCard from "./TaskCard";
import TaskDetailDrawer from "./TaskDetailDrawer";
import TaskFormModal from "./TaskFormModal";

const COLUMNS = TASK_STATUSES.map((status) => ({
  ...status,
  ...TASK_STATUS_META[status.value],
}));

function TaskColumn({ status, tasks, draggable, onOpenTask }) {
  const { setNodeRef, isOver } = useDroppable({ id: status.value });

  return (
    <div className="flex min-w-0 flex-col rounded-2xl bg-slate-100/80 p-2.5">
      <div className="flex items-center justify-between px-1.5 pb-2.5 pt-1">
        <div className="flex items-center gap-2">
          <span className={cn("size-2 rounded-full", status.dot)} />
          <h3 className="text-sm font-semibold text-slate-700">
            {status.label}
          </h3>
        </div>
        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-500 ring-1 ring-inset ring-slate-200">
          {tasks.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-28 flex-1 flex-col gap-2.5 rounded-xl p-1 transition-colors",
          isOver && "bg-indigo-50 ring-2 ring-inset ring-indigo-300",
        )}
      >
        {tasks.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs text-slate-400">
            No tasks here
          </p>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              draggable={draggable}
              onOpen={onOpenTask}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default function TasksTab({ projectId, role, members }) {
  const queryClient = useQueryClient();
  const tasksKey = ["projects", projectId, "tasks"];
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const justDragged = useRef(false);

  const {
    data: tasks = [],
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: tasksKey,
    queryFn: () =>
      api.get(`/tasks/${projectId}`).then((response) => response.data.data.tasks),
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const statusMutation = useMutation({
    mutationFn: ({ taskId, status }) =>
      api.put(`/tasks/${projectId}/t/${taskId}`, { status }),
    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey: tasksKey });
      const previous = queryClient.getQueryData(tasksKey);
      queryClient.setQueryData(tasksKey, (current = []) =>
        current.map((task) =>
          task._id === taskId ? { ...task, status } : task,
        ),
      );
      return { previous };
    },
    onError: (mutationError, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(tasksKey, context.previous);
      }
      toast.error(getErrorMessage(mutationError));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: tasksKey }),
  });

  const editable = canManageTasks(role);

  const handleDragEnd = ({ active, over }) => {
    if (!over) return;

    const task = tasks.find((item) => item._id === active.id);
    const newStatus = over.id;

    if (!task || task.status === newStatus) return;

    justDragged.current = true;
    statusMutation.mutate({ taskId: task._id, status: newStatus });
    setTimeout(() => {
      justDragged.current = false;
    }, 150);
  };

  const handleOpenTask = (taskId) => {
    if (justDragged.current) return;
    setSelectedTaskId(taskId);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {editable
            ? "Drag tasks between columns to update their status."
            : "You can view tasks assigned to this project."}
        </p>
        {editable && (
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" /> New task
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

      {!isPending && !isError && tasks.length === 0 && (
        <EmptyState
          icon={ListTodo}
          title="No tasks yet"
          description={
            editable
              ? "Create your first task to get the board started."
              : "Tasks created by the project team will appear here."
          }
          action={
            editable ? (
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus className="size-4" /> New task
              </Button>
            ) : null
          }
        />
      )}

      {!isPending && !isError && tasks.length > 0 && (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="grid gap-4 md:grid-cols-3">
            {COLUMNS.map((status) => (
              <TaskColumn
                key={status.value}
                status={status}
                tasks={tasks.filter((task) => task.status === status.value)}
                draggable={editable}
                onOpenTask={handleOpenTask}
              />
            ))}
          </div>
        </DndContext>
      )}

      {editable && (
        <TaskFormModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          projectId={projectId}
          members={members}
        />
      )}

      {selectedTaskId && (
        <TaskDetailDrawer
          projectId={projectId}
          taskId={selectedTaskId}
          role={role}
          members={members}
          onClose={() => setSelectedTaskId(null)}
        />
      )}
    </div>
  );
}
