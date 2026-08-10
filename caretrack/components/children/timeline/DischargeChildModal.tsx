"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LogOut } from "lucide-react";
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
  dischargeDate: z.string().min(1, "Discharge date is required"),
  reason: z.string().min(2, "Reason is required"),
  destination: z.string().min(2, "Destination is required"),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface DischargeChildModalProps {
  open: boolean;
  childName: string;
  onClose: () => void;
  onDischarge: (data: {
    dischargeDate: string;
    reason: string;
    destination: string;
    notes: string;
  }) => Promise<boolean>;
}

export default function DischargeChildModal({
  open,
  childName,
  onClose,
  onDischarge,
}: DischargeChildModalProps) {
  const [saving, setSaving] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      dischargeDate: new Date().toISOString().slice(0, 10),
      reason: "",
      destination: "",
      notes: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    try {
      const ok = await onDischarge({
        dischargeDate: values.dischargeDate,
        reason: values.reason,
        destination: values.destination,
        notes: values.notes || "",
      });

      if (ok) {
        toast.success(`${childName} has been discharged.`);
        form.reset();
        onClose();
      } else {
        toast.error("Failed to process discharge.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => !saving && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 text-red-600 mb-1">
            <LogOut className="w-5 h-5" />
            <DialogTitle className="text-base font-bold text-red-900">
              Discharge Child Profile
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs">
            Formally discharge {childName} from active center records.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <FormField
              control={form.control}
              name="dischargeDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-gray-700">
                    Discharge Date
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
              name="destination"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-gray-700">
                    Destination / Care Provider
                  </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g. Biological Family, Adoptive Family, Foster Care" className="h-9 text-sm border-gray-200" />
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
                    Reason for Discharge
                  </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g. Age of majority, Family reunification" className="h-9 text-sm border-gray-200" />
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
                    <Textarea {...field} rows={2} placeholder="Case closure notes..." className="text-sm border-gray-200 resize-none" />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving} className="bg-red-600 hover:bg-red-700 text-white">
                {saving ? <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> : null}
                Confirm Discharge
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
