"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteChild } from "@/lib/firebase/children";
import { deleteFile } from "@/lib/firebase/storage";
import { Child } from "@/types";
import { ROUTES } from "@/constants";

interface DeleteChildDialogProps {
  child: Child;
}

export default function DeleteChildDialog({ child }: DeleteChildDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmName, setConfirmName] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const nameMatches =
    confirmName.trim().toLowerCase() === child.name.trim().toLowerCase();

  const handleDelete = async () => {
    if (!nameMatches) return;

    setIsDeleting(true);
    try {
      // Delete photo from Storage if exists
      if (child.photoURL) {
        try {
          // Extract path from URL if possible
          const url = new URL(child.photoURL);
          const pathMatch = url.pathname.match(/\/o\/(.+?)(\?|$)/);
          if (pathMatch) {
            const storagePath = decodeURIComponent(pathMatch[1]);
            await deleteFile(storagePath);
          }
        } catch {
          // Non-blocking — continue with Firestore deletion
        }
      }

      // Delete all legal documents from Storage
      if (child.legalDocuments?.length) {
        await Promise.allSettled(
          child.legalDocuments.map((doc) => deleteFile(doc.storagePath))
        );
      }

      // Delete Firestore document
      await deleteChild(child.id);

      toast.success(`${child.name}'s profile has been permanently deleted.`);
      router.push(ROUTES.CHILDREN);
    } catch (error) {
      const errorObj = error as Error;
      toast.error(errorObj.message || "Failed to delete child profile.");
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <AlertDialogTitle className="text-lg font-bold text-gray-900">
              Delete Child Profile
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-sm text-gray-600 leading-relaxed">
            This will permanently delete{" "}
            <span className="font-semibold text-gray-900">{child.name}</span>
            &apos;s profile, including all photos and legal documents. This action{" "}
            <span className="font-semibold text-red-600">cannot be undone</span>.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* Confirm by typing name */}
        <div className="my-2 space-y-2">
          <Label className="text-sm font-medium text-gray-700">
            Type{" "}
            <span className="font-bold text-gray-900">&quot;{child.name}&quot;</span>{" "}
            to confirm:
          </Label>
          <Input
            placeholder={child.name}
            value={confirmName}
            onChange={(e) => setConfirmName(e.target.value)}
            className={
              confirmName && !nameMatches
                ? "border-red-400 focus-visible:ring-red-400"
                : confirmName && nameMatches
                ? "border-emerald-400 focus-visible:ring-emerald-400"
                : ""
            }
            disabled={isDeleting}
          />
          {confirmName && !nameMatches && (
            <p className="text-xs text-red-600">
              Name does not match. Please type the exact name.
            </p>
          )}
          {confirmName && nameMatches && (
            <p className="text-xs text-emerald-600">✓ Name confirmed</p>
          )}
        </div>

        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel
            disabled={isDeleting}
            onClick={() => setConfirmName("")}
          >
            Cancel
          </AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={!nameMatches || isDeleting}
            className="bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Deleting...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                Delete Permanently
              </div>
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
