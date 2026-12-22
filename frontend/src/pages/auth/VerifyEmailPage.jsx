import { CheckCircle2, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../lib/api";
import Spinner from "../../components/ui/Spinner";

export default function VerifyEmailPage() {
  const { token } = useParams();
  const [status, setStatus] = useState({ state: "loading", message: "" });
  const attempted = useRef(false);

  useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;

    const verify = async () => {
      try {
        await api.get(`/auth/verify-email/${token}`);
        setStatus({
          state: "success",
          message: "Your email has been verified successfully.",
        });
      } catch (error) {
        setStatus({ state: "error", message: getErrorMessage(error) });
      }
    };

    verify();
  }, [token]);

  return (
    <div className="text-center">
      {status.state === "loading" && (
        <>
          <Spinner className="mx-auto size-8" />
          <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
            Verifying your email
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Please wait while we verify your email address.
          </p>
        </>
      )}

      {status.state === "success" && (
        <>
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="size-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Email verified
          </h1>
          <p className="mt-2 text-sm text-slate-500">{status.message}</p>
          <Link
            to="/login"
            className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500"
          >
            Go to sign in
          </Link>
        </>
      )}

      {status.state === "error" && (
        <>
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <XCircle className="size-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Verification failed
          </h1>
          <p className="mt-2 text-sm text-slate-500">{status.message}</p>
          <p className="mt-4 text-sm text-slate-500">
            You can request a new link from{" "}
            <Link
              to="/login"
              className="font-medium text-indigo-600 hover:text-indigo-500"
            >
              sign in
            </Link>{" "}
            once logged in.
          </p>
        </>
      )}
    </div>
  );
}
