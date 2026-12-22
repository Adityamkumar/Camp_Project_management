import { useDraggable } from "@dnd-kit/core";
import { Paperclip } from "lucide-react";
import { cn, getUserName } from "../../lib/utils";
import Avatar from "../ui/Avatar";

export default function TaskCard({ task, draggable, onOpen }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: task._id,
      data: { status: task.status },
      disabled: !draggable,
    });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(draggable ? { ...attributes, ...listeners } : {})}
      onClick={() => onOpen(task._id)}
      onKeyDown={(event) => {
        if (event.key === "Enter") onOpen(task._id);
      }}
      role="button"
      tabIndex={0}
      className={cn(
        "rounded-xl bg-white p-3 text-left shadow-sm ring-1 ring-slate-200 transition-shadow hover:ring-indigo-300",
        draggable
          ? "cursor-grab touch-none active:cursor-grabbing"
          : "cursor-pointer",
        isDragging && "relative z-10 shadow-lg ring-indigo-400",
      )}
    >
      <p className="text-sm font-medium text-slate-900">{task.title}</p>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
          {task.description}
        </p>
      )}
      <div className="mt-3 flex items-center justify-between gap-2">
        {task.assignedTo ? (
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-slate-600">
            <Avatar name={getUserName(task.assignedTo)} size="sm" />
            <span className="truncate">{getUserName(task.assignedTo)}</span>
          </span>
        ) : (
          <span className="text-xs text-slate-400">Unassigned</span>
        )}
        {task.attachments?.length > 0 && (
          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Paperclip className="size-3.5" />
            {task.attachments.length}
          </span>
        )}
      </div>
    </div>
  );
}
