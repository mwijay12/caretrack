import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/constants";
import { TimelineEvent, EventType, TimelineEventMetadata } from "@/types";

function timelineRef(childId: string) {
  return collection(
    db,
    COLLECTIONS.CHILDREN,
    childId,
    COLLECTIONS.CHILD_TIMELINE
  );
}

export async function getChildTimeline(
  childId: string
): Promise<TimelineEvent[]> {
  try {
    const q = query(timelineRef(childId), orderBy("eventDate", "desc"));
    const snap = await getDocs(q);

    return snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as TimelineEvent[];
  } catch (error) {
    console.error("Error fetching timeline:", error);
    throw new Error("Failed to load timeline events.");
  }
}

export interface AddTimelineEventInput {
  type: EventType;
  title: string;
  description: string;
  eventDate: string;
  createdBy: string;
  createdByName: string;
  metadata?: TimelineEventMetadata;
}

import { logTimelineAdd, logTimelineDelete } from "@/lib/audit/logger";

export async function addTimelineEvent(
  childId: string,
  input: AddTimelineEventInput
): Promise<string> {
  try {
    const docRef = await addDoc(timelineRef(childId), {
      ...input,
      createdAt: new Date().toISOString(),
    });

    logTimelineAdd(
      { id: input.createdBy, name: input.createdByName, role: "user" },
      { id: childId, name: childId },
      input.title
    );

    return docRef.id;
  } catch (error) {
    console.error("Error adding timeline event:", error);
    throw new Error("Failed to add timeline event.");
  }
}

export interface UpdateTimelineEventInput {
  type?: EventType;
  title?: string;
  description?: string;
  eventDate?: string;
  updatedBy: string;
  metadata?: TimelineEventMetadata;
}

export async function updateTimelineEvent(
  childId: string,
  eventId: string,
  input: UpdateTimelineEventInput
): Promise<void> {
  try {
    const eventDoc = doc(
      db,
      COLLECTIONS.CHILDREN,
      childId,
      COLLECTIONS.CHILD_TIMELINE,
      eventId
    );
    await updateDoc(eventDoc, {
      ...input,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error updating timeline event:", error);
    throw new Error("Failed to update timeline event.");
  }
}

export async function deleteTimelineEvent(
  childId: string,
  eventId: string,
  actor?: { id: string; name: string; role: string }
): Promise<void> {
  try {
    const eventDoc = doc(
      db,
      COLLECTIONS.CHILDREN,
      childId,
      COLLECTIONS.CHILD_TIMELINE,
      eventId
    );
    await deleteDoc(eventDoc);

    if (actor) {
      logTimelineDelete(
        actor,
        { id: childId, name: childId },
        `Event ${eventId}`
      );
    }
  } catch (error) {
    console.error("Error deleting timeline event:", error);
    throw new Error("Failed to delete timeline event.");
  }
}

export async function createInitialAdmissionEvent(
  childId: string,
  admissionDate: string,
  childName: string,
  createdBy: string,
  createdByName: string
): Promise<void> {
  try {
    await addTimelineEvent(childId, {
      type: "admission",
      title: "Initial Admission",
      description: `${childName} was admitted to the center.`,
      eventDate: admissionDate,
      createdBy,
      createdByName,
    });
  } catch (error) {
    console.error("Error creating admission event:", error);
  }
}

export async function createDischargeEvent(
  childId: string,
  input: {
    dischargeDate: string;
    reason: string;
    destination: string;
    notes: string;
    createdBy: string;
    createdByName: string;
  }
): Promise<void> {
  await addTimelineEvent(childId, {
    type: "discharge",
    title: "Discharge",
    description: input.notes || `Discharged to ${input.destination}.`,
    eventDate: input.dischargeDate,
    createdBy: input.createdBy,
    createdByName: input.createdByName,
    metadata: {
      dischargeReason: input.reason,
      dischargeDestination: input.destination,
    },
  });
}

export async function createReAdmissionEvent(
  childId: string,
  input: {
    admissionDate: string;
    reason: string;
    notes: string;
    createdBy: string;
    createdByName: string;
    childName: string;
  }
): Promise<void> {
  await addTimelineEvent(childId, {
    type: "admission",
    title: "Re-Admission",
    description:
      input.notes || `${input.childName} was re-admitted to the center.`,
    eventDate: input.admissionDate,
    createdBy: input.createdBy,
    createdByName: input.createdByName,
    metadata: {},
  });
}
