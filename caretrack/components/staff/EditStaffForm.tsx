"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Save, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import PhotoUpload from "@/components/children/PhotoUpload";
import { updateStaff } from "@/lib/firebase/staff";
import { uploadStaffPhoto } from "@/lib/firebase/storage";
import { StaffProfile } from "@/types";
import { cn } from "@/lib/utils";

// ─── Validation Schema ─────────────────────────────────────────────────────────

const editStaffSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  position: z
    .string()
    .min(2, "Position is required")
    .max(100, "Position is too long"),
  phone: z
    .string()
    .min(7, "Please enter a valid phone number")
    .max(20, "Phone number is too long")
    .regex(
      /^[+\d\s\-()]+$/,
      "Phone number can only contain digits, spaces, +, -, and ()"
    ),
  isActive: z.boolean(),
  notes: z.string().max(500, "Notes are too long").optional(),
});

type EditStaffFormValues = z.infer<typeof editStaffSchema>;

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
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </Label>
      {children}
      {hint && !error && (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-red-600 flex items-center gap-1">
          <AlertCircle className="w-3 h-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

interface EditStaffFormProps {
  staff: StaffProfile;
  onSave: (updatedStaff: StaffProfile) => void;
  onCancel: () => void;
}

export default function EditStaffForm({
  staff,
  onSave,
  onCancel,
}: EditStaffFormProps) {
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<EditStaffFormValues>({
    resolver: zodResolver(editStaffSchema),
    defaultValues: {
      name: staff.name,
      position: staff.position,
      phone: staff.phone,
      isActive: staff.isActive,
      notes: staff.notes || "",
    },
  });

  const onSubmit = async (data: EditStaffFormValues) => {
    setIsSubmitting(true);

    try {
      let photoURL = staff.photoURL || "";

      // Upload new photo if selected
      if (photoFile) {
        try {
          toast.loading("Uploading photo...", {
            id: "edit-staff-photo",
          });
          photoURL = await uploadStaffPhoto(
            photoFile,
            staff.id,
            (p) => setUploadProgress(p)
          );
          toast.dismiss("edit-staff-photo");
        } catch {
          toast.dismiss("edit-staff-photo");
          toast.warning(
            "Changes saved, but photo upload failed."
          );
        }
      }

      const updateData = { ...data, photoURL };
      await updateStaff(staff.id, updateData);

      const updatedStaff: StaffProfile = {
        ...staff,
        ...updateData,
        updatedAt: new Date().toISOString(),
      };

      toast.success(`${data.name}'s profile has been updated.`);
      onSave(updatedStaff);
    } catch (error) {
      const errorObj = error as Error;
      toast.error(
        errorObj.message || "Failed to update staff profile."
      );
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — photo */}
        <div className="lg:col-span-1">
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-700">
                Profile Photo
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <PhotoUpload
                value={staff.photoURL}
                onChange={(file) => setPhotoFile(file)}
                disabled={isSubmitting}
              />
              {/* Upload progress bar */}
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="mt-3">
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-violet-500 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-xs text-center text-muted-foreground mt-1">
                    {uploadProgress}%
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right — form fields */}
        <div className="lg:col-span-2 space-y-6">
          {/* Staff information */}
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-700">
                Staff Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              {/* Name */}
              <FormField
                label="Full Name"
                required
                error={errors.name?.message}
              >
                <Input
                  disabled={isSubmitting}
                  className={cn(
                    "h-10",
                    errors.name && "border-red-400"
                  )}
                  {...register("name")}
                />
              </FormField>

              {/* Position */}
              <FormField
                label="Position / Job Title"
                required
                error={errors.position?.message}
              >
                <Input
                  disabled={isSubmitting}
                  className={cn(
                    "h-10",
                    errors.position && "border-red-400"
                  )}
                  {...register("position")}
                />
              </FormField>

              {/* Phone */}
              <FormField
                label="Phone Number"
                required
                error={errors.phone?.message}
              >
                <Input
                  type="tel"
                  disabled={isSubmitting}
                  className={cn(
                    "h-10",
                    errors.phone && "border-red-400"
                  )}
                  {...register("phone")}
                />
              </FormField>

              {/* Status */}
              <FormField
                label="Employment Status"
                required
              >
                <Select
                  defaultValue={staff.isActive ? "true" : "false"}
                  onValueChange={(val) =>
                    setValue("isActive", val === "true", {
                      shouldValidate: true,
                    })
                  }
                  disabled={isSubmitting}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-700">
                Additional Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <FormField
                label="Notes"
                error={errors.notes?.message}
              >
                <Textarea
                  rows={3}
                  disabled={isSubmitting}
                  className="resize-none"
                  {...register("notes")}
                />
              </FormField>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Form actions */}
      <div className="flex items-center justify-end gap-3 pt-2 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-violet-600 hover:bg-violet-700 text-white min-w-[140px]"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              Save Changes
            </div>
          )}
        </Button>
      </div>
    </form>
  );
}
