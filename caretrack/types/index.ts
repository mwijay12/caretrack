export type UserRole = "manager" | "assistant" | "social_worker" | "viewer";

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
  // Child Story fields
  birthPlace?: string; // Alizaliwa wapi (Hospital/District/Region)
  familyBackground?: string; // Full family & admission background
  lifeStory?: string; // Structured narration of child's life story & aspirations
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

export type StaffType =
  | "permanent"
  | "contract"
  | "volunteer"
  | "intern"
  | "field_worker"
  | "part_time";

export interface StaffProfile {
  id: string;
  name: string;
  fullName?: string;
  position: string;
  role?: string;
  email?: string;
  phone: string;
  photoURL?: string;
  isActive: boolean;
  notes?: string;
  // Employment Contract & Stationing (Mkataba wa kazi & Kituo)
  staffType?: StaffType;
  contractId?: string; // Contract ID / Identifier (e.g. CT-VOL-2026-001)
  dutyStation?: string; // Station/Location (e.g. Main Center, Outreach Zone 3, Morogoro Field Station)
  stationId?: string;
  contractStartDate?: string;
  contractEndDate?: string;
  department?: string; // Social Welfare, Healthcare, Nutrition, Education, Operations, etc.
  supervisor?: string;
  termsOrAllowance?: string;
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
  | "new_staff"
  | "low_stock"
  | "medical_followup";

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

export interface SidebarModuleSetting {
  enabled: boolean;
  allowedRoles: UserRole[];
  badgeText?: string;
}

export interface SidebarSettings {
  modules?: Record<string, SidebarModuleSetting>;
  preset?: "all" | "minimal" | "field_season" | "custom";
}

export interface CenterSettings {
  centerId?: string;
  centerName: string;
  registrationNumber?: string; // Social Welfare / Ministry Registration Number
  centerAddress: string;
  district?: string;
  region?: string;
  country?: string;
  centerPhone: string;
  centerEmail: string;
  website?: string;
  founder?: string;
  directorName?: string;
  mission?: string;
  vision?: string;
  tagline?: string;
  services?: string[];
  logoURL: string;
  logoStoragePath: string;
  dateFormat: "DD/MM/YYYY" | "MM/DD/YYYY";
  language?: "en" | "sw";
  sidebarSettings?: SidebarSettings;
  // PDPC & Data Governance (Tanzania Personal Data Protection Act, 2022)
  pdpcRegistrationNumber?: string;
  dataProtectionOfficer?: string;
  dpoContact?: string;
  retentionPeriod?: string;
  retentionPolicySummary?: string;
  lawfulBasis?: string;
  pdpcCompliant?: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface CenterPreset {
  id: string;
  name: string;
  shortName: string;
  location: string;
  settings: Partial<CenterSettings>;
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
  | "education"
  | "careplans"
  | "healthcare"
  | "stock";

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
  | "education.delete_term"
  | "careplan.create"
  | "careplan.update"
  | "careplan.delete"
  | "healthcare.log_visit"
  | "healthcare.update_profile"
  | "stock.create_item"
  | "stock.update_item"
  | "stock.transaction";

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
  term: string;
  year: number | string;
  mathScore: number;
  englishScore: number;
  scienceScore: number;
  socialStudiesScore?: number;
  overallScore: number;
  overallGrade?: string;
  teacherComments?: string;
  createdAt: string;
  createdBy: string;
}

// ─── Care Plan Module Types ───────────────────────────────────────────────────

export type CarePlanStatus =
  | "active"
  | "in_review"
  | "completed"
  | "needs_revision";

export interface CarePlanIntervention {
  id: string;
  title: string;
  targetDate?: string;
  status: "pending" | "in_progress" | "completed";
  assignedTo?: string;
  notes?: string;
}

export interface CarePlan {
  id: string;
  childId: string;
  childName?: string;
  title: string;
  status: CarePlanStatus;
  startDate: string;
  targetDate: string;
  reviewDate?: string;
  socialWorkerId?: string;
  socialWorkerName?: string;
  educationLevel: string; // Education level of the child
  educationGoals: string; // Specific educational growth & milestone goals
  healthGoals?: string; // Health, nutrition & physical wellness objectives
  emotionalGoals?: string; // Social, emotional & behavioral milestones
  lifeSkillsGoals?: string; // Daily living & life skills
  interventions: CarePlanIntervention[];
  progressNotes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

// ─── Consumables Stock Module Types ───────────────────────────────────────────

export type StockCategory =
  | "food_and_kitchen"
  | "food_kitchen"
  | "hygiene_sanitation"
  | "hygiene_cleaning"
  | "medical_supplies"
  | "education_office"
  | "school_stationery"
  | "clothes_bedding"
  | "general"
  | "other";

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";
export type StockTransactionType = "stock_in" | "stock_out" | "adjustment" | "waste";

export interface ConsumableItem {
  id: string;
  name: string; // e.g. Table Salt / Chumvi, Rice / Mchele, Cooking Oil / Mafuta
  swahiliName?: string;
  category: StockCategory;
  quantity: number;
  currentQuantity?: number;
  unit: string; // kg, litres, bags, boxes, pieces, packets
  minThreshold: number; // Low stock alert threshold
  location?: string; // e.g. Main Kitchen Pantry, Store Room 1, Medical Cabinet
  storageLocation?: string;
  lastRestockedDate?: string;
  unitPrice?: number; // In TZS
  unitCost?: number;
  supplier?: string;
  status: StockStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface StockTransaction {
  id: string;
  itemId: string;
  itemName: string;
  type: StockTransactionType;
  quantity: number;
  unit: string;
  reason?: string; // e.g. Daily lunch cooking, Restocked from wholesale, Donation
  purpose?: string;
  recipientOrSource?: string;
  performedBy: string;
  performedByName?: string;
  date: string;
  createdAt?: string;
  notes?: string;
}

// ─── Healthcare Module Types ──────────────────────────────────────────────────

export interface PrescriptionItem {
  medication: string;
  dosage: string;
  frequency?: string;
  duration?: string;
  instructions?: string;
}

export interface HealthProfile {
  bloodGroup?: string; // A+, B+, AB+, O+, etc.
  allergies?: string[]; // e.g. Peanuts, Penicillin, Dust
  chronicConditions?: string[]; // e.g. Asthma, Sickle cell, Diabetes
  insuranceNumber?: string; // e.g. NHIF card number
  primaryFacility?: string; // e.g. Amana Hospital, Muhimbili National Hospital
  specialDiet?: string;
  notes?: string;
  updatedAt?: string;
}

export interface MedicalRecord {
  id: string;
  childId: string;
  childName?: string;
  visitDate: string;
  facilityName: string; // Clinic / Hospital visited
  attendingDoctor?: string; // Doctor or Clinical Officer
  reason: string; // Routine checkup, Malaria symptoms, Dental, etc.
  diagnosis?: string;
  temperature?: number; // In Celsius
  weight?: number; // In kg
  height?: number; // In cm
  bloodPressure?: string;
  prescriptions?: PrescriptionItem[];
  followUpDate?: string;
  status: "ongoing" | "recovered" | "scheduled_followup";
  notes?: string;
  createdAt: string;
  createdBy: string;
  createdByName?: string;
}

// ─── Social Work, Visitors & Social Media Consent Types ────────────────────────

export type MediaConsentLevel =
  | "internal_only" // Strict internal use only, no photos published
  | "donor_reports_only" // Permitted in private donor update reports
  | "public_social_media_allowed"; // Full consent for website/social media

export type FamilyTracingStatus =
  | "in_progress"
  | "family_located"
  | "reintegration_planned"
  | "independent_living"
  | "no_known_relatives";

export interface SocialAffairProfile {
  childId: string;
  assignedSocialWorkerId?: string;
  assignedSocialWorkerName?: string;
  mediaConsentLevel: MediaConsentLevel;
  mediaConsentNotes?: string;
  consentSignedBy?: string; // e.g. Parent, Legal Guardian, Welfare Officer
  familyTracingStatus: FamilyTracingStatus;
  lastHomeVisitDate?: string;
  nextHomeVisitDate?: string;
  psychosocialNotes?: string;
  communityReintegrationPlan?: string;
  updatedAt?: string;
}

export interface SocialVisitorLog {
  id: string;
  childId: string;
  childName?: string;
  visitorName: string;
  relationship: string; // Parent, Uncle/Aunt, Sibling, Prospective Guardian, Sponsor, Welfare Officer
  visitorPhone?: string;
  visitorNationalId?: string;
  visitDate: string; // ISO date-time
  durationMinutes?: number;
  isSupervised: boolean;
  supervisedByStaffName?: string;
  purpose: string; // Family bonding, Welfare review, Sponsor visit, Legal check
  itemsBrought?: string; // Gifts, fruits, clothing, educational materials
  socialWorkerObservations: string;
  followUpAction?: string;
  createdAt: string;
  loggedBy: string;
  loggedByName?: string;
}

// ─── Early Childhood Development & Infant Milestones Types ───────────────────

export type ECDAgeGroup = "infant_0_12m" | "toddler_1_3y" | "pre_unit_3_6y" | "school_age";
export type MilestoneStatus = "achieved" | "in_progress" | "needs_attention" | "not_started";

export interface ECDMilestone {
  id: string;
  category: "motor_physical" | "speech_communication" | "cognitive_learning" | "social_emotional" | "feeding_hygiene";
  title: string; // e.g. "Holds head up without support", "First 10 words", "Potty trained", "Color recognition"
  swahiliTitle?: string;
  expectedAgeMonths?: number;
  status: MilestoneStatus;
  notes?: string;
  observedDate?: string;
}

export interface InfantDevelopmentProfile {
  childId: string;
  ageGroup: ECDAgeGroup;
  weaningStatus?: string; // Exclusive breastfeeding, formula, introduced solids
  sleepRoutine?: string; // 2 naps daily, sleeping through the night
  pottyTrainingStatus?: "not_started" | "in_progress" | "fully_trained";
  sensoryPlayActivities?: string[];
  favoriteToysOrActivities?: string;
  caregiverNotes?: string;
  milestones: ECDMilestone[];
  updatedAt?: string;
}

// ─── Field Work & Offline Community Home Visits Types ─────────────────────────

export type LivingConditionRating = "good" | "adequate" | "concerning" | "critical";
export type ReintegrationViability = "high" | "medium" | "low" | "not_recommended";

export interface HomeVisitAssessment {
  id: string;
  childId: string;
  childName: string;
  visitDate: string; // ISO date
  fieldWorkerId: string;
  fieldWorkerName: string;
  householdHeadName: string;
  relationshipToChild: string; // Grandparent, Aunt, Parent, Guardian
  contactPhone?: string;
  villageStreet: string; // Mtaa / Kijiji / Wilaya
  gpsCoordinates?: string;
  livingConditionRating: LivingConditionRating;
  householdIncomeSource?: string;
  schoolingEnvironmentRating?: "conducive" | "challenging" | "unavailable";
  supportNeedsIdentified: string[]; // e.g. ["School Uniform", "Food Support", "Healthcare", "Counseling"]
  reintegrationViability: ReintegrationViability;
  keyObservations: string;
  actionPlan: string;
  nextRecommendedVisitDate?: string;
  isSyncedOffline?: boolean;
  createdAt: string;
}

// ─── Pantry Donation Requisition & Pledge Matcher Types ───────────────────────

export type PledgeFulfillmentStatus = "pledged" | "partially_received" | "fulfilled" | "cancelled";

export interface DonationItemPledge {
  itemId: string;
  itemName: string;
  category: StockCategory;
  pledgedQuantity: number;
  unit: string;
}

export interface DonationPledge {
  id: string;
  donorName: string;
  donorPhone?: string;
  donorEmail?: string;
  donorOrganization?: string;
  pledgedItems: DonationItemPledge[];
  status: PledgeFulfillmentStatus;
  expectedDeliveryDate: string;
  fulfilledDate?: string;
  fulfilledByStaffId?: string;
  fulfilledByStaffName?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PantryRequisition {
  itemId: string;
  itemName: string;
  category: StockCategory;
  currentQuantity: number;
  minThreshold: number;
  unit: string;
  deficitQuantity: number;
  urgencyLevel: "critical" | "high" | "moderate";
  matchedPledgesTotal: number;
  remainingDeficit: number;
}

