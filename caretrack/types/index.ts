export type UserRole = "manager" | "assistant" | "social_worker";

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  photoURL?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type ChildStatus = "active" | "discharged";

export interface Child {
  id: string;
  name: string;
  fullName?: string;
  dob: string;
  dateOfBirth?: string;
  gender: "male" | "female" | "other";
  admissionDate: string;
  healthInfo?: string;
  healthNotes?: string;
  educationLevel: string;
  photoURL?: string;
  legalDocuments?: LegalDocument[];
  status: ChildStatus;
  dischargeDate?: string;
  dischargeReason?: string;
  dischargeDestination?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export type EventType =
  | "admission"
  | "discharge"
  | "transfer"
  | "medical"
  | "education"
  | "legal"
  | "note"
  | "status_change";

export interface TimelineEventMetadata {
  dischargeDestination?: string;
  dischargeReason?: string;
  transferDestination?: string;
  transferReason?: string;
  medicalProvider?: string;
  educationInstitution?: string;
  legalReference?: string;
}

export interface TimelineEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  eventDate: string;
  createdAt: string;
  createdBy: string;
  createdByName: string;
  updatedAt?: string;
  updatedBy?: string;
  metadata?: TimelineEventMetadata;
}

export interface LegalDocument {
  name: string;
  url: string;
  storagePath: string;
  uploadedAt: string;
  fileType: string;
  uploadedBy: string;
}

export interface StaffProfile {
  id: string;
  name: string;
  fullName?: string;
  position: string;
  role?: string;
  phone: string;
  photoURL?: string;
  isActive: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface ReportTemplate {
  id: string;
  name: string;
  fileURL: string;
  fileType: "docx" | "pdf";
  uploadedBy: string;
  uploadedAt: string;
}

export type ReportFieldSource =
  | "auto"
  | "firestore"
  | "manual"
  | "calculated";

export interface ReportField {
  key: string;
  label: string;
  tag: string;
  value: string;
  defaultValue: string;
  source: ReportFieldSource;
  editable: boolean;
  required: boolean;
  placeholder: string;
  multiline: boolean;
  group: string;
}

export interface ReportFieldGroup {
  id: string;
  label: string;
  description: string;
  icon: string;
  fields: ReportField[];
}

export interface GeneratedReport {
  id: string;
  templateId: string;
  templateName: string;
  generatedBy: string;
  generatedByName?: string;
  generatedAt: string;
  status: "draft" | "complete";
  selectedChildId?: string;
  selectedChildName?: string;
  reportData?: Record<string, string>;
  fileURL?: string;
  storagePath?: string;
  centerName?: string;
}

export interface ChildOption {
  id: string;
  name: string;
  gender: string;
  dob: string;
  admissionDate: string;
  healthNotes?: string;
  educationLevel?: string;
}

export interface DashboardStats {
  totalChildren: number;
  totalStaff: number;
  recentAdmissions: number;
  activeChildren: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface CreateUserPayload {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  phone?: string;
}

// ─── Alert System Types ───────────────────────────────────────────────────────

export type AlertType =
  | "birthday_today"
  | "birthday_week"
  | "admission"
  | "missing_docs"
  | "draft_report"
  | "new_staff";

export type AlertSeverity =
  | "urgent"
  | "warning"
  | "info"
  | "success";

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  description: string;
  linkHref: string;
  linkLabel: string;
  entityId: string;
  entityName: string;
  createdAt: Date;
  daysUntil?: number;
}

// ─── Settings Types ───────────────────────────────────────────────────────────

export interface CenterSettings {
  centerName: string;
  centerAddress: string;
  centerPhone: string;
  centerEmail: string;
  logoURL: string;
  logoStoragePath: string;
  dateFormat: "DD/MM/YYYY" | "MM/DD/YYYY";
  updatedAt: string;
  updatedBy: string;
}

export type DateFormat = "DD/MM/YYYY" | "MM/DD/YYYY";

export interface UserProfileUpdate {
  displayName: string;
  phone: string;
}

// ─── Audit Log Types ──────────────────────────────────────────────────────────

export type AuditCategory =
  | "auth"
  | "children"
  | "staff"
  | "accounts"
  | "reports"
  | "settings"
  | "timeline"
  | "education";

export type AuditAction =
  | "auth.login"
  | "auth.logout"
  | "children.create"
  | "children.update"
  | "children.delete"
  | "children.discharge"
  | "children.readmit"
  | "staff.create"
  | "staff.update"
  | "staff.delete"
  | "accounts.create"
  | "accounts.update"
  | "accounts.deactivate"
  | "reports.create"
  | "reports.export"
  | "reports.delete"
  | "settings.update"
  | "timeline.add"
  | "timeline.edit"
  | "timeline.delete"
  | "education.update"
  | "education.add_term"
  | "education.delete_term";

export interface AuditDiff {
  before: Record<string, unknown>;
  after: Record<string, unknown>;
}

export interface AuditLogEntry {
  id: string;
  action: AuditAction;
  category: AuditCategory;
  actorId: string;
  actorName: string;
  actorRole: string;
  targetId?: string;
  targetName?: string;
  targetType?: string;
  description: string;
  diff?: AuditDiff;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export type AuditLogInput = Omit<AuditLogEntry, "id">;

// ─── Education Profile Types (v2.0) ───────────────────────────────────────────

export type EnrollmentStatus =
  | "enrolled"
  | "completed"
  | "transferred"
  | "suspended"
  | "not_enrolled";

export interface EducationProfile {
  schoolName: string;
  currentGrade: string;
  academicYear: string;
  status: EnrollmentStatus;
  teacherContact?: string;
  notes?: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface EducationTermResult {
  id: string;
  term: string; // e.g. "Term 1", "Term 2", "Term 3"
  year: number | string; // e.g. 2024
  mathScore: number; // 0 - 100
  englishScore: number; // 0 - 100
  scienceScore: number; // 0 - 100
  socialStudiesScore?: number; // 0 - 100
  overallScore: number; // calculated average
  overallGrade?: string; // e.g. "A", "B", "C"
  teacherComments?: string;
  createdAt: string;
  createdBy: string;
}
