"use client";

import { useState, useEffect } from "react";
import {
  Save,
  Copy,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  Pencil,
  RotateCcw,
  Clock,
  Coins,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import AIProviderBadge from "./AIProviderBadge";
import { cn } from "@/lib/utils";

interface NarrativeDisplayProps {
  content: string;
  provider: string;
  model: string;
  tokens: { input: number; output: number; total: number };
  latencyMs: number;
  onSave: (finalContent: string) => Promise<boolean>;
  onRegenerate: () => void;
  saving: boolean;
  generating: boolean;
}

export default function NarrativeDisplay({
  content,
  provider,
  model,
  tokens,
  latencyMs,
  onSave,
  onRegenerate,
  saving,
  generating,
}: NarrativeDisplayProps) {
  const [editedContent, setEditedContent] = useState(content);
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setEditedContent(content);
    setIsEditing(false);
    setSaved(false);
  }, [content]);

  const hasEdits = editedContent.trim() !== content.trim();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editedContent);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy.");
    }
  };

  const handleSave = async () => {
    const ok = await onSave(editedContent);
    if (ok) {
      setSaved(true);
      toast.success("Progress summary saved to record!");
      setTimeout(() => setSaved(false), 3000);
    } else {
      toast.error("Failed to save summary.");
    }
  };

  const handleResetEdit = () => {
    setEditedContent(content);
    setIsEditing(false);
  };

  return (
    <Card className="border border-brand-200 shadow-sm bg-white">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-brand-600 flex items-center justify-center">
              <span className="text-white text-[10px] font-black">AI</span>
            </div>
            Generated Progress Summary
          </CardTitle>

          <AIProviderBadge provider={provider} model={model} />
        </div>

        {/* Performance & Token metadata */}
        <div className="flex items-center gap-3 flex-wrap text-[10px] text-muted-foreground mt-1">
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-gray-400" />
            <span>{(latencyMs / 1000).toFixed(1)}s</span>
          </div>
          <div className="flex items-center gap-1">
            <Coins className="w-3 h-3 text-gray-400" />
            <span>{tokens.total} tokens</span>
          </div>
          {hasEdits && (
            <Badge
              variant="outline"
              className="text-[9px] bg-amber-50 text-amber-700 border-amber-200"
            >
              Edited
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Disclaimer */}
        <div className="flex items-start gap-2 p-2.5 bg-amber-50 border border-amber-200 rounded-lg">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-[10px] text-amber-800 leading-relaxed">
            <strong>Review before saving.</strong> AI-generated content synthesizes
            timeline and educational records. Please verify accuracy before saving to the
            child&apos;s permanent record.
          </p>
        </div>

        {/* Main Text Content / Editor */}
        {isEditing ? (
          <div className="space-y-2">
            <Textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              className="text-sm leading-relaxed border-brand-300 focus:border-brand-500 min-h-[180px] resize-y"
              placeholder="Edit the progress note..."
            />
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetEdit}
                className="text-xs text-muted-foreground hover:text-gray-700 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Reset to AI original
              </button>
            </div>
          </div>
        ) : (
          <div
            className="text-sm leading-relaxed text-gray-800 whitespace-pre-wrap cursor-pointer p-3.5 bg-gray-50/80 rounded-lg border border-gray-100 hover:border-brand-200 transition-colors"
            onClick={() => setIsEditing(true)}
            title="Click to edit content"
          >
            {editedContent}
            <p className="text-[10px] text-brand-600 mt-2 font-medium flex items-center gap-1">
              <Pencil className="w-2.5 h-2.5" /> Click to edit note
            </p>
          </div>
        )}

        <Separator />

        {/* Action Controls */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing((e) => !e)}
              className="text-xs h-8 gap-1.5 border-gray-200"
            >
              <Pencil className="w-3.5 h-3.5" />
              {isEditing ? "Done Editing" : "Edit Note"}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="text-xs h-8 gap-1.5 border-gray-200"
            >
              {copied ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? "Copied" : "Copy Text"}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onRegenerate}
              disabled={generating || saving}
              className="text-xs h-8 gap-1.5 border-gray-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Regenerate
            </Button>
          </div>

          <Button
            size="sm"
            onClick={handleSave}
            disabled={saving || generating || saved}
            className={cn(
              "text-xs h-8 px-4 font-semibold gap-1.5 text-white",
              saved
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-brand-600 hover:bg-brand-700"
            )}
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Saving...
              </>
            ) : saved ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Saved to Record
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                Save to Record {hasEdits && "(Edited)"}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
