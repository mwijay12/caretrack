"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Save, X, AlertCircle, FileText } from "lucide-react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PhotoUpload from "@/components/children/PhotoUpload";
import { createStaff, updateStaff } from "@/lib/firebase/staff";
import { uploadStaffPhoto } from "@/lib/firebase/storage";
import { useAuthContext } from "@/context/AuthContext";
import { useOfflineWrite } from "@/hooks/useOfflineWrite";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";

import { StaffType } from "@/types";

// ─── Validation Schema ─────────────────────────────────────────────────────────

const addStaffSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  position: z
    .string()
    .min(2, "Position is required")
    .max(100, "Position name is too long"),
  staffType: z.enum([
    "permanent",
    "contract",
    "volunteer",
    "intern",
    "field_worker",
    "part_time",
  ]),
  contractId: z.string().max(50).optional(),
  dutyStation: z.string().min(2, "Duty station is required").max(100),
  department: z.string().max(100).optional(),
  contractStartDate: z.string().optional(),
  contractEndDate: z.string().optional(),
  supervisor: z.string().max(100).optional(),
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

type AddStaffFormValues = z.infer<typeof addStaffSchema>;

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

// ─── Common staff positions for the hint list ──────────────────────────────────

const COMMON_POSITIONS = [
  "House Parent",
  "Social Worker",
  "Nurse",
  "Teacher",
  "Counselor",
  "Cook",
  "Security",
  "Administrator",
  "Driver",
  "Cleaner",
];

// ─── Component ─────────────────────────────────────────────────────────────────

export default function AddStaffForm() {
  const router = useRouter();
  const { user } = useAuthContext();

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPositionHints, setShowPositionHints] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AddStaffFormValues>({
    resolver: zodResolver(addStaffSchema),
    defaultValues: {
      staffType: "permanent",
      dutyStation: "Main Center - Block A",
      isActive: true,
      contractStartDate: new Date().toISOString().split("T")[0],
    },
  });

  const positionValue = watch("position");

  const { executeWrite } = useOfflineWrite();

  const onSubmit = async (data: AddStaffFormValues) => {
    if (!user) {
      toast.error("You must be logged in to add a staff member.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        ...data,
        fullName: data.name,
        createdBy: user.uid,
        photoURL: "",
      };

      const writeResult = await executeWrite(
        async () => {
          const staffId = await createStaff(payload);
          if (photoFile) {
            try {
              toast.loading("Uploading photo...", { id: "staff-photo-upload" });
              const photoURL = await uploadStaffPhoto(
                photoFile,
                staffId,
                (progress) => setUploadProgress(progress)
              );
              toast.dismiss("staff-photo-upload");
              await updateStaff(staffId, { photoURL });
            } catch {
              toast.dismiss("staff-photo-upload");
              toast.warning(
                "Staff profile saved, but photo upload failed. You can add a photo later."
              );
            }
          }
          return staffId;
        },
        {
          type: "ADD_STAFF",
          collectionPath: "staff",
          data: payload,
          entityName: data.name,
        }
      );

      if (writeResult.queued) {
        router.push(ROUTES.STAFF);
        return;
      }

      if (!writeResult.success) {
        toast.error(writeResult.error || "Failed to create staff profile.");
        return;
      }

      toast.success(`${data.name} has been added to the staff list.`);
      router.push(ROUTES.STAFF);
    } catch (error) {
      const errorObj = error as Error;
      toast.error(errorObj.message || "Failed to create staff profile.");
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
                onChange={(file) => setPhotoFile(file)}
                disabled={isSubmitting}
              />
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="mt-3">
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-violet-500 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-xs text-center text-muted-foreground mt-1">
                    Uploading... {uploadProgress}%
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right — form fields */}
        <div className="lg:col-span-2 space-y-6">
          {/* Staff Information card */}
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-700">
                Personal & Role Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Staff Type / Category */}
                <FormField
                  label="Staff Category / Type"
                  required
                  error={errors.staffType?.message}
                >
                  <Select
                    defaultValue="permanent"
                    onValueChange={(val: StaffType) =>
                      setValue("staffType", val, { shouldValidate: true })
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="permanent">Permanent Employee</SelectItem>
                      <SelectItem value="volunteer">Volunteer</SelectItem>
                      <SelectItem value="intern">Internship / Student</SelectItem>
                      <SelectItem value="field_worker">Field Worker</SelectItem>
                      <SelectItem value="contract">Fixed Term Contract</SelectItem>
                      <SelectItem value="part_time">Part-Time / Consultant</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>

                {/* Position */}
                <FormField
                  label="Position / Job Title"
                  required
                  error={errors.position?.message}
                  hint="Job title at the center"
                >
                  <div className="relative">
                    <Input
                      placeholder="e.g. Social Worker, Field Officer, Nurse"
                      disabled={isSubmitting}
                      className={cn(
                        "h-10",
                        errors.position && "border-red-400"
                      )}
                      {...register("position")}
                      onFocus={() => setShowPositionHints(true)}
                      onBlur={() =>
                        setTimeout(() => setShowPositionHints(false), 200)
                      }
                    />
                    {/* Position hints dropdown */}
                    {showPositionHints && !positionValue && (
                      <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-white border rounded-lg shadow-lg overflow-hidden">
                        <p className="text-xs text-muted-foreground px-3 py-2 border-b bg-gray-50">
                          Common positions — click to select
                        </p>
                        <div className="max-h-40 overflow-y-auto">
                          {COMMON_POSITIONS.map((pos) => (
                            <button
                              key={pos}
                              type="button"
                              className="w-full text-left px-3 py-2 text-sm hover:bg-violet-50 hover:text-violet-700 transition-colors"
                              onMouseDown={() => {
                                setValue("position", pos, {
                                  shouldValidate: true,
                                });
                                setShowPositionHints(false);
                              }}
                            >
                              {pos}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Phone */}
                <FormField
                  label="Phone Number"
                  required
                  error={errors.phone?.message}
                >
                  <Input
                    type="tel"
                    placeholder="e.g. +255 700 000 000"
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
                  error={errors.isActive ? "Status is required" : undefined}
                >
                  <Select
                    defaultValue="true"
                    onValueChange={(val) =>
                      setValue("isActive", val === "true", {
                        shouldValidate: true,
                      })
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Active</SelectItem>
                      <SelectItem value="false">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
              </div>
            </CardContent>
          </Card>

          {/* Employment Contract & Stationing Card */}
          <Card className="border shadow-sm border-l-4 border-l-violet-600">
            <CardHeader className="pb-3 bg-violet-50/40">
              <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <FileText className="w-4 h-4 text-violet-600" /> Employment Contract & Stationing (Mkataba wa Kazi & Kituo)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Duty Station / Location (Kituo cha Kazi)"
                  required
                  error={errors.dutyStation?.message}
                  hint="Where this person is stationed / deployed"
                >
                  <Input
                    placeholder="e.g. Main Center Block A / Outreach Zone 3 / Morogoro Field"
                    disabled={isSubmitting}
                    className="h-10"
                    {...register("dutyStation")}
                  />
                </FormField>

                <FormField
                  label="Contract ID / Number (Nambari ya Mkataba)"
                  error={errors.contractId?.message}
                  hint="Unique contract identifier"
                >
                  <Input
                    placeholder="e.g. CT-VOL-2026-004 / CT-PERM-012"
                    disabled={isSubmitting}
                    className="h-10 font-mono text-xs uppercase"
                    {...register("contractId")}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Department / Unit"
                  error={errors.department?.message}
                  hint="e.g. Social Welfare, Healthcare, Nutrition, Field Outreach"
                >
                  <Input
                    placeholder="e.g. Social Welfare & Child Protection"
                    disabled={isSubmitting}
                    className="h-10"
                    {...register("department")}
                  />
                </FormField>

                <FormField
                  label="Reporting Supervisor"
                  error={errors.supervisor?.message}
                >
                  <Input
                    placeholder="e.g. Fatma Salum / Center Director"
                    disabled={isSubmitting}
                    className="h-10"
                    {...register("supervisor")}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Contract Start Date"
                  error={errors.contractStartDate?.message}
                >
                  <Input
                    type="date"
                    disabled={isSubmitting}
                    className="h-10"
                    {...register("contractStartDate")}
                  />
                </FormField>

                <FormField
                  label="Contract End Date (if applicable)"
                  error={errors.contractEndDate?.message}
                >
                  <Input
                    type="date"
                    disabled={isSubmitting}
                    className="h-10"
                    {...register("contractEndDate")}
                  />
                </FormField>
              </div>
            </CardContent>
          </Card>

          {/* Notes card */}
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
                hint="Optional — any relevant notes about this staff member"
              >
                <Textarea
                  placeholder="Optional notes..."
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
          onClick={() => router.push(ROUTES.STAFF)}
          disabled={isSubmitting}
        >
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-violet-600 hover:bg-violet-700 text-white min-w-[160px]"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              Save Staff Profile
            </div>
          )}
        </Button>
      </div>
    </form>
  );
}
