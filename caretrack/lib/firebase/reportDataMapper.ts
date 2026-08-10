import {
  collection,
  getDocs,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "./config";
import { COLLECTIONS } from "@/constants";
import { ReportFieldGroup, ChildOption } from "@/types";
import { format, differenceInYears, parseISO } from "date-fns";

// ─── Center settings type ──────────────────────────────────────────────────────

export interface CenterSettings {
  centerName: string;
  centerAddress: string;
  centerPhone: string;
  centerEmail: string;
  name: string;
  address: string;
  phone: string;
  email: string;
}

// ─── Fetch center settings from Firestore ─────────────────────────────────────

export async function fetchCenterSettings(): Promise<CenterSettings> {
  try {
    const settingsRef = doc(db, COLLECTIONS.SETTINGS, "center");
    const snapshot = await getDoc(settingsRef);

    if (snapshot.exists()) {
      const data = snapshot.data();
      const cName = data.centerName || data.name || "CareTrack Children's Center";
      const cAddr = data.centerAddress || data.address || "";
      const cPhone = data.centerPhone || data.phone || "";
      const cEmail = data.centerEmail || data.email || "";
      return {
        centerName: cName,
        centerAddress: cAddr,
        centerPhone: cPhone,
        centerEmail: cEmail,
        name: cName,
        address: cAddr,
        phone: cPhone,
        email: cEmail,
      };
    }

    return {
      centerName: "CareTrack Children's Center",
      centerAddress: "",
      centerPhone: "",
      centerEmail: "",
      name: "CareTrack Children's Center",
      address: "",
      phone: "",
      email: "",
    };
  } catch {
    return {
      centerName: "CareTrack Children's Center",
      centerAddress: "",
      centerPhone: "",
      centerEmail: "",
      name: "CareTrack Children's Center",
      address: "",
      phone: "",
      email: "",
    };
  }
}

// ─── Fetch all children options for the selector ──────────────────────────────

export async function fetchChildOptions(): Promise<ChildOption[]> {
  try {
    const childrenRef = collection(db, COLLECTIONS.CHILDREN);
    const snapshot = await getDocs(childrenRef);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name || "",
        gender: data.gender || "",
        dob: data.dob || "",
        admissionDate: data.admissionDate || "",
        healthNotes: data.healthInfo || data.healthNotes || "",
        educationLevel: data.educationLevel || "",
      };
    });
  } catch {
    return [];
  }
}

// ─── Fetch aggregate children statistics ──────────────────────────────────────

export interface ChildrenStats {
  total: number;
  boys: number;
  girls: number;
  newThisMonth: number;
}

export async function fetchChildrenStats(): Promise<ChildrenStats> {
  try {
    const childrenRef = collection(db, COLLECTIONS.CHILDREN);
    const snapshot = await getDocs(childrenRef);

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let boys = 0;
    let girls = 0;
    let newThisMonth = 0;

    snapshot.docs.forEach((doc) => {
      const data = doc.data();
      const gender = (data.gender || "").toLowerCase();

      if (gender === "male") boys++;
      else if (gender === "female") girls++;

      if (data.admissionDate) {
        try {
          const admDate = parseISO(data.admissionDate);
          if (
            admDate.getMonth() === currentMonth &&
            admDate.getFullYear() === currentYear
          ) {
            newThisMonth++;
          }
        } catch {
          // skip invalid date
        }
      }
    });

    return {
      total: snapshot.docs.length,
      boys,
      girls,
      newThisMonth,
    };
  } catch {
    return { total: 0, boys: 0, girls: 0, newThisMonth: 0 };
  }
}

// ─── Fetch staff statistics ────────────────────────────────────────────────────

export interface StaffStats {
  total: number;
  namesList: string;
}

export async function fetchStaffStats(): Promise<StaffStats> {
  try {
    const staffRef = collection(db, COLLECTIONS.STAFF);
    const snapshot = await getDocs(staffRef);

    const names = snapshot.docs
      .map((doc) => doc.data().name || "")
      .filter(Boolean)
      .slice(0, 10); // limit to 10 names for display

    return {
      total: snapshot.docs.length,
      namesList: names.join(", "),
    };
  } catch {
    return { total: 0, namesList: "" };
  }
}

// ─── Calculate age from DOB string ────────────────────────────────────────────

function calculateAge(dob: string): string {
  try {
    const parsed = parseISO(dob);
    const age = differenceInYears(new Date(), parsed);
    return age.toString();
  } catch {
    return "";
  }
}

// ─── Format date string for display ───────────────────────────────────────────

function formatDisplayDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "dd MMMM yyyy");
  } catch {
    return dateStr;
  }
}

// ─── Build the full field group registry ──────────────────────────────────────

export async function buildFieldGroups(
  center: CenterSettings,
  childrenStats: ChildrenStats,
  staffStats: StaffStats,
  currentUser: { name: string; role: string },
  selectedChild?: ChildOption | null
): Promise<ReportFieldGroup[]> {
  const now = new Date();

  const groups: ReportFieldGroup[] = [
    // ── Group 1: Center Information ──────────────────────
    {
      id: "center_info",
      label: "Center Information",
      description: "Details about the children's home center",
      icon: "Building2",
      fields: [
        {
          key: "center_name",
          tag: "{center_name}",
          label: "Center Name",
          value: center.name,
          defaultValue: center.name,
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "Center name",
          multiline: false,
          group: "center_info",
        },
        {
          key: "center_address",
          tag: "{center_address}",
          label: "Center Address",
          value: center.address,
          defaultValue: center.address,
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "e.g. 123 Main Street, City",
          multiline: false,
          group: "center_info",
        },
        {
          key: "center_phone",
          tag: "{center_phone}",
          label: "Center Phone",
          value: center.phone,
          defaultValue: center.phone,
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "e.g. +1 234 567 8900",
          multiline: false,
          group: "center_info",
        },
        {
          key: "center_email",
          tag: "{center_email}",
          label: "Center Email",
          value: center.email,
          defaultValue: center.email,
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "e.g. info@center.org",
          multiline: false,
          group: "center_info",
        },
      ],
    },

    // ── Group 2: Date Information ─────────────────────────
    {
      id: "date_info",
      label: "Date Information",
      description: "Report date fields — auto-filled with today's date",
      icon: "Calendar",
      fields: [
        {
          key: "report_date",
          tag: "{report_date}",
          label: "Report Date",
          value: format(now, "dd MMMM yyyy"),
          defaultValue: format(now, "dd MMMM yyyy"),
          source: "auto",
          editable: true,
          required: false,
          placeholder: "e.g. 15 January 2025",
          multiline: false,
          group: "date_info",
        },
        {
          key: "report_month",
          tag: "{report_month}",
          label: "Report Month",
          value: format(now, "MMMM"),
          defaultValue: format(now, "MMMM"),
          source: "auto",
          editable: true,
          required: false,
          placeholder: "e.g. January",
          multiline: false,
          group: "date_info",
        },
        {
          key: "report_year",
          tag: "{report_year}",
          label: "Report Year",
          value: format(now, "yyyy"),
          defaultValue: format(now, "yyyy"),
          source: "auto",
          editable: true,
          required: false,
          placeholder: "e.g. 2025",
          multiline: false,
          group: "date_info",
        },
        {
          key: "report_month_year",
          tag: "{report_month_year}",
          label: "Month & Year",
          value: format(now, "MMMM yyyy"),
          defaultValue: format(now, "MMMM yyyy"),
          source: "auto",
          editable: true,
          required: false,
          placeholder: "e.g. January 2025",
          multiline: false,
          group: "date_info",
        },
      ],
    },

    // ── Group 3: Children Summary ─────────────────────────
    {
      id: "children_summary",
      label: "Children Summary",
      description: "Live statistics pulled from the children database",
      icon: "Users",
      fields: [
        {
          key: "total_children",
          tag: "{total_children}",
          label: "Total Children",
          value: childrenStats.total.toString(),
          defaultValue: childrenStats.total.toString(),
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "0",
          multiline: false,
          group: "children_summary",
        },
        {
          key: "total_boys",
          tag: "{total_boys}",
          label: "Total Boys",
          value: childrenStats.boys.toString(),
          defaultValue: childrenStats.boys.toString(),
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "0",
          multiline: false,
          group: "children_summary",
        },
        {
          key: "total_girls",
          tag: "{total_girls}",
          label: "Total Girls",
          value: childrenStats.girls.toString(),
          defaultValue: childrenStats.girls.toString(),
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "0",
          multiline: false,
          group: "children_summary",
        },
        {
          key: "new_admissions_this_month",
          tag: "{new_admissions_this_month}",
          label: "New Admissions This Month",
          value: childrenStats.newThisMonth.toString(),
          defaultValue: childrenStats.newThisMonth.toString(),
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "0",
          multiline: false,
          group: "children_summary",
        },
      ],
    },

    // ── Group 4: Selected Child ───────────────────────────
    {
      id: "selected_child",
      label: "Selected Child Profile",
      description: selectedChild
        ? `Showing data for: ${selectedChild.name}`
        : "Select a child above to populate these fields",
      icon: "Baby",
      fields: [
        {
          key: "child_name",
          tag: "{child_name}",
          label: "Child Name",
          value: selectedChild?.name || "",
          defaultValue: selectedChild?.name || "",
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "Select a child first",
          multiline: false,
          group: "selected_child",
        },
        {
          key: "child_dob",
          tag: "{child_dob}",
          label: "Date of Birth",
          value: selectedChild?.dob
            ? formatDisplayDate(selectedChild.dob)
            : "",
          defaultValue: selectedChild?.dob
            ? formatDisplayDate(selectedChild.dob)
            : "",
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "e.g. 12 March 2015",
          multiline: false,
          group: "selected_child",
        },
        {
          key: "child_age",
          tag: "{child_age}",
          label: "Child Age",
          value: selectedChild?.dob
            ? calculateAge(selectedChild.dob)
            : "",
          defaultValue: selectedChild?.dob
            ? calculateAge(selectedChild.dob)
            : "",
          source: "calculated",
          editable: true,
          required: false,
          placeholder: "Auto-calculated from DOB",
          multiline: false,
          group: "selected_child",
        },
        {
          key: "child_gender",
          tag: "{child_gender}",
          label: "Gender",
          value: selectedChild?.gender || "",
          defaultValue: selectedChild?.gender || "",
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "e.g. Male / Female",
          multiline: false,
          group: "selected_child",
        },
        {
          key: "child_admission_date",
          tag: "{child_admission_date}",
          label: "Admission Date",
          value: selectedChild?.admissionDate
            ? formatDisplayDate(selectedChild.admissionDate)
            : "",
          defaultValue: selectedChild?.admissionDate
            ? formatDisplayDate(selectedChild.admissionDate)
            : "",
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "e.g. 01 June 2023",
          multiline: false,
          group: "selected_child",
        },
        {
          key: "child_health_notes",
          tag: "{child_health_notes}",
          label: "Health Notes",
          value: selectedChild?.healthNotes || "",
          defaultValue: selectedChild?.healthNotes || "",
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "e.g. No known allergies",
          multiline: true,
          group: "selected_child",
        },
        {
          key: "child_education_level",
          tag: "{child_education_level}",
          label: "Education Level",
          value: selectedChild?.educationLevel || "",
          defaultValue: selectedChild?.educationLevel || "",
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "e.g. Grade 4",
          multiline: false,
          group: "selected_child",
        },
      ],
    },

    // ── Group 5: Staff Summary ────────────────────────────
    {
      id: "staff_summary",
      label: "Staff Summary",
      description: "Live statistics pulled from the staff database",
      icon: "UserCheck",
      fields: [
        {
          key: "total_staff",
          tag: "{total_staff}",
          label: "Total Staff",
          value: staffStats.total.toString(),
          defaultValue: staffStats.total.toString(),
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "0",
          multiline: false,
          group: "staff_summary",
        },
        {
          key: "staff_list",
          tag: "{staff_list}",
          label: "Staff Names",
          value: staffStats.namesList,
          defaultValue: staffStats.namesList,
          source: "firestore",
          editable: true,
          required: false,
          placeholder: "e.g. John, Mary, Ahmed",
          multiline: false,
          group: "staff_summary",
        },
      ],
    },

    // ── Group 6: Report Author ────────────────────────────
    {
      id: "report_author",
      label: "Report Author",
      description: "Information about who is filling this report",
      icon: "UserPen",
      fields: [
        {
          key: "filled_by",
          tag: "{filled_by}",
          label: "Filled By",
          value: currentUser.name,
          defaultValue: currentUser.name,
          source: "auto",
          editable: false,
          required: false,
          placeholder: "Current user name",
          multiline: false,
          group: "report_author",
        },
        {
          key: "filled_by_role",
          tag: "{filled_by_role}",
          label: "Role",
          value:
            currentUser.role.charAt(0).toUpperCase() +
            currentUser.role.slice(1),
          defaultValue:
            currentUser.role.charAt(0).toUpperCase() +
            currentUser.role.slice(1),
          source: "auto",
          editable: false,
          required: false,
          placeholder: "Current user role",
          multiline: false,
          group: "report_author",
        },
      ],
    },

    // ── Group 7: Custom Fields ────────────────────────────
    {
      id: "custom_fields",
      label: "Custom Fields",
      description:
        "Free-text fields for any additional information your template requires",
      icon: "PenLine",
      fields: [
        {
          key: "custom_notes",
          tag: "{custom_notes}",
          label: "General Notes",
          value: "",
          defaultValue: "",
          source: "manual",
          editable: true,
          required: false,
          placeholder: "Enter any general notes for this report...",
          multiline: true,
          group: "custom_fields",
        },
        {
          key: "custom_field_1",
          tag: "{custom_field_1}",
          label: "Custom Field 1",
          value: "",
          defaultValue: "",
          source: "manual",
          editable: true,
          required: false,
          placeholder: "Optional custom value...",
          multiline: false,
          group: "custom_fields",
        },
        {
          key: "custom_field_2",
          tag: "{custom_field_2}",
          label: "Custom Field 2",
          value: "",
          defaultValue: "",
          source: "manual",
          editable: true,
          required: false,
          placeholder: "Optional custom value...",
          multiline: false,
          group: "custom_fields",
        },
        {
          key: "custom_field_3",
          tag: "{custom_field_3}",
          label: "Custom Field 3",
          value: "",
          defaultValue: "",
          source: "manual",
          editable: true,
          required: false,
          placeholder: "Optional custom value...",
          multiline: false,
          group: "custom_fields",
        },
      ],
    },
  ];

  return groups;
}

// ─── Extract flat key→value map from field groups ─────────────────────────────

export function extractReportData(
  groups: ReportFieldGroup[]
): Record<string, string> {
  const data: Record<string, string> = {};
  groups.forEach((group) => {
    group.fields.forEach((field) => {
      data[field.key] = field.value;
    });
  });
  return data;
}

// ─── Calculate completion percentage ──────────────────────────────────────────

export function calculateCompletion(groups: ReportFieldGroup[]): number {
  const allFields = groups.flatMap((g) => g.fields);
  const filledFields = allFields.filter(
    (f) => f.value.trim().length > 0
  );
  if (allFields.length === 0) return 0;
  return Math.round((filledFields.length / allFields.length) * 100);
}
