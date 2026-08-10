"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Loader2,
  UserX,
  UserCheck,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { setUserActiveStatus } from "@/lib/api/admin";
import { UserProfile } from "@/types";

interface DeactivateAccountDialogProps {
  user: UserProfile;
  open: boolean;
  onClose: () => void;
  onStatusChanged: (uid: string, isActive: boolean) => void;
}

export default function DeactivateAccountDialog({
  user,
  open,
  onClose,
  onStatusChanged,
}: DeactivateAccountDialogProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  // Deactivating = setting disabled=true, Activating = disabled=false
  const isDeactivating = user.isActive;

  const handleConfirm = async () => {
    setIsProcessing(true);
    try {
      // disabled=true means deactivate, disabled=false means activate
      const result = await setUserActiveStatus(
        user.uid,
        isDeactivating // if currently active, we're disabling them
      );

      if (!result.success) {
        toast.error(
          result.error || "Failed to update account status."
        );
        setIsProcessing(false);
        return;
      }

      const newStatus = !user.isActive;
      toast.success(
        `${user.name}'s account has been ${
          newStatus ? "reactivated" : "deactivated"
        }.`
      );

      onStatusChanged(user.uid, newStatus);
      onClose();
    } catch (error) {
      const errorObj = error as Error;
      toast.error(
        errorObj.message || "Failed to update account status."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                isDeactivating
                  ? "bg-red-100"
                  : "bg-emerald-100"
              }`}
            >
              {isDeactivating ? (
                <UserX className="w-5 h-5 text-red-600" />
              ) : (
                <UserCheck className="w-5 h-5 text-emerald-600" />
              )}
            </div>
            <AlertDialogTitle className="text-lg font-bold text-gray-900">
              {isDeactivating
                ? "Deactivate Account"
                : "Reactivate Account"}
            </AlertDialogTitle>
          </div>

          <AlertDialogDescription className="text-sm text-gray-600 leading-relaxed">
            {isDeactivating ? (
              <>
                Deactivating{" "}
                <span className="font-semibold text-gray-900">
                  {user.name}
                </span>
                &apos;s account will immediately prevent them from
                logging in. Their data will be preserved and the
                account can be reactivated at any time.
              </>
            ) : (
              <>
                Reactivating{" "}
                <span className="font-semibold text-gray-900">
                  {user.name}
                </span>
                &apos;s account will restore their login access with
                their existing role and permissions.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="gap-2 mt-2">
          <AlertDialogCancel
            disabled={isProcessing}
            onClick={onClose}
          >
            Cancel
          </AlertDialogCancel>
          <Button
            onClick={handleConfirm}
            disabled={isProcessing}
            className={
              isDeactivating
                ? "bg-red-600 hover:bg-red-700 text-white"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                {isDeactivating
                  ? "Deactivating..."
                  : "Reactivating..."}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {isDeactivating ? (
                  <UserX className="w-4 h-4" />
                ) : (
                  <UserCheck className="w-4 h-4" />
                )}
                {isDeactivating
                  ? "Deactivate Account"
                  : "Reactivate Account"}
              </div>
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
