"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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

const schema = z.object({
  admissionDate: z.string().min(1, "Admission date is required"),
  reason: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface ReAdmitChildModalProps {
  open: boolean;
  childName: string;
  onClose: () => void;
  onReAdmit: (data: {
    admissionDate: string;
    reason: string;
    notes: string;
    childName: string;
  }) => Promise<boolean>;
}

export default function ReAdmitChildModal({
  open,
  childName,
  onClose,
  onReAdmit,
}: ReAdmitChildModalProps) {
  const [saving, setSaving] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      admissionDate: new Date().toISOString().slice(0, 10),
      reason: "Re-admission to center care",
      notes: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    try {
      const ok = await onReAdmit({
        admissionDate: values.admissionDate,
        reason: values.reason || "",
        notes: values.notes || "",
        childName,
      });

      if (ok) {
        toast.success(`${childName} has been re-admitted.`);
        form.reset();
        onClose();
      } else {
        toast.error("Failed to process re-admission.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => !saving && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 text-emerald-600 mb-1">
            <RefreshCw className="w-5 h-5" />
            <DialogTitle className="text-base font-bold text-emerald-900">
              Re-Admit Child
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs">
            Re-activate {childName} and create a new admission timeline event.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <FormField
              control={form.control}
              name="admissionDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-gray-700">
                    Re-Admission Date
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
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-gray-700">
                    Reason for Re-admission
                  </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g. Returned from temporary placement" className="h-9 text-sm border-gray-200" />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-gray-700">
                    Additional Notes
                  </FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={2} placeholder="Re-admission details..." className="text-sm border-gray-200 resize-none" />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                {saving ? <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> : null}
                Confirm Re-Admission
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
