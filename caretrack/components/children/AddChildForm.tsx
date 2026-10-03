"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Save, X, AlertCircle, BookOpen } from "lucide-react";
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
import PhotoUpload from "./PhotoUpload";
import { createChild, updateChild } from "@/lib/firebase/children";
import { uploadChildPhoto } from "@/lib/firebase/storage";
import { useAuthContext } from "@/context/AuthContext";
import { useOfflineWrite } from "@/hooks/useOfflineWrite";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import { stripHtml } from "@/lib/utils/sanitizer";

// ─── Validation Schema ─────────────────────────────────────────────────────────

const addChildSchema = z.object({
  fullName: z
    .string()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Name is too long"),
  dob: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["male", "female", "other"]),
  admissionDate: z.string().min(1, "Admission date is required"),
  educationLevel: z.string().min(2, "Education level is required").max(100),
  birthPlace: z.string().max(150, "Birth place is too long").optional(),
  familyBackground: z.string().max(3000, "Background is too long").optional(),
  lifeStory: z.string().max(5000, "Life story is too long").optional(),
  healthInfo: z.string().max(1000, "Health information is too long").optional(),
  notes: z.string().max(1000, "Notes are too long").optional(),
});

type AddChildFormValues = z.infer<typeof addChildSchema>;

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

export default function AddChildForm() {
  const router = useRouter();
  const { user } = useAuthContext();

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AddChildFormValues>({
    resolver: zodResolver(addChildSchema),
    defaultValues: {
      gender: "male",
      admissionDate: new Date().toISOString().split("T")[0],
    },
  });

  const { executeWrite } = useOfflineWrite();

  const onSubmit = async (data: AddChildFormValues) => {
    if (!user) {
      toast.error("You must be logged in to add a child.");
      return;
    }

    setIsSubmitting(true);

    try {
      const now = new Date().toISOString();
      const sanitizedName = stripHtml(data.fullName);
      const sanitizedEdu = stripHtml(data.educationLevel);
      const sanitizedBirthPlace = stripHtml(data.birthPlace || "");
      const sanitizedFamily = stripHtml(data.familyBackground || "");
      const sanitizedStory = stripHtml(data.lifeStory || "");
      const sanitizedHealth = stripHtml(data.healthInfo || "");
      const sanitizedNotes = stripHtml(data.notes || "");

      const payload = {
        name: sanitizedName,
        fullName: sanitizedName,
        dob: data.dob,
        gender: data.gender,
        admissionDate: data.admissionDate,
        educationLevel: sanitizedEdu,
        birthPlace: sanitizedBirthPlace,
        familyBackground: sanitizedFamily,
        lifeStory: sanitizedStory,
        healthInfo: sanitizedHealth,
        healthNotes: sanitizedHealth,
        notes: sanitizedNotes,
        status: "active" as const,
        createdAt: now,
        updatedAt: now,
        createdBy: user.uid,
        photoURL: "",
      };

      const writeResult = await executeWrite(
        async () => {
          const childId = await createChild(payload);
          if (photoFile) {
            try {
              toast.loading("Uploading photo...", { id: "child-photo-upload" });
              const photoURL = await uploadChildPhoto(
                photoFile,
                childId,
                (progress) => setUploadProgress(progress)
              );
              toast.dismiss("child-photo-upload");
              await updateChild(childId, { photoURL });
            } catch {
              toast.dismiss("child-photo-upload");
              toast.warning(
                "Child profile created, but photo upload failed. You can add a photo later."
              );
            }
          }
          return childId;
        },
        {
          type: "ADD_CHILD",
          collectionPath: "children",
          data: payload,
          entityName: sanitizedName,
        }
      );

      if (writeResult.queued) {
        router.push(ROUTES.CHILDREN);
        return;
      }

      if (!writeResult.success) {
        toast.error(writeResult.error || "Failed to create child profile.");
        return;
      }

      toast.success(`${data.fullName}'s profile has been created successfully.`);
      router.push(`${ROUTES.CHILDREN}/${writeResult.result}`);
    } catch (error) {
      const errorObj = error as Error;
      toast.error(errorObj.message || "Failed to create child profile.");
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Photo */}
        <div className="lg:col-span-1">
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-700">
                Child Photo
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
                      className="h-full bg-brand-500 rounded-full transition-all duration-300"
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

        {/* Right — Form Fields */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-700">
                Personal & Admission Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              {/* Full Name */}
              <FormField
                label="Full Name"
                required
                error={errors.fullName?.message}
              >
                <Input
                  placeholder="e.g. Samuel K. Jackson"
                  disabled={isSubmitting}
                  className={cn("h-10", errors.fullName && "border-red-400")}
                  {...register("fullName")}
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Date of Birth */}
                <FormField
                  label="Date of Birth"
                  required
                  error={errors.dob?.message}
                >
                  <Input
                    type="date"
                    disabled={isSubmitting}
                    className={cn("h-10", errors.dob && "border-red-400")}
                    {...register("dob")}
                  />
                </FormField>

                {/* Gender */}
                <FormField label="Gender" required>
                  <Select
                    defaultValue="male"
                    onValueChange={(val: "male" | "female" | "other") =>
                      setValue("gender", val, { shouldValidate: true })
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Admission Date */}
                <FormField
                  label="Admission Date"
                  required
                  error={errors.admissionDate?.message}
                >
                  <Input
                    type="date"
                    disabled={isSubmitting}
                    className={cn("h-10", errors.admissionDate && "border-red-400")}
                    {...register("admissionDate")}
                  />
                </FormField>

                {/* Education Level */}
                <FormField
                  label="Education Level"
                  required
                  error={errors.educationLevel?.message}
                >
                  <Input
                    placeholder="e.g. Grade 4, Primary 3, Nursery"
                    disabled={isSubmitting}
                    className={cn("h-10", errors.educationLevel && "border-red-400")}
                    {...register("educationLevel")}
                  />
                </FormField>
              </div>

              {/* Birth Place */}
              <FormField
                label="Birthplace (Alizaliwa Wapi)"
                error={errors.birthPlace?.message}
                hint="Hospital, village, ward, district or region where child was born"
              >
                <Input
                  placeholder="e.g. Amana Hospital, Ilala, Dar es Salaam / Mbeya"
                  disabled={isSubmitting}
                  className="h-10"
                  {...register("birthPlace")}
                />
              </FormField>

              {/* Health Information */}
              <FormField
                label="Health & Medical Overview"
                error={errors.healthInfo?.message}
                hint="Allergies, chronic conditions, required medications, etc."
              >
                <Textarea
                  placeholder="e.g. Asthma, allergic to peanuts, fully vaccinated..."
                  rows={2}
                  disabled={isSubmitting}
                  className="resize-none"
                  {...register("healthInfo")}
                />
              </FormField>
            </CardContent>
          </Card>

          {/* Child Story & Background Card */}
          <Card className="border shadow-sm border-l-4 border-l-amber-500">
            <CardHeader className="pb-3 bg-amber-50/40">
              <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" /> Child Story &amp; Family Narrative (Hadithi ya Mtoto)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <FormField
                label="Family & Origin Background"
                error={errors.familyBackground?.message}
                hint="Family circumstance, living situation, parents/relatives background before center admission."
              >
                <Textarea
                  placeholder="Detailed background of the child's family and reasons for center admission..."
                  rows={3}
                  disabled={isSubmitting}
                  className="resize-none"
                  {...register("familyBackground")}
                />
              </FormField>

              <FormField
                label="Structured Life Story & Aspirations"
                error={errors.lifeStory?.message}
                hint="Narrate the child's life journey, strengths, talents, personality, milestones, and dreams."
              >
                <Textarea
                  placeholder="The child's journey, milestones, favorite hobbies, character strengths, dreams..."
                  rows={4}
                  disabled={isSubmitting}
                  className="resize-none"
                  {...register("lifeStory")}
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
          onClick={() => router.push(ROUTES.CHILDREN)}
          disabled={isSubmitting}
        >
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-brand-600 hover:bg-brand-700 text-white min-w-[160px]"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              Register Child
            </div>
          )}
        </Button>
      </div>
    </form>
  );
}
