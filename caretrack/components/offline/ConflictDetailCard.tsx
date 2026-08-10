"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Shield,
  Laptop,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  QueuedOperation,
  OPERATION_CONFIG,
} from "@/lib/offline/queuedOperations";

interface ConflictDetailCardProps {
  operation: QueuedOperation;
  onResolve: (
    op: QueuedOperation,
    resolution: "overwrite" | "discard"
  ) => void;
  resolving?: boolean;
}

const DISPLAY_FIELDS: Record<string, string> = {
  fullName: "Full Name",
  name: "Name",
  gender: "Gender",
  dateOfBirth: "Date of Birth",
  dob: "Date of Birth",
  admissionDate: "Admission Date",
  educationLevel: "Education Level",
  healthInfo: "Health Information",
  healthNotes: "Health Notes",
  status: "Status",
  nationality: "Nationality",
  role: "Role",
  phone: "Phone",
  email: "Email",
  position: "Position",
  department: "Department",
};

export default function ConflictDetailCard({
  operation,
  onResolve,
  resolving,
}: ConflictDetailCardProps) {
  const [showDiff, setShowDiff] = useState(false);
  const opConfig = OPERATION_CONFIG[operation.type];

  const formatTimestamp = (iso?: string) => {
    if (!iso) return "Unknown";
    try {
      return format(parseISO(iso), "dd MMM yyyy 'at' HH:mm:ss");
    } catch {
      return iso;
    }
  };

  const localFields = Object.entries(operation.data).filter(
    ([key]) => DISPLAY_FIELDS[key] !== undefined
  );

  return (
    <Card className="border border-orange-200 bg-orange-50/50 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-bold text-orange-900 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />
          Sync Conflict — {opConfig.label}
        </CardTitle>

        <div className="flex items-center gap-2 flex-wrap mt-1">
          <Badge
            variant="outline"
            className="text-[10px] bg-orange-100 text-orange-700 border-orange-300"
          >
            {opConfig.emoji} {operation.entityName}
          </Badge>
          <span className="text-[10px] text-orange-700">
            Queued: {formatTimestamp(operation.queuedAt)}
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="p-3 bg-white border border-orange-200 rounded-lg text-xs text-orange-800 leading-relaxed">
          <p className="font-semibold mb-1">Conflict Summary</p>
          <p>
            You updated <strong>{operation.entityName}</strong> while offline. Before your device synced, another update was recorded on the server.
          </p>
          {operation.conflictData && (
            <div className="mt-2.5 pt-2 border-t border-orange-100 grid grid-cols-2 gap-2 text-[10px]">
              <div>
                <span className="font-semibold text-orange-900 block">Offline change queued:</span>
                <span className="text-orange-700">{formatTimestamp(operation.conflictData.localQueuedAt)}</span>
              </div>
              <div>
                <span className="font-semibold text-orange-900 block">Server updated at:</span>
                <span className="text-orange-700">{formatTimestamp(operation.conflictData.serverUpdatedAt)}</span>
              </div>
            </div>
          )}
        </div>

        <div>
          <button
            onClick={() => setShowDiff((s) => !s)}
            className="flex items-center gap-1.5 text-xs font-semibold text-orange-800 hover:text-orange-900 mb-2"
          >
            <Laptop className="w-3.5 h-3.5" />
            Inspect local offline payload
            {showDiff ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showDiff && (
            <div className="bg-white border border-orange-200 rounded-lg overflow-hidden">
              <div className="px-3 py-2 bg-orange-100/70 border-b border-orange-200">
                <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-orange-900">
                  <div className="flex items-center gap-1">
                    <Laptop className="w-3 h-3" />
                    Offline Payload
                  </div>
                  <div className="flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    Server Record
                  </div>
                </div>
              </div>
              <div className="divide-y divide-orange-50 max-h-48 overflow-y-auto">
                {localFields.map(([key, value]) => (
                  <div key={key} className="grid grid-cols-2 gap-2 px-3 py-2 text-xs">
                    <div>
                      <p className="text-[9px] font-semibold text-orange-600 uppercase tracking-wide mb-0.5">
                        {DISPLAY_FIELDS[key]}
                      </p>
                      <p className="text-gray-900 break-words font-medium">
                        {String(value || "—")}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-wide mb-0.5">
                        {DISPLAY_FIELDS[key]}
                      </p>
                      <p className="text-gray-500 italic text-[11px]">
                        Server state (newer)
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onResolve(operation, "discard")}
            disabled={resolving}
            className="text-xs h-9 border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
          >
            <Shield className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
            Keep Server Version
          </Button>
          <Button
            size="sm"
            onClick={() => onResolve(operation, "overwrite")}
            disabled={resolving}
            className="text-xs h-9 bg-orange-600 hover:bg-orange-700 text-white font-semibold"
          >
            <Laptop className="w-3.5 h-3.5 mr-1.5" />
            Use My Version
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
