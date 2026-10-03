"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  User,
  Mail,
  Phone,
  Shield,
  Clock,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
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
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import PasswordChangeForm from "./PasswordChangeForm";
import { useAuthContext } from "@/context/AuthContext";
import { useProfileSettings } from "@/hooks/useProfileSettings";
import { cn } from "@/lib/utils";

const profileSchema = z.object({
  displayName: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name too long"),
  phone: z
    .string()
    .max(20, "Phone number too long")
    .optional()
    .or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function RoleBadge({ role }: { role: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs font-semibold capitalize",
        role === "manager"
          ? "bg-brand-100 text-brand-700 border-brand-200"
          : "bg-gray-100 text-gray-600 border-gray-200"
      )}
    >
      <Shield className="w-3 h-3 mr-1" />
      {role}
    </Badge>
  );
}

export default function ProfileTab() {
  const { user, role } = useAuthContext();
  const {
    displayName,
    phone,
    loading,
    saving,
    passwordSaving,
    error,
    updateProfile,
    changePassword,
  } = useProfileSettings();

  const [saveSuccess, setSaveSuccess] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: "",
      phone: "",
    },
  });

  useEffect(() => {
    if (!loading) {
      form.reset({
        displayName: displayName || "",
        phone: phone || "",
      });
    }
  }, [loading, displayName, phone, form]);

  const onSubmit = async (values: ProfileFormValues) => {
    setSaveSuccess(false);
    const ok = await updateProfile({
      displayName: values.displayName,
      phone: values.phone || "",
    });
    if (ok) {
      setSaveSuccess(true);
      toast.success("Profile updated successfully!");
      setTimeout(() => setSaveSuccess(false), 3000);
    } else if (error) {
      toast.error(error);
    }
  };

  const lastLogin = user?.metadata.lastSignInTime
    ? (() => {
        try {
          return format(
            new Date(user.metadata.lastSignInTime),
            "dd MMM yyyy 'at' HH:mm"
          );
        } catch {
          return user.metadata.lastSignInTime;
        }
      })()
    : "Unknown";

  if (loading) {
    return (
      <div className="space-y-6 w-full max-w-5xl">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 bg-gray-100 rounded-xl animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full max-w-5xl">
      {/* Identity card */}
      <Card className="border shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-5">
            <Avatar className="w-16 h-16 border-2 border-brand-200 shrink-0">
              <AvatarFallback className="bg-brand-100 text-brand-700 text-xl font-bold">
                {getInitials(displayName || user?.email || "?")}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-gray-900 truncate">
                {displayName || "No name set"}
              </h2>
              <p className="text-sm text-muted-foreground truncate">
                {user?.email}
              </p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <RoleBadge role={role || "assistant"} />
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  <span>Last login: {lastLogin}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Form */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <User className="w-4 h-4 text-brand-500" />
            Personal Information
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Update your name and contact details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && !saving && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-700">{error}</p>
            </div>
          )}

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="displayName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      Full Name
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          {...field}
                          placeholder="Your full name"
                          className="pl-10 h-10 text-sm border-gray-200 focus:border-brand-400"
                          disabled={saving}
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-gray-400" />
                  Email Address
                  <Badge
                    variant="outline"
                    className="text-[10px] text-gray-500 border-gray-200 ml-1"
                  >
                    Read-only
                  </Badge>
                </label>
                <Input
                  value={user?.email || ""}
                  disabled
                  className="h-10 text-sm bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed"
                />
                <p className="text-xs text-muted-foreground">
                  Email cannot be changed. Contact your administrator.
                </p>
              </div>

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      Phone Number{" "}
                      <span className="text-muted-foreground font-normal">
                        (optional)
                      </span>
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          {...field}
                          placeholder="+1 234 567 8900"
                          className="pl-10 h-10 text-sm border-gray-200 focus:border-brand-400"
                          disabled={saving}
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <div className="flex items-center gap-3 pt-1">
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold h-10 px-6"
                >
                  {saving ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </div>
                  ) : saveSuccess ? (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Saved!
                    </div>
                  ) : (
                    "Save Changes"
                  )}
                </Button>

                {form.formState.isDirty && !saving && (
                  <button
                    type="button"
                    onClick={() =>
                      form.reset({
                        displayName,
                        phone: phone || "",
                      })
                    }
                    className="text-xs text-muted-foreground hover:text-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <PasswordChangeForm
        onChangePassword={changePassword}
        saving={passwordSaving}
        error={error?.includes("password") ? error : null}
      />
    </div>
  );
}
