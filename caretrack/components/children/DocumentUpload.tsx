"use client";

import { useRef, useState } from "react";
import { Upload, FileText, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { uploadLegalDocument } from "@/lib/firebase/storage";
import { addLegalDocument } from "@/lib/firebase/children";
import { useAuthContext } from "@/context/AuthContext";
import { LegalDocument } from "@/types";

interface DocumentUploadProps {
  childId: string;
  onDocumentAdded: (doc: LegalDocument) => void;
  disabled?: boolean;
}

export default function DocumentUpload({
  childId,
  onDocumentAdded,
  disabled = false,
}: DocumentUploadProps) {
  const { user } = useAuthContext();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile || !user) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      toast.loading("Uploading document...", { id: "doc-upload" });

      const result = await uploadLegalDocument(
        selectedFile,
        childId,
        (progress) => setUploadProgress(progress)
      );

      const legalDoc: LegalDocument = {
        name: result.name,
        url: result.url,
        storagePath: result.storagePath,
        fileType: result.fileType,
        uploadedAt: new Date().toISOString(),
        uploadedBy: user.uid,
      };

      await addLegalDocument(childId, legalDoc);

      toast.dismiss("doc-upload");
      toast.success(`"${result.name}" uploaded successfully.`);

      onDocumentAdded(legalDoc);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      const errorObj = error as Error;
      toast.dismiss("doc-upload");
      toast.error(errorObj.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-3">
      {/* File selection area */}
      <div
        className={`
          border-2 border-dashed rounded-lg p-4 text-center transition-colors
          ${disabled || uploading
            ? "border-gray-200 bg-gray-50 cursor-not-allowed opacity-60"
            : "border-brand-200 bg-brand-50 hover:border-brand-400 cursor-pointer"
          }
        `}
        onClick={() =>
          !disabled && !uploading && fileInputRef.current?.click()
        }
      >
        <Upload className="w-6 h-6 text-brand-400 mx-auto mb-2" />
        <p className="text-sm font-medium text-gray-700">
          {selectedFile ? selectedFile.name : "Click to select a document"}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          PDF, DOC, DOCX, JPG, PNG — Max 10MB
        </p>
      </div>

      {/* Selected file preview */}
      {selectedFile && !uploading && (
        <div className="flex items-center gap-2 p-2.5 bg-white border rounded-lg">
          <FileText className="w-4 h-4 text-brand-500 shrink-0" />
          <span className="text-sm text-gray-700 flex-1 truncate">
            {selectedFile.name}
          </span>
          <span className="text-xs text-muted-foreground shrink-0">
            {(selectedFile.size / 1024 / 1024).toFixed(1)} MB
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleClearFile();
            }}
            className="text-gray-400 hover:text-red-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Upload progress */}
      {uploading && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Uploading...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-500 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Upload button */}
      {selectedFile && (
        <Button
          type="button"
          onClick={handleUpload}
          disabled={uploading || disabled}
          className="w-full bg-brand-600 hover:bg-brand-700 text-white"
          size="sm"
        >
          {uploading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading {uploadProgress}%
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Upload Document
            </div>
          )}
        </Button>
      )}

      {/* Hidden input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        className="hidden"
        onChange={handleFileSelect}
        disabled={disabled || uploading}
      />
    </div>
  );
}
