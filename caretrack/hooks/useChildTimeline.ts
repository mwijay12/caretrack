"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getChildTimeline,
  addTimelineEvent,
  updateTimelineEvent,
  deleteTimelineEvent,
  createDischargeEvent,
  createReAdmissionEvent,
  AddTimelineEventInput,
  UpdateTimelineEventInput,
} from "@/lib/firebase/childTimeline";
import { updateChildStatus } from "@/lib/firebase/children";
import { TimelineEvent } from "@/types";
import { useAuthContext } from "@/context/AuthContext";

export interface UseChildTimelineReturn {
  events: TimelineEvent[];
  loading: boolean;
  error: string | null;
  addEvent: (
    input: Omit<AddTimelineEventInput, "createdBy" | "createdByName">
  ) => Promise<boolean>;
  updateEvent: (
    eventId: string,
    input: Omit<UpdateTimelineEventInput, "updatedBy">
  ) => Promise<boolean>;
  deleteEvent: (eventId: string) => Promise<boolean>;
  dischargeChild: (data: {
    dischargeDate: string;
    reason: string;
    destination: string;
    notes: string;
  }) => Promise<boolean>;
  reAdmitChild: (data: {
    admissionDate: string;
    reason: string;
    notes: string;
    childName: string;
  }) => Promise<boolean>;
  refresh: () => void;
}

export function useChildTimeline(childId: string): UseChildTimelineReturn {
  const { user } = useAuthContext();
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    async function load() {
      if (!childId || !user) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const data = await getChildTimeline(childId);
        setEvents(data);
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message || "Failed to load timeline.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [childId, user, refreshTrigger]);

  const refresh = useCallback(() => {
    setRefreshTrigger((n) => n + 1);
  }, []);

  const addEvent = useCallback(
    async (
      input: Omit<AddTimelineEventInput, "createdBy" | "createdByName">
    ): Promise<boolean> => {
      if (!user) return false;
      try {
        const id = await addTimelineEvent(childId, {
          ...input,
          createdBy: user.uid,
          createdByName: user.displayName || user.email || "Unknown",
        });

        const newEvent: TimelineEvent = {
          id,
          ...input,
          createdBy: user.uid,
          createdByName: user.displayName || user.email || "Unknown",
          createdAt: new Date().toISOString(),
        };

        setEvents((prev) =>
          [newEvent, ...prev].sort((a, b) =>
            b.eventDate.localeCompare(a.eventDate)
          )
        );
        return true;
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message);
        return false;
      }
    },
    [childId, user]
  );

  const updateEvent = useCallback(
    async (
      eventId: string,
      input: Omit<UpdateTimelineEventInput, "updatedBy">
    ): Promise<boolean> => {
      if (!user) return false;
      try {
        await updateTimelineEvent(childId, eventId, {
          ...input,
          updatedBy: user.uid,
        });

        setEvents((prev) =>
          prev
            .map((e) =>
              e.id === eventId
                ? {
                    ...e,
                    ...input,
                    updatedAt: new Date().toISOString(),
                  }
                : e
            )
            .sort((a, b) => b.eventDate.localeCompare(a.eventDate))
        );
        return true;
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message);
        return false;
      }
    },
    [childId, user]
  );

  const deleteEvent = useCallback(
    async (eventId: string): Promise<boolean> => {
      try {
        await deleteTimelineEvent(childId, eventId);
        setEvents((prev) => prev.filter((e) => e.id !== eventId));
        return true;
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message);
        return false;
      }
    },
    [childId]
  );

  const dischargeChild = useCallback(
    async (data: {
      dischargeDate: string;
      reason: string;
      destination: string;
      notes: string;
    }): Promise<boolean> => {
      if (!user) return false;
      try {
        await updateChildStatus(childId, "discharged", {
          dischargeDate: data.dischargeDate,
          dischargeReason: data.reason,
          dischargeDestination: data.destination,
        });

        await createDischargeEvent(childId, {
          ...data,
          createdBy: user.uid,
          createdByName: user.displayName || user.email || "Unknown",
        });

        refresh();
        return true;
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message);
        return false;
      }
    },
    [childId, user, refresh]
  );

  const reAdmitChild = useCallback(
    async (data: {
      admissionDate: string;
      reason: string;
      notes: string;
      childName: string;
    }): Promise<boolean> => {
      if (!user) return false;
      try {
        await updateChildStatus(childId, "active");

        await createReAdmissionEvent(childId, {
          ...data,
          createdBy: user.uid,
          createdByName: user.displayName || user.email || "Unknown",
        });

        refresh();
        return true;
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message);
        return false;
      }
    },
    [childId, user, refresh]
  );

  return {
    events,
    loading,
    error,
    addEvent,
    updateEvent,
    deleteEvent,
    dischargeChild,
    reAdmitChild,
    refresh,
  };
}
