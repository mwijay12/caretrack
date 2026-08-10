"use client";

import { useState } from "react";
import {
  FileText,
  Download,
  Trash2,
  FileBadge,
  Loader2,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import DocumentUpload from "./DocumentUpload";
import { removeLegalDocument } from "@/lib/firebase/children";
import { deleteFile } from "@/lib/firebase/storage";
import { LegalDocument } from "@/types";
import { useRole } from "@/hooks/useRole";
import { formatDate } from "@/lib/utils";

interface LegalDocumentsProps {
  childId: string;
  documents: LegalDocument[];
  onDocumentsChange: (documents: LegalDocument[]) => void;
}

// File type icon color map
const fileTypeColor: Record<string, string> = {
  pdf: "text-red-500",
  doc: "text-blue-500",
  docx: "text-blue-500",
  jpg: "text-green-500",
  jpeg: "text-green-500",
  png: "text-green-500",
};

function DocDeleteDialog({
  doc,
  childId,
  onDeleted,
}: {
  doc: LegalDocument;
  childId: string;
  onDeleted: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      // Delete from Storage
      await deleteFile(doc.storagePath);
      // Remove from Firestore array
      await removeLegalDocument(childId, doc);
      toast.success(`"${doc.name}" has been removed.`);
      onDeleted();
      setOpen(false);
    } catch (error) {
      const errorObj = error as Error;
      toast.error(errorObj.message || "Failed to delete document.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-gray-400 hover:text-red-500 hover:bg-red-50"
        onClick={() => setOpen(true)}
        title="Delete document"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </Button>

      <AlertDialogContent className="max-w-sm">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Document</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete{" "}
            <span className="font-semibold">&quot;{doc.name}&quot;</span>? This cannot
            be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Delete"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function LegalDocuments({
  childId,
  documents,
  onDocumentsChange,
}: LegalDocumentsProps) {
  const { can } = useRole();
  const canUpload = can("children:upload_docs");
  const canDelete = can("children:delete_docs");

  const handleDocumentAdded = (newDoc: LegalDocument) => {
    onDocumentsChange([...documents, newDoc]);
  };

  const handleDocumentDeleted = (deletedDoc: LegalDocument) => {
    onDocumentsChange(
      documents.filter((d) => d.storagePath !== deletedDoc.storagePath)
    );
  };

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <FileBadge className="w-4 h-4 text-brand-500" />
            Legal Documents
            {documents.length > 0 && (
              <Badge
                variant="secondary"
                className="bg-brand-100 text-brand-700 text-xs ml-1"
              >
                {documents.length}
              </Badge>
            )}
          </CardTitle>
          {!canUpload && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Lock className="w-3 h-3" />
              <span>View only</span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-0 space-y-4">
        {/* Document list */}
        {documents.length === 0 ? (
          <div className="text-center py-6">
            <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              No documents uploaded yet
            </p>
            {!canUpload && (
              <p className="text-xs text-muted-foreground mt-1">
                Contact the manager to upload documents
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {documents.map((doc, index) => (
              <div
                key={`${doc.storagePath}-${index}`}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors"
              >
                {/* File icon */}
                <FileText
                  className={`w-5 h-5 shrink-0 ${
                    fileTypeColor[doc.fileType] || "text-gray-400"
                  }`}
                />

                {/* File info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {doc.name}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0 uppercase font-mono border-gray-200"
                    >
                      {doc.fileType}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(doc.uploadedAt)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  {/* Download button */}
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={doc.name}
                  >
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-gray-400 hover:text-brand-600 hover:bg-brand-50"
                      title="Download document"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </Button>
                  </a>

                  {/* Delete button — manager only */}
                  {canDelete && (
                    <DocDeleteDialog
                      doc={doc}
                      childId={childId}
                      onDeleted={() => handleDocumentDeleted(doc)}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload section — manager only */}
        {canUpload && (
          <div className="border-t pt-4">
            <p className="text-xs font-medium text-gray-600 mb-3">
              Upload New Document
            </p>
            <DocumentUpload
              childId={childId}
              onDocumentAdded={handleDocumentAdded}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
