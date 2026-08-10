"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EventType } from "@/types";
import { EVENT_TYPE_CONFIG } from "@/constants";

const schema = z.object({
  type: z.enum([
    "admission",
    "discharge",
    "transfer",
    "medical",
    "education",
    "legal",
    "note",
    "status_change",
  ]),
  title: z.string().min(2, "Title is required").max(100, "Title too long"),
  description: z.string().max(500, "Too long").optional(),
  eventDate: z.string().min(1, "Date is required"),
  metaDestination: z.string().max(100).optional(),
  metaReason: z.string().max(200).optional(),
  metaProvider: z.string().max(100).optional(),
  metaInstitution: z.string().max(100).optional(),
  metaReference: z.string().max(100).optional(),
});

type FormValues = z.infer<typeof schema>;

interface AddTimelineEventModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (
    input: Omit<
      import("@/lib/firebase/childTimeline").AddTimelineEventInput,
      "createdBy" | "createdByName"
    >
  ) => Promise<boolean>;
}

const EVENT_TYPES = Object.entries(EVENT_TYPE_CONFIG).map(([key, config]) => ({
  value: key as EventType,
  label: `${config.emoji} ${config.label}`,
}));

export default function AddTimelineEventModal({
  open,
  onClose,
  onAdd,
}: AddTimelineEventModalProps) {
  const [saving, setSaving] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "note",
      title: "",
      description: "",
      eventDate: new Date().toISOString().slice(0, 10),
      metaDestination: "",
      metaReason: "",
      metaProvider: "",
      metaInstitution: "",
      metaReference: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    try {
      const metadata: Record<string, string> = {};
      if (values.metaDestination) {
        if (values.type === "discharge") metadata.dischargeDestination = values.metaDestination;
        if (values.type === "transfer") metadata.transferDestination = values.metaDestination;
      }
      if (values.metaReason) {
        if (values.type === "discharge") metadata.dischargeReason = values.metaReason;
        if (values.type === "transfer") metadata.transferReason = values.metaReason;
      }
      if (values.metaProvider) metadata.medicalProvider = values.metaProvider;
      if (values.metaInstitution) metadata.educationInstitution = values.metaInstitution;
      if (values.metaReference) metadata.legalReference = values.metaReference;

      const ok = await onAdd({
        type: values.type as EventType,
        title: values.title,
        description: values.description || "",
        eventDate: values.eventDate,
        metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
      });

      if (ok) {
        toast.success("Timeline event added!");
        form.reset();
        onClose();
      } else {
        toast.error("Failed to add event.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => !saving && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base font-bold">
            Add Timeline Event
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-gray-700">
                    Event Type
                  </FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-9 text-sm border-gray-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EVENT_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value} className="text-sm">
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-gray-700">
                    Event Title
                  </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g. Annual Health Checkup" className="h-9 text-sm border-gray-200" />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="eventDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-gray-700">
                    Event Date
                  </FormLabel>
                  <FormControl>
                    <Input {...field} type="date" className="h-9 text-sm border-gray-200" />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-gray-700">
                    Description / Notes
                  </FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} placeholder="Add details..." className="text-sm border-gray-200 resize-none" />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving} className="bg-brand-600 hover:bg-brand-700 text-white">
                {saving ? <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> : null}
                Save Event
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
