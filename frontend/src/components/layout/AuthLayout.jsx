import { CheckCircle2, Tent } from "lucide-react";
import { Outlet } from "react-router-dom";

const HIGHLIGHTS = [
  "Organize projects, tasks and subtasks in one place",
  "Collaborate with role-based team access",
  "Attach files and keep notes alongside your work",
];

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 size-96 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-500 text-white">
            <Tent className="size-5" />
          </span>
          <span className="text-lg font-bold tracking-tight">Project Camp</span>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            Plan, track and ship your projects with your team.
          </h1>
          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm text-slate-300"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-indigo-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">
          © {new Date().getFullYear()} Project Camp. All rights reserved.
        </p>
      </div>

      <div className="flex w-full items-center justify-center px-4 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Tent className="size-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Project Camp
            </span>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
