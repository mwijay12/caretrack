"use client";

import { useState } from "react";
import { Plus, LogOut, RefreshCw, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import TimelineSkeleton from "./TimelineSkeleton";
import TimelineEmptyState from "./TimelineEmptyState";
import TimelineConnector from "./TimelineConnector";
import TimelineEventCard from "./TimelineEventCard";
import AddTimelineEventModal from "./AddTimelineEventModal";
import DischargeChildModal from "./DischargeChildModal";
import ReAdmitChildModal from "./ReAdmitChildModal";
import { useChildTimeline } from "@/hooks/useChildTimeline";
import { useAuthContext } from "@/context/AuthContext";
import { Child, TimelineEvent } from "@/types";
import { toast } from "sonner";

interface ChildTimelineTabProps {
  child: Child;
  onChildUpdate?: () => void;
}

export default function ChildTimelineTab({
  child,
  onChildUpdate,
}: ChildTimelineTabProps) {
  const { isManager, isSocialWorker } = useAuthContext();
  const {
    events,
    loading,
    error,
    addEvent,
    deleteEvent,
    dischargeChild,
    reAdmitChild,
  } = useChildTimeline(child.id);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [dischargeModalOpen, setDischargeModalOpen] = useState(false);
  const [readmitModalOpen, setReadmitModalOpen] = useState(false);

  const isDischarged = child.status === "discharged";
  const canAddTimeline = isManager || isSocialWorker;

  const handleDelete = async (event: TimelineEvent) => {
    if (confirm(`Delete timeline event "${event.title}"?`)) {
      const ok = await deleteEvent(event.id);
      if (ok) toast.success("Timeline event deleted.");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className={`text-xs px-2.5 py-1 ${
              isDischarged
                ? "bg-red-50 text-red-700 border-red-200"
                : "bg-emerald-50 text-emerald-700 border-emerald-200"
            }`}
          >
            Status: {isDischarged ? "Discharged" : "Active Center Record"}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {events.length} timeline event{events.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="text-xs h-9"
          >
            <Printer className="w-3.5 h-3.5 mr-1.5" />
            Print Timeline
          </Button>

          {!isDischarged && canAddTimeline && (
            <Button
              size="sm"
              onClick={() => setAddModalOpen(true)}
              className="bg-brand-600 hover:bg-brand-700 text-white text-xs h-9"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add Event
            </Button>
          )}

          {isManager && (
            <>
              {!isDischarged ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setDischargeModalOpen(true)}
                  className="text-xs text-red-600 border-red-200 hover:bg-red-50 h-9"
                >
                  <LogOut className="w-3.5 h-3.5 mr-1.5" />
                  Discharge Child
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setReadmitModalOpen(true)}
                  className="text-xs text-emerald-700 border-emerald-200 hover:bg-emerald-50 h-9"
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                  Re-Admit Child
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Discharged banner */}
      {isDischarged && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-800 space-y-1">
          <p className="font-bold text-sm">Child Discharged</p>
          <p>
            Discharged on {child.dischargeDate || "N/A"}. Reason: {child.dischargeReason || "N/A"}. Destination: {child.dischargeDestination || "N/A"}.
          </p>
        </div>
      )}

      {/* Timeline List */}
      {loading ? (
        <TimelineSkeleton />
      ) : error ? (
        <div className="p-4 bg-red-50 text-red-700 rounded-xl text-xs">{error}</div>
      ) : events.length === 0 ? (
        <TimelineEmptyState isManager={isManager} onAdd={() => setAddModalOpen(true)} />
      ) : (
        <div className="space-y-0 print:space-y-4">
          {events.map((event, index) => (
            <div key={event.id} className="flex gap-3">
              <TimelineConnector
                type={event.type}
                isFirst={index === 0}
                isLast={index === events.length - 1}
              />
              <div className="flex-1 pb-6">
                <TimelineEventCard
                  event={event}
                  isManager={isManager}
                  onEdit={() => {}}
                  onDelete={handleDelete}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {addModalOpen && (
        <AddTimelineEventModal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          onAdd={addEvent}
        />
      )}

      {dischargeModalOpen && (
        <DischargeChildModal
          open={dischargeModalOpen}
          childName={child.fullName || child.name}
          onClose={() => setDischargeModalOpen(false)}
          onDischarge={async (data) => {
            const ok = await dischargeChild(data);
            if (ok && onChildUpdate) onChildUpdate();
            return ok;
          }}
        />
      )}

      {readmitModalOpen && (
        <ReAdmitChildModal
          open={readmitModalOpen}
          childName={child.fullName || child.name}
          onClose={() => setReadmitModalOpen(false)}
          onReAdmit={async (data) => {
            const ok = await reAdmitChild(data);
            if (ok && onChildUpdate) onChildUpdate();
            return ok;
          }}
        />
      )}
    </div>
  );
}
