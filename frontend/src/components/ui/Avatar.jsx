import { cn, getInitials } from "../../lib/utils";

const COLORS = [
  "bg-indigo-100 text-indigo-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
];

const SIZES = {
  sm: "size-6 text-[10px]",
  md: "size-8 text-xs",
  lg: "size-12 text-sm",
};

export default function Avatar({ name = "", size = "md", className }) {
  const colorIndex =
    [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) %
    COLORS.length;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        COLORS[colorIndex],
        SIZES[size],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
