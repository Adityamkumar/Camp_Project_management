import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserPlus, UserX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import api, { getErrorMessage } from "../../lib/api";
import { ROLE_META, ROLE_OPTIONS, canManageMembers } from "../../lib/constants";
import { getUserName } from "../../lib/utils";
import { useAuthStore } from "../../store/auth.store";
import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";
import { Select } from "../ui/Input";
import Spinner from "../ui/Spinner";
import AddMemberModal from "./AddMemberModal";

export default function MembersTab({ projectId, role, members, isLoading }) {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);
  const membersKey = ["projects", projectId, "members"];
  const [addOpen, setAddOpen] = useState(false);
  const [removingMember, setRemovingMember] = useState(null);

  const roleMutation = useMutation({
    mutationFn: ({ userId, role: newRole }) =>
      api.put(`/projects/${projectId}/members/${userId}`, { role: newRole }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: membersKey });
      toast.success("Member role updated");
    },
    onError: (mutationError) => {
      queryClient.invalidateQueries({ queryKey: membersKey });
      toast.error(getErrorMessage(mutationError));
    },
  });

  const removeMutation = useMutation({
    mutationFn: (userId) =>
      api.delete(`/projects/${projectId}/members/${userId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: membersKey });
      toast.success("Member removed");
      setRemovingMember(null);
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const editable = canManageMembers(role);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {members.length} {members.length === 1 ? "member" : "members"} in this
          project
        </p>
        {editable && (
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <UserPlus className="size-4" /> Add member
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner className="size-6" />
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-100">
            {members.map(({ user, role: memberRole }) => {
              const isSelf = user._id === currentUser?._id;

              return (
                <li
                  key={user._id}
                  className="flex flex-wrap items-center gap-3 px-4 py-3.5"
                >
                  <Avatar name={getUserName(user)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {getUserName(user)}{" "}
                      {isSelf && (
                        <span className="font-normal text-slate-400">
                          (you)
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {user.email}
                    </p>
                  </div>

                  {editable ? (
                    <div className="flex items-center gap-1.5">
                      <Select
                        value={memberRole}
                        disabled={roleMutation.isPending}
                        onChange={(event) =>
                          roleMutation.mutate({
                            userId: user._id,
                            role: event.target.value,
                          })
                        }
                        className="w-36 text-xs"
                        aria-label={`Role for ${getUserName(user)}`}
                      >
                        {ROLE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                      <Button
                        variant="danger-ghost"
                        size="icon"
                        onClick={() =>
                          setRemovingMember({ user, role: memberRole })
                        }
                        title="Remove member"
                        aria-label="Remove member"
                      >
                        <UserX className="size-4" />
                      </Button>
                    </div>
                  ) : (
                    <Badge className={ROLE_META[memberRole]?.className}>
                      {ROLE_META[memberRole]?.label}
                    </Badge>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {editable && (
        <AddMemberModal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          projectId={projectId}
        />
      )}

      <ConfirmDialog
        open={removingMember !== null}
        onClose={() => setRemovingMember(null)}
        onConfirm={() => removeMutation.mutate(removingMember.user._id)}
        loading={removeMutation.isPending}
        title="Remove member?"
        description={
          removingMember
            ? `${getUserName(removingMember.user)} will lose access to this project.`
            : ""
        }
        confirmLabel="Remove"
      />
    </div>
  );
}
