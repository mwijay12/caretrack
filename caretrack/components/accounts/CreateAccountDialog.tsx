"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  UserPlus,
  Loader2,
  Eye,
  EyeOff,
  AlertCircle,
  X,
  ShieldCheck,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createUserAccount } from "@/lib/api/admin";
import { UserProfile, UserRole } from "@/types";
import { cn } from "@/lib/utils";

// ─── Validation Schema ─────────────────────────────────────────────────────────

const createAccountSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain uppercase, lowercase, and a number"
    ),
  role: z.enum(["assistant", "social_worker", "manager"], {
    message: "Please select a role",
  }),
  phone: z.string().optional(),
});

type CreateAccountFormValues = z.infer<typeof createAccountSchema>;

// ─── FormField Wrapper ─────────────────────────────────────────────────────────

function FormField({
  label,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium text-gray-700">
        {label}
        {required && (
          <span className="text-red-500 ml-0.5">*</span>
        )}
      </Label>
      {children}
      {hint && !error && (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
          <AlertCircle className="w-3 h-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

interface CreateAccountDialogProps {
  onAccountCreated: (newUser: UserProfile) => void;
}

export default function CreateAccountDialog({
  onAccountCreated,
}: CreateAccountDialogProps) {
  const [open, setOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<CreateAccountFormValues>({
    resolver: zodResolver(createAccountSchema),
    defaultValues: {
      role: "assistant",
    },
  });

  const selectedRole = watch("role");

  const handleClose = () => {
    if (!isSubmitting) {
      setOpen(false);
      setApiError(null);
      reset();
      setShowPassword(false);
    }
  };

  const onSubmit = async (data: CreateAccountFormValues) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const result = await createUserAccount({
        email: data.email,
        password: data.password,
        name: data.name,
        role: data.role as UserRole,
        phone: data.phone || "",
      });

      if (!result.success) {
        setApiError(result.error || "Failed to create account.");
        setIsSubmitting(false);
        return;
      }

      // Build the new user profile for immediate UI update
      const newUser: UserProfile = {
        uid: result.uid || "",
        email: data.email,
        name: data.name,
        role: data.role as UserRole,
        phone: data.phone || "",
        photoURL: "",
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      toast.success(
        `Account created for ${data.name}. They can now log in with their email and password.`
      );

      onAccountCreated(newUser);
      handleClose();
    } catch (error) {
      const errorObj = error as Error;
      setApiError(
        errorObj.message || "An unexpected error occurred."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogTrigger asChild>
        <Button
          className="bg-violet-600 hover:bg-violet-700 text-white"
          size="sm"
          onClick={() => setOpen(true)}
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Create Account
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-[95vw] sm:max-w-xl md:max-w-2xl max-h-[90vh] overflow-y-auto" onPointerDownOutside={handleClose}>
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <DialogTitle className="text-lg sm:text-xl font-bold text-gray-900">
                Create New Account
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                The new user will be able to log in immediately with their credentials.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 mt-2"
        >
          {/* API-level error */}
          {apiError && (
            <div className="flex items-start gap-2.5 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <p className="text-sm text-red-700">{apiError}</p>
            </div>
          )}

          {/* Form grid layout: 2 cols on PC, 1 col on Mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <FormField
              label="Full Name"
              required
              error={errors.name?.message}
            >
              <Input
                placeholder="e.g. Jane Smith"
                disabled={isSubmitting}
                className={cn(
                  "h-10",
                  errors.name && "border-red-400"
                )}
                {...register("name")}
              />
            </FormField>

            {/* Email Address */}
            <FormField
              label="Email Address"
              required
              error={errors.email?.message}
            >
              <Input
                type="email"
                placeholder="jane@caretrack.com"
                disabled={isSubmitting}
                className={cn(
                  "h-10",
                  errors.email && "border-red-400"
                )}
                {...register("email")}
              />
            </FormField>

            {/* Password */}
            <FormField
              label="Password"
              required
              error={errors.password?.message}
              hint="Min 8 chars, uppercase, lowercase & number"
            >
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Create strong password"
                  disabled={isSubmitting}
                  className={cn(
                    "h-10 pr-10",
                    errors.password && "border-red-400"
                  )}
                  {...register("password")}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </FormField>

            {/* Phone Number (Optional) */}
            <FormField
              label="Phone Number"
              error={errors.phone?.message}
              hint="Optional contact number"
            >
              <Input
                type="tel"
                placeholder="+255 700 000 000"
                disabled={isSubmitting}
                className="h-10"
                {...register("phone")}
              />
            </FormField>

            {/* System Role — Spans full width on sm */}
            <div className="sm:col-span-2">
              <FormField
                label="System Role"
                required
                error={errors.role?.message}
              >
                <Select
                  defaultValue="assistant"
                  onValueChange={(val) =>
                    setValue("role", val as Exclude<UserRole, "viewer">, {
                      shouldValidate: true,
                    })
                  }
                  disabled={isSubmitting}
                >
                  <SelectTrigger
                    className={cn(
                      "h-10",
                      errors.role && "border-red-400"
                    )}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="assistant">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-gray-400" />
                        Assistant — Read + Report fill only
                      </div>
                    </SelectItem>
                    <SelectItem value="social_worker">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-teal-600" />
                        Social Worker — Manage children, timeline & case reports
                      </div>
                    </SelectItem>
                    <SelectItem value="manager">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-violet-600" />
                        Manager — Full system access
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
            </div>

            {/* Role info callout banner — Spans full width */}
            <div
              className={cn(
                "sm:col-span-2 p-3.5 rounded-xl border text-xs leading-relaxed",
                selectedRole === "manager" && "bg-violet-50 border-violet-200 text-violet-800",
                selectedRole === "social_worker" && "bg-teal-50 border-teal-200 text-teal-800",
                selectedRole === "assistant" && "bg-gray-50 border-gray-200 text-gray-600"
              )}
            >
              {selectedRole === "manager" ? (
                <span>
                  <strong>Manager access:</strong> Full administrative control over
                  children, staff, accounts, and reports. Use with caution.
                </span>
              ) : selectedRole === "social_worker" ? (
                <span>
                  <strong>Social Worker access:</strong> Can register & edit children
                  profiles, add timeline case notes, update education & health records, and fill reports. Cannot delete records or manage accounts.
                </span>
              ) : (
                <span>
                  <strong>Assistant access:</strong> Can view children and staff
                  profiles, and fill/export reports. Cannot add, edit, or delete records.
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
              size="sm"
            >
              <X className="w-4 h-4 mr-1.5" />
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-violet-600 hover:bg-violet-700 text-white min-w-[140px]"
              size="sm"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  Create Account
                </div>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
