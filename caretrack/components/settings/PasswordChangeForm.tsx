"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Lock, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const passwordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirmPassword: z
      .string()
      .min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

interface PasswordChangeFormProps {
  onChangePassword: (
    current: string,
    newPass: string
  ) => Promise<boolean>;
  saving: boolean;
  error: string | null;
}

export default function PasswordChangeForm({
  onChangePassword,
  saving,
  error,
}: PasswordChangeFormProps) {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: PasswordFormValues) => {
    setSuccess(false);
    const ok = await onChangePassword(
      values.currentPassword,
      values.newPassword
    );
    if (ok) {
      setSuccess(true);
      form.reset();
      toast.success("Password changed successfully!");
      setTimeout(() => setSuccess(false), 4000);
    } else if (error) {
      toast.error(error);
    }
  };

  const PasswordInput = ({
    fieldName,
    label,
    show,
    onToggle,
    placeholder,
  }: {
    fieldName: "currentPassword" | "newPassword" | "confirmPassword";
    label: string;
    show: boolean;
    onToggle: () => void;
    placeholder: string;
  }) => (
    <FormField
      control={form.control}
      name={fieldName}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-sm font-medium text-gray-700">
            {label}
          </FormLabel>
          <FormControl>
            <div className="relative">
              <Input
                {...field}
                type={show ? "text" : "password"}
                placeholder={placeholder}
                className="pr-10 h-10 text-sm border-gray-200 focus:border-brand-400 focus:ring-brand-400"
                disabled={saving}
              />
              <button
                type="button"
                onClick={onToggle}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-gray-700 transition-colors"
              >
                {show ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </FormControl>
          <FormMessage className="text-xs" />
        </FormItem>
      )}
    />
  );

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
          <Lock className="w-4 h-4 text-brand-500" />
          Change Password
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          Use a strong password with at least 8 characters, one uppercase letter, and one number.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-xs text-red-700">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <p className="text-xs text-emerald-800 font-medium">
              Password changed successfully!
            </p>
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
          >
            <PasswordInput
              fieldName="currentPassword"
              label="Current Password"
              show={showCurrent}
              onToggle={() => setShowCurrent((s) => !s)}
              placeholder="Enter current password"
            />
            <PasswordInput
              fieldName="newPassword"
              label="New Password"
              show={showNew}
              onToggle={() => setShowNew((s) => !s)}
              placeholder="Min. 8 characters"
            />
            <PasswordInput
              fieldName="confirmPassword"
              label="Confirm New Password"
              show={showConfirm}
              onToggle={() => setShowConfirm((s) => !s)}
              placeholder="Repeat new password"
            />

            <Button
              type="submit"
              disabled={saving}
              className="w-full h-10 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold"
            >
              {saving ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Updating Password...
                </div>
              ) : (
                "Update Password"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
