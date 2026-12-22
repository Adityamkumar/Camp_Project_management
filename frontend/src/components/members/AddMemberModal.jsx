import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import api, { getErrorMessage } from "../../lib/api";
import { ROLES, ROLE_OPTIONS } from "../../lib/constants";
import { getUserName } from "../../lib/utils";
import Button from "../ui/Button";
import Input, { Select } from "../ui/Input";
import Modal from "../ui/Modal";

const schema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .pipe(z.email("Email is invalid")),
  role: z.enum([ROLES.ADMIN, ROLES.PROJECT_ADMIN, ROLES.MEMBER]),
});

function AddMemberModalContent({ onClose, projectId }) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "", role: ROLES.MEMBER },
  });

  const mutation = useMutation({
    mutationFn: (values) => api.post(`/projects/${projectId}/members`, values),
    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: ["projects", projectId, "members"],
      });
      const addedMember = response.data.data.member;
      toast.success(`${getUserName(addedMember.user)} added to the project`);
      onClose();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <Modal
      open
      onClose={onClose}
      title="Add member"
      description="Invite an existing user to this project by their email address."
    >
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="space-y-4"
        noValidate
      >
        <Input
          label="Email"
          type="email"
          placeholder="teammate@example.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <Select label="Role" error={errors.role?.message} {...register("role")}>
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Add member
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function AddMemberModal({ open, onClose, projectId }) {
  if (!open) return null;

  return <AddMemberModalContent onClose={onClose} projectId={projectId} />;
}
