export type Language = "en" | "sw";

export interface Translations {
  // Navigation & Shell
  nav_dashboard: string;
  nav_children: string;
  nav_staff: string;
  nav_care_plans: string;
  nav_healthcare: string;
  nav_social_work: string;
  nav_field_work: string;
  nav_stock: string;
  nav_sync: string;
  nav_analytics: string;
  nav_reports: string;
  nav_accounts: string;
  nav_audit: string;
  nav_export: string;
  nav_settings: string;
  nav_expand_sidebar: string;
  nav_collapse_sidebar: string;
  nav_portal_manager: string;
  nav_portal_social_worker: string;
  nav_portal_assistant: string;
  nav_my_profile: string;
  nav_logout: string;
  nav_search_placeholder: string;
  nav_search_hint: string;

  // Language Switcher
  lang_switcher_title: string;
  lang_english: string;
  lang_swahili: string;
  lang_current: string;

  // Common Actions
  action_save: string;
  action_saving: string;
  action_saved: string;
  action_cancel: string;
  action_delete: string;
  action_edit: string;
  action_create: string;
  action_add: string;
  action_update: string;
  action_search: string;
  action_filter: string;
  action_export: string;
  action_download: string;
  action_print: string;
  action_back: string;
  action_next: string;
  action_close: string;
  action_confirm: string;
  action_refresh: string;
  action_view: string;
  action_view_profile: string;
  action_view_all: string;
  action_loading: string;
  action_yes: string;
  action_no: string;

  // Status & Badges
  status_active: string;
  status_inactive: string;
  status_recovered: string;
  status_followup: string;
  status_critical: string;
  status_warning: string;
  status_success: string;
  status_info: string;
  status_demo: string;

  // Roles
  role_manager: string;
  role_social_worker: string;
  role_assistant: string;

  // Dashboard
  dash_welcome_morning: string;
  dash_welcome_afternoon: string;
  dash_welcome_evening: string;
  dash_residential_children: string;
  dash_active_staff: string;
  dash_pantry_alerts: string;
  dash_clinical_needs: string;
  dash_quick_actions: string;
  dash_recent_admissions: string;
  dash_recent_activity: string;
  dash_kpi_subtitle: string;
  dash_demo_notice_title: string;
  dash_demo_notice_body: string;

  // Children Registry
  children_title: string;
  children_subtitle: string;
  children_add_btn: string;
  children_search_placeholder: string;
  children_total_count: string;
  children_filter_gender: string;
  children_filter_all: string;
  children_filter_male: string;
  children_filter_female: string;
  children_col_name: string;
  children_col_age: string;
  children_col_gender: string;
  children_col_admission: string;
  children_col_status: string;
  children_col_actions: string;
  children_empty_title: string;
  children_empty_desc: string;

  // Staff & HR
  staff_title: string;
  staff_subtitle: string;
  staff_add_btn: string;
  staff_search_placeholder: string;
  staff_col_name: string;
  staff_col_position: string;
  staff_col_station: string;
  staff_col_phone: string;
  staff_col_role: string;

  // Healthcare
  health_title: string;
  health_subtitle: string;
  health_new_record: string;
  health_vitals_summary: string;
  health_temp: string;
  health_weight: string;
  health_bp: string;
  health_diagnosis: string;
  health_medications: string;
  health_allergies: string;
  health_facility: string;
  health_visit_date: string;

  // Stock & Pantry
  stock_title: string;
  stock_subtitle: string;
  stock_new_item: string;
  stock_low_warning: string;
  stock_critical_deficit: string;
  stock_in_pantry: string;
  stock_threshold: string;
  stock_replenish: string;
  stock_unit: string;

  // Settings
  settings_title: string;
  settings_subtitle: string;
  settings_tab_profile: string;
  settings_tab_sidebar: string;
  settings_tab_demo: string;
  settings_tab_center: string;
  settings_tab_pdpc: string;
  settings_tab_system: string;
  settings_tab_danger: string;

  // System Preferences Tab
  sys_pref_date_title: string;
  sys_pref_date_desc: string;
  sys_pref_date_format: string;
  sys_pref_timezone: string;
  sys_pref_lang_title: string;
  sys_pref_lang_desc: string;
  sys_pref_lang_label: string;
  sys_pref_save_btn: string;
  sys_pref_saved_toast: string;

  // Center Settings Tab
  center_profile_title: string;
  center_profile_desc: string;
  center_name_label: string;
  center_reg_label: string;
  center_phone_label: string;
  center_email_label: string;
  center_address_label: string;
  center_logo_label: string;
  center_presets_label: string;

  // PDPC & Data Protection
  pdpc_banner_title: string;
  pdpc_banner_desc: string;
  pdpc_act_active: string;
  pdpc_dpo_label: string;
  pdpc_dpo_contact_label: string;
  pdpc_retention_label: string;
  pdpc_lawful_label: string;
  pdpc_view_policy: string;

  // Social Work & Visitors Desk
  sw_title: string;
  sw_badge: string;
  sw_subtitle: string;
  sw_log_visitor_btn: string;
  sw_kpi_total_visits: string;
  sw_kpi_total_visits_sub: string;
  sw_kpi_supervised_visits: string;
  sw_kpi_supervised_sub: string;
  sw_kpi_media_safeguarding: string;
  sw_kpi_media_safeguarding_val: string;
  sw_kpi_media_safeguarding_sub: string;
  sw_kpi_active_caseload: string;
  sw_kpi_active_caseload_sub: string;
  sw_tab_visitors: string;
  sw_tab_media_privacy: string;
  sw_table_title: string;
  sw_table_desc: string;
  sw_search_placeholder: string;
  sw_all_children: string;
  sw_empty_logs: string;
  sw_col_visitor: string;
  sw_col_child: string;
  sw_col_relationship: string;
  sw_col_date_duration: string;
  sw_col_supervision: string;
  sw_col_purpose_obs: string;
  sw_col_actions: string;
  sw_supervised_badge: string;
  sw_unsupervised_badge: string;
  sw_donor_only: string;
  sw_media_title: string;
  sw_media_desc: string;
  sw_safeguarding_active: string;
  sw_view_casework: string;
  sw_modal_title: string;
  sw_modal_desc: string;
  sw_modal_child_label: string;
  sw_modal_child_placeholder: string;
  sw_modal_visitor_name: string;
  sw_modal_relationship: string;
  sw_modal_phone: string;
  sw_modal_datetime: string;
  sw_modal_duration: string;
  sw_modal_purpose: string;
  sw_modal_items: string;
  sw_modal_observations: string;
  sw_modal_submit: string;

  // Children Extended
  children_profiles_title: string;
  children_profiles_desc: string;
  children_sandbox_title: string;
  children_sandbox_badge: string;
  children_sandbox_desc: string;
  children_cached_alert: string;
  children_clear_filters: string;
  children_no_match: string;
  children_none_added: string;
  children_view_profile: string;
  children_admitted_prefix: string;
  children_gender_unspecified: string;

  // Staff Extended
  staff_page_title: string;
  staff_page_desc: string;
  staff_page_loading: string;
  staff_add_member: string;
  staff_cached_alert: string;
  staff_failed_load: string;
  staff_no_match: string;
  staff_no_members_yet: string;
  staff_adjust_filters: string;
  staff_get_started: string;
  staff_add_first: string;

  // Healthcare Extended
  health_page_title: string;
  health_page_badge: string;
  health_page_desc: string;
  health_btn_children: string;
  health_kpi_total_visits: string;
  health_kpi_total_sub: string;
  health_kpi_followups: string;
  health_kpi_followups_sub: string;
  health_search_placeholder: string;

  // Stock Extended
  stock_page_title: string;
  stock_page_badge: string;
  stock_page_desc: string;
  stock_add_item_btn: string;
  stock_kpi_total: string;
  stock_kpi_well_stocked: string;
  stock_kpi_low_alerts: string;
  stock_kpi_below_min: string;
  stock_kpi_out_stock: string;
  stock_kpi_procurement: string;
  stock_kpi_value: string;
  stock_kpi_valuation: string;
  stock_warning_title: string;
  stock_tab_inventory: string;
  stock_tab_matcher: string;
  stock_tab_transactions: string;

  // Search Palette & Bar
  search_input_placeholder: string;
  search_palette_placeholder: string;
  search_palette_start: string;
  search_palette_tip: string;
  search_palette_results_found: string;
  search_palette_view_all: string;

  // Filters & Sorting
  filter_search_child: string;
  filter_gender_all: string;
  filter_gender_male: string;
  filter_gender_female: string;
  filter_edu_placeholder: string;
  filter_edu_all: string;
  filter_edu_preschool: string;
  filter_edu_primary: string;
  filter_edu_secondary: string;
  filter_edu_highschool: string;
  filter_edu_not_enrolled: string;
  filter_sort_placeholder: string;
  filter_sort_newest: string;
  filter_sort_oldest: string;
  filter_sort_name_asc: string;
  filter_sort_name_desc: string;
  filter_sort_age_youngest: string;
  filter_sort_age_oldest: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    // Navigation & Shell
    nav_dashboard: "Dashboard",
    nav_children: "Children",
    nav_staff: "Staff & Contracts",
    nav_care_plans: "Care Plans",
    nav_healthcare: "Healthcare & Clinic",
    nav_social_work: "Social Work & Visitors",
    nav_field_work: "Field Work",
    nav_stock: "Consumables Stock",
    nav_sync: "Sync Status",
    nav_analytics: "Presentation Analytics",
    nav_reports: "Reports",
    nav_accounts: "Accounts",
    nav_audit: "Audit Logs",
    nav_export: "Data Export",
    nav_settings: "Settings",
    nav_expand_sidebar: "Expand Sidebar",
    nav_collapse_sidebar: "Collapse Sidebar",
    nav_portal_manager: "Manager Portal",
    nav_portal_social_worker: "Social Worker Portal",
    nav_portal_assistant: "Assistant Portal",
    nav_my_profile: "My Profile & Settings",
    nav_logout: "Log out of System",
    nav_search_placeholder: "Search child, staff, health record, or file...",
    nav_search_hint: "Search records",

    // Language Switcher
    lang_switcher_title: "Change Language",
    lang_english: "English",
    lang_swahili: "Kiswahili",
    lang_current: "English",

    // Common Actions
    action_save: "Save",
    action_saving: "Saving...",
    action_saved: "Saved!",
    action_cancel: "Cancel",
    action_delete: "Delete",
    action_edit: "Edit",
    action_create: "Create",
    action_add: "Add",
    action_update: "Update",
    action_search: "Search",
    action_filter: "Filter",
    action_export: "Export",
    action_download: "Download",
    action_print: "Print",
    action_back: "Back",
    action_next: "Next",
    action_close: "Close",
    action_confirm: "Confirm",
    action_refresh: "Refresh",
    action_view: "View",
    action_view_profile: "View Profile",
    action_view_all: "View All",
    action_loading: "Loading...",
    action_yes: "Yes",
    action_no: "No",

    // Status & Badges
    status_active: "Active",
    status_inactive: "Inactive",
    status_recovered: "Recovered",
    status_followup: "Follow-up",
    status_critical: "Critical Deficit",
    status_warning: "Warning",
    status_success: "Success",
    status_info: "Information",
    status_demo: "Demo Record",

    // Roles
    role_manager: "Manager",
    role_social_worker: "Social Worker",
    role_assistant: "Assistant",

    // Dashboard
    dash_welcome_morning: "Good morning",
    dash_welcome_afternoon: "Good afternoon",
    dash_welcome_evening: "Good evening",
    dash_residential_children: "Residential Children",
    dash_active_staff: "Active Staff & Carers",
    dash_pantry_alerts: "Pantry & Supply Alerts",
    dash_clinical_needs: "Clinical Follow-ups",
    dash_quick_actions: "Quick Operational Actions",
    dash_recent_admissions: "Recent Child Admissions",
    dash_recent_activity: "Recent Center Operations",
    dash_kpi_subtitle: "Key operational indicators for child welfare and institutional management.",
    dash_demo_notice_title: "Tanzania PDPC Sandbox & Demo Active",
    dash_demo_notice_body: "All records are anonymized demonstration profiles for evaluation under Personal Data Protection Act 2022 Section 30.",

    // Children Registry
    children_title: "Children Registry",
    children_subtitle: "Comprehensive child welfare, background stories, health, and legal custody records.",
    children_add_btn: "Register New Child",
    children_search_placeholder: "Search child by name, case number, or guardian...",
    children_total_count: "Total Children",
    children_filter_gender: "Gender Filter",
    children_filter_all: "All Children",
    children_filter_male: "Boys",
    children_filter_female: "Girls",
    children_col_name: "Child Name",
    children_col_age: "Age / DOB",
    children_col_gender: "Gender",
    children_col_admission: "Admission Date",
    children_col_status: "Custody Status",
    children_col_actions: "Actions",
    children_empty_title: "No children found",
    children_empty_desc: "Try adjusting your search query or register a new child to get started.",

    // Staff & HR
    staff_title: "Staff & Human Resources",
    staff_subtitle: "Employee records, contracts, duty station deployments, and authorized roles.",
    staff_add_btn: "Add Staff Member",
    staff_search_placeholder: "Search staff by name, station, or position...",
    staff_col_name: "Staff Name",
    staff_col_position: "Designation / Position",
    staff_col_station: "Duty Station",
    staff_col_phone: "Phone Contact",
    staff_col_role: "System Role",

    // Healthcare
    health_title: "Healthcare & Clinical Logs",
    health_subtitle: "Medical checkups, vital trends, diagnostic tracking, and pediatric prescriptions.",
    health_new_record: "Log Medical Checkup",
    health_vitals_summary: "Clinical Vitals",
    health_temp: "Temperature",
    health_weight: "Weight",
    health_bp: "Blood Pressure",
    health_diagnosis: "Clinical Diagnosis",
    health_medications: "Prescribed Medications",
    health_allergies: "Known Allergies",
    health_facility: "Health Facility",
    health_visit_date: "Visit Date",

    // Stock & Pantry
    stock_title: "Consumables & Pantry Inventory",
    stock_subtitle: "Track pantry essentials, infant supplies, donation matching, and usage deficits.",
    stock_new_item: "Add Inventory Item",
    stock_low_warning: "Items Need Replenishment",
    stock_critical_deficit: "Critical Deficit",
    stock_in_pantry: "In Stock",
    stock_threshold: "Min Threshold",
    stock_replenish: "Replenish Stock",
    stock_unit: "Unit",

    // Settings
    settings_title: "Settings & Preferences",
    settings_subtitle: "Manage your user profile, center details, sidebar navigation modules, and language.",
    settings_tab_profile: "My Profile",
    settings_tab_sidebar: "Sidebar & Modules",
    settings_tab_demo: "Demo Suite",
    settings_tab_center: "Center Settings",
    settings_tab_pdpc: "PDPC & Data Governance",
    settings_tab_system: "System Preferences",
    settings_tab_danger: "Danger Zone",

    // System Preferences Tab
    sys_pref_date_title: "Date & Format Settings",
    sys_pref_date_desc: "Configure how dates and timestamps are formatted across the system.",
    sys_pref_date_format: "Date Format",
    sys_pref_timezone: "Detected Timezone",
    sys_pref_lang_title: "System Language & Localization",
    sys_pref_lang_desc: "Switch the application language between English and Kiswahili instantly.",
    sys_pref_lang_label: "Active System Language",
    sys_pref_save_btn: "Save Preferences",
    sys_pref_saved_toast: "System preferences saved successfully!",

    // Center Settings Tab
    center_profile_title: "Center Profile & Identity",
    center_profile_desc: "Customize your institution's name, social welfare registration, and logo. All forms, headers, letters, and reports will update dynamically.",
    center_name_label: "Center Name (Jina la Kituo)",
    center_reg_label: "Social Welfare Reg No (Namba ya Usajili)",
    center_phone_label: "Official Phone Number",
    center_email_label: "Official Email Address",
    center_address_label: "Physical Address / Location",
    center_logo_label: "Official Center Logo",
    center_presets_label: "Quick Demo Presets",

    // PDPC & Data Protection
    pdpc_banner_title: "Tanzania PDPC Compliance & Child Data Governance",
    pdpc_banner_desc: "Personal Data Protection Act No. 11 of 2022 & Law of the Child Act 2009. Orphan child records are classified as Sensitive Personal Data.",
    pdpc_act_active: "PDPA 2022 Active",
    pdpc_dpo_label: "Data Protection Officer (DPO)",
    pdpc_dpo_contact_label: "DPO Phone / Contact",
    pdpc_retention_label: "Statutory Retention Period",
    pdpc_lawful_label: "Lawful Basis for Processing",
    pdpc_view_policy: "Official Statutory Policy",

    // Social Work & Visitors Desk
    sw_title: "Social Work & Visitor Affairs Desk",
    sw_badge: "Social Welfare Desk",
    sw_subtitle: "Log visitors, manage family tracing casework, and enforce child privacy & social media safeguarding",
    sw_log_visitor_btn: "Log Child Visitor",
    sw_kpi_total_visits: "Total Visits Logged",
    sw_kpi_total_visits_sub: "Supervised & verified visits",
    sw_kpi_supervised_visits: "Supervised Visits",
    sw_kpi_supervised_sub: "Under social worker escort",
    sw_kpi_media_safeguarding: "Media Safeguarding",
    sw_kpi_media_safeguarding_val: "100% Verified",
    sw_kpi_media_safeguarding_sub: "Photo consent protocols active",
    sw_kpi_active_caseload: "Active Caseload",
    sw_kpi_active_caseload_sub: "Children with active files",
    sw_tab_visitors: "Central Visitors Register",
    sw_tab_media_privacy: "Media & Social Media Consent Directory",
    sw_table_title: "Visitor Records & Identification Log",
    sw_table_desc: "Audited contact history for all residential children",
    sw_search_placeholder: "Search visitors, child...",
    sw_all_children: "All Children",
    sw_empty_logs: "No visitor logs found matching your filters.",
    sw_col_visitor: "Visitor & Phone",
    sw_col_child: "Child Visited",
    sw_col_relationship: "Relationship",
    sw_col_date_duration: "Visit Date & Duration",
    sw_col_supervision: "Supervision",
    sw_col_purpose_obs: "Purpose & Observations",
    sw_col_actions: "Actions",
    sw_supervised_badge: "Supervised",
    sw_unsupervised_badge: "Unsupervised",
    sw_donor_only: "Donor Reports Only",
    sw_media_title: "Child Media & Social Media Privacy Protocol",
    sw_media_desc: "Overview of safeguarding permissions across all residential children to prevent unauthorized publicity.",
    sw_safeguarding_active: "Safeguarding Active",
    sw_view_casework: "View Casework",
    sw_modal_title: "Register Visitor in Central Register",
    sw_modal_desc: "Log visitor identification, relationship, and social worker observation notes",
    sw_modal_child_label: "Child Being Visited *",
    sw_modal_child_placeholder: "Select child",
    sw_modal_visitor_name: "Visitor Full Name *",
    sw_modal_relationship: "Relationship",
    sw_modal_phone: "Phone Number",
    sw_modal_datetime: "Visit Date & Time",
    sw_modal_duration: "Duration (Minutes)",
    sw_modal_purpose: "Purpose of Visit",
    sw_modal_items: "Items / Gifts Brought",
    sw_modal_observations: "Caseworker Observations & Notes",
    sw_modal_submit: "Save Visitor Record",

    // Children Extended
    children_profiles_title: "Children Profiles",
    children_profiles_desc: "Manage profiles, education, health records, and legal documents for all children in real time.",
    children_sandbox_title: "PDPC Sandbox Demo Environment",
    children_sandbox_badge: "Simulated Data",
    children_sandbox_desc: "All child records and profiles displayed here are fictitious demonstration records for evaluation under Section 30 of the PDPA 2022. No confidential child data is exposed.",
    children_cached_alert: "Showing cached profiles. Reconnecting to Firestore for live updates...",
    children_clear_filters: "Clear Filters",
    children_no_match: "No children matched your filter criteria.",
    children_none_added: "No children profiles have been added yet.",
    children_view_profile: "View Full Profile",
    children_admitted_prefix: "Admitted",
    children_gender_unspecified: "Not specified",

    // Staff Extended
    staff_page_title: "Staff & Caregivers",
    staff_page_desc: "staff members in real time",
    staff_page_loading: "Loading staff profiles...",
    staff_add_member: "Add Staff Member",
    staff_cached_alert: "Showing cached staff list. Reconnecting to Firestore for live updates...",
    staff_failed_load: "Failed to load staff",
    staff_no_match: "No staff match your filters",
    staff_no_members_yet: "No staff members yet",
    staff_adjust_filters: "Try adjusting your search or filters.",
    staff_get_started: "Get started by adding the first staff member.",
    staff_add_first: "Add First Staff Member",

    // Healthcare Extended
    health_page_title: "Center Healthcare & Clinic Logs",
    health_page_badge: "Healthcare & Clinic",
    health_page_desc: "Center-wide medical records, doctor examinations, medication schedules, and clinical follow-ups",
    health_btn_children: "Go to Children Profiles",
    health_kpi_total_visits: "Total Clinic Visits",
    health_kpi_total_sub: "Recorded medical visits",
    health_kpi_followups: "Follow-ups Scheduled",
    health_kpi_followups_sub: "Upcoming clinic appointments",
    health_search_placeholder: "Search child name, facility, diagnosis...",

    // Stock Extended
    stock_page_title: "Kitchen Supplies & Consumables Stock",
    stock_page_badge: "Stock & Pantry",
    stock_page_desc: "Track salts, rice, cooking oil, hygiene items, and daily pantry disbursement",
    stock_add_item_btn: "Add Consumable Item",
    stock_kpi_total: "Total Items",
    stock_kpi_well_stocked: "items well stocked",
    stock_kpi_low_alerts: "Low Stock Alerts",
    stock_kpi_below_min: "Below minimum reorder level",
    stock_kpi_out_stock: "Out of Stock",
    stock_kpi_procurement: "Requires immediate procurement",
    stock_kpi_value: "Est. Stock Value",
    stock_kpi_valuation: "Current pantry valuation",
    stock_warning_title: "Low Stock Warning: items need replenishment",
    stock_tab_inventory: "Consumables Inventory",
    stock_tab_matcher: "Pantry Donation Requisition Matcher",
    stock_tab_transactions: "Recent Stock In/Out Logs",

    // Search Palette & Bar
    search_input_placeholder: "Search records...",
    search_palette_placeholder: "Search children, staff, reports...",
    search_palette_start: "Start typing to search across children, staff, and reports",
    search_palette_tip: "Tip: Use Cmd+K or Ctrl+K to open search anytime",
    search_palette_results_found: "results found",
    search_palette_view_all: "View all results",

    // Filters & Sorting
    filter_search_child: "Search by child name or education...",
    filter_gender_all: "All Genders",
    filter_gender_male: "Male",
    filter_gender_female: "Female",
    filter_edu_placeholder: "Education Level",
    filter_edu_all: "All Education Levels",
    filter_edu_preschool: "Preschool",
    filter_edu_primary: "Primary",
    filter_edu_secondary: "Secondary",
    filter_edu_highschool: "High School",
    filter_edu_not_enrolled: "Not Enrolled",
    filter_sort_placeholder: "Sort by",
    filter_sort_newest: "Newest Admission",
    filter_sort_oldest: "Oldest Admission",
    filter_sort_name_asc: "Name (A → Z)",
    filter_sort_name_desc: "Name (Z → A)",
    filter_sort_age_youngest: "Youngest Age",
    filter_sort_age_oldest: "Oldest Age",
  },

  sw: {
    // Navigation & Shell
    nav_dashboard: "Dashibodi",
    nav_children: "Watoto",
    nav_staff: "Wafanyakazi na Mikataba",
    nav_care_plans: "Mipango ya Malezi",
    nav_healthcare: "Afya na Kliniki",
    nav_social_work: "Ustawi na Wageni",
    nav_field_work: "Kazi za Nyanjani",
    nav_stock: "Stoo ya Vyakula na Vifaa",
    nav_sync: "Hali ya Usawazishaji",
    nav_analytics: "Takwimu na Chati",
    nav_reports: "Ripoti Rasmi",
    nav_accounts: "Akaunti za Mfumo",
    nav_audit: "Kumbukumbu za Matukio",
    nav_export: "Kupakua Data (Export)",
    nav_settings: "Mipangilio",
    nav_expand_sidebar: "Panua Menyu",
    nav_collapse_sidebar: "Kunja Menyu",
    nav_portal_manager: "Lango la Meneja",
    nav_portal_social_worker: "Lango la Ustawi wa Jamii",
    nav_portal_assistant: "Lango la Msaidizi",
    nav_my_profile: "Wasifu Wangu & Mipangilio",
    nav_logout: "Toka Kwenye Mfumo (Logout)",
    nav_search_placeholder: "Tafuta mtoto, mfanyakazi, faili la afya au ripoti...",
    nav_search_hint: "Tafuta kumbukumbu",

    // Language Switcher
    lang_switcher_title: "Badili Lugha",
    lang_english: "Kiingereza (English)",
    lang_swahili: "Kiswahili",
    lang_current: "Kiswahili",

    // Common Actions
    action_save: "Hifadhi",
    action_saving: "Inahifadhi...",
    action_saved: "Imehifadhiwa!",
    action_cancel: "Ghairi",
    action_delete: "Futa",
    action_edit: "Hariri",
    action_create: "Tengeneza",
    action_add: "Ongeza",
    action_update: "Sasisha",
    action_search: "Tafuta",
    action_filter: "Chuja",
    action_export: "Pakua Ripoti",
    action_download: "Pakua",
    action_print: "Chapa (Print)",
    action_back: "Rudi Nyuma",
    action_next: "Endelea",
    action_close: "Funga",
    action_confirm: "Thibitisha",
    action_refresh: "Sasisha Upya",
    action_view: "Tazama",
    action_view_profile: "Tazama Wasifu",
    action_view_all: "Tazama Zote",
    action_loading: "Inapakia...",
    action_yes: "Ndiyo",
    action_no: "Hapana",

    // Status & Badges
    status_active: "Inatumika",
    status_inactive: "Imesitishwa",
    status_recovered: "Amepona",
    status_followup: "Ufuatiliaji",
    status_critical: "Upungufu Mkubwa",
    status_warning: "Tahadhari",
    status_success: "Imekamilika",
    status_info: "Taarifa",
    status_demo: "Rekodi ya Mfano",

    // Roles
    role_manager: "Meneja",
    role_social_worker: "Afisa Ustawi wa Jamii",
    role_assistant: "Msaidizi",

    // Dashboard
    dash_welcome_morning: "Habari za asubuhi",
    dash_welcome_afternoon: "Habari za mchana",
    dash_welcome_evening: "Habari za jioni",
    dash_residential_children: "Watoto Wanaoishi Kituoni",
    dash_active_staff: "Wafanyakazi & Walezi",
    dash_pantry_alerts: "Tahadhari za Stoo ya Vyakula",
    dash_clinical_needs: "Ufuatiliaji wa Kliniki",
    dash_quick_actions: "Hatua za Haraka za Utendaji",
    dash_recent_admissions: "Watoto Waliosajiliwa Hivi Karibuni",
    dash_recent_activity: "Matukio ya Hivi Karibuni Kituoni",
    dash_kpi_subtitle: "Viashiria muhimu vya utendaji kwa ajili ya ustawi wa watoto na uendeshaji wa kituo.",
    dash_demo_notice_title: "Mazingira ya Majaribio & Ulinzi wa PDPC",
    dash_demo_notice_body: "Rekodi zote ni majina ya mfano ya kiusalama kwa ajili ya tathmini chini ya Sheria ya Ulinzi wa Taarifa Binafsi ya Mwaka 2022 Kifungu cha 30.",

    // Children Registry
    children_title: "Sajili Kuu ya Watoto",
    children_subtitle: "Kumbukumbu kamili za ustawi wa watoto, historia zao, afya, na nyaraka za kisheria za ulezi.",
    children_add_btn: "Sajili Mtoto Mpya",
    children_search_placeholder: "Tafuta mtoto kwa jina, namba ya faili, au mlezi...",
    children_total_count: "Jumla ya Watoto",
    children_filter_gender: "Chuja kwa Jinsia",
    children_filter_all: "Watoto Wote",
    children_filter_male: "Wavulana",
    children_filter_female: "Wasichana",
    children_col_name: "Jina la Mtoto",
    children_col_age: "Umri / Tarehe ya Kuzaliwa",
    children_col_gender: "Jinsia",
    children_col_admission: "Tarehe ya Kupokewa",
    children_col_status: "Hali ya Ulezi",
    children_col_actions: "Hatua",
    children_empty_title: "Hakuna watoto waliopatikana",
    children_empty_desc: "Jaribu kubadilisha maneno ya utafutaji au sajili mtoto mpya kuanza.",

    // Staff & HR
    staff_title: "Wafanyakazi & Rasilimali Watu",
    staff_subtitle: "Kumbukumbu za wafanyakazi, mikataba ya kazi, vituo walivyopangiwa, na majukumu yao.",
    staff_add_btn: "Ongeza Mfanyakazi",
    staff_search_placeholder: "Tafuta mfanyakazi kwa jina, kituo, au nafasi...",
    staff_col_name: "Jina la Mfanyakazi",
    staff_col_position: "Wadhifa / Cheo",
    staff_col_station: "Kituo cha Kazi",
    staff_col_phone: "Namba ya Simu",
    staff_col_role: "Jukumu Kwenye Mfumo",

    // Healthcare
    health_title: "Kumbukumbu za Afya na Kliniki",
    health_subtitle: "Uchunguzi wa kimatibabu, vipimo vya afya, mwenendo wa maradhi, na dawa zilizotolewa kwa watoto.",
    health_new_record: "Rekodi Uchunguzi wa Afya",
    health_vitals_summary: "Vipimo vya Afya",
    health_temp: "Joto la Mwili",
    health_weight: "Uzito",
    health_bp: "Shinikizo la Damu",
    health_diagnosis: "Utambuzi wa Daktari",
    health_medications: "Dawa Zilizotolewa",
    health_allergies: "Mzio na Vyakula Vilivyokatazwa",
    health_facility: "Hospitali / Zahanati",
    health_visit_date: "Tarehe ya Uchunguzi",

    // Stock & Pantry
    stock_title: "Stoo ya Vyakula na Mahitaji",
    stock_subtitle: "Fuatilia akiba ya vyakula vikuu, nepi, michango ya wafadhili, na viwango vya upungufu.",
    stock_new_item: "Ongeza Bidhaa Kwenye Stoo",
    stock_low_warning: "Bidhaa Zinazohitaji Kuongezwa",
    stock_critical_deficit: "Upungufu Mkubwa Sana",
    stock_in_pantry: "Iliyopo Stoo",
    stock_threshold: "Kiwango cha Chini",
    stock_replenish: "Ongeza Akiba",
    stock_unit: "Kipimo",

    // Settings
    settings_title: "Mipangilio na Mapendeleo",
    settings_subtitle: "Simamia wasifu wako, taarifa za kituo, menyu za pembeni, na lugha ya mfumo.",
    settings_tab_profile: "Wasifu Wangu",
    settings_tab_sidebar: "Menyu & Moduli",
    settings_tab_demo: "Vifaa vya Majaribio",
    settings_tab_center: "Taarifa za Kituo",
    settings_tab_pdpc: "Ulinzi wa Taarifa (PDPC)",
    settings_tab_system: "Mapendeleo ya Mfumo",
    settings_tab_danger: "Eneo Hatari (Admin)",

    // System Preferences Tab
    sys_pref_date_title: "Mpangilio wa Tarehe na Miundo",
    sys_pref_date_desc: "Weka jinsi tarehe na saa zitakavyoonekana kwenye mfumo mzima.",
    sys_pref_date_format: "Muundo wa Tarehe",
    sys_pref_timezone: "Saa ya Eneo Lililogunduliwa",
    sys_pref_lang_title: "Lugha ya Mfumo (Language)",
    sys_pref_lang_desc: "Badili lugha ya mfumo mzima kati ya Kiswahili na Kiingereza papo hapo.",
    sys_pref_lang_label: "Lugha Inayotumika Sasa",
    sys_pref_save_btn: "Hifadhi Mapendeleo",
    sys_pref_saved_toast: "Mapendeleo ya mfumo yamehifadhiwa kikamilifu!",

    // Center Settings Tab
    center_profile_title: "Wasifu na Utambulisho wa Kituo",
    center_profile_desc: "Binafsisha jina la kituo chako, namba ya usajili wa ustawi wa jamii, na nembo. Fomu zote, ripoti na barua zitasasishwa moja kwa moja.",
    center_name_label: "Jina la Kituo (Center Name)",
    center_reg_label: "Namba ya Usajili Ustawi wa Jamii",
    center_phone_label: "Namba Rasmi ya Simu",
    center_email_label: "Barua Pepe Rasmi",
    center_address_label: "Anwani na Mahali Kituo Kilipo",
    center_logo_label: "Nembo Rasmi ya Kituo",
    center_presets_label: "Mifano ya Haraka ya Vituo",

    // PDPC & Data Protection
    pdpc_banner_title: "Uzingatiaji wa PDPC Tanzania & Ulinzi wa Taarifa za Watoto",
    pdpc_banner_desc: "Sheria ya Ulinzi wa Taarifa Binafsi Na. 11 ya Mwaka 2022 & Sheria ya Mtoto 2009. Kumbukumbu za watoto yatima ni Sensitive Personal Data.",
    pdpc_act_active: "PDPA 2022 Imewashwa",
    pdpc_dpo_label: "Afisa Ulinzi wa Taarifa (DPO)",
    pdpc_dpo_contact_label: "Simu / Mawasiliano ya DPO",
    pdpc_retention_label: "Muda wa Kisheria wa Kuhifadhi Rekodi",
    pdpc_lawful_label: "Msingi wa Kisheria wa Kuchakata Taarifa",
    pdpc_view_policy: "Sera & Mwongozo Rasmi wa Kisheria",

    // Social Work & Visitors Desk
    sw_title: "Ustawi wa Jamii & Daftari la Wageni",
    sw_badge: "Dawati la Ustawi wa Jamii",
    sw_subtitle: "Sajili wageni, simamia ufuatiliaji wa familia, na uzingatie ulinzi wa faragha ya watoto na picha zao",
    sw_log_visitor_btn: "Sajili Mgeni wa Mtoto",
    sw_kpi_total_visits: "Jumla ya Wageni Waliosajiliwa",
    sw_kpi_total_visits_sub: "Wageni waliosimamiwa na kuthibitishwa",
    sw_kpi_supervised_visits: "Wageni Waliosimamiwa",
    sw_kpi_supervised_sub: "Chini ya uangalizi wa afisa ustawi",
    sw_kpi_media_safeguarding: "Ulinzi wa Picha na Mitandao",
    sw_kpi_media_safeguarding_val: "100% Imethibitishwa",
    sw_kpi_media_safeguarding_sub: "Itifaki za idhini ya picha zinafanya kazi",
    sw_kpi_active_caseload: "Mafaili Hai ya Watoto",
    sw_kpi_active_caseload_sub: "Watoto wenye ufuatiliaji hai",
    sw_tab_visitors: "Daftari Kuu la Wageni",
    sw_tab_media_privacy: "Orodha ya Idhini ya Picha na Mitandao",
    sw_table_title: "Kumbukumbu za Wageni na Utambulisho",
    sw_table_desc: "Kumbukumbu zilizokaguliwa za mawasiliano ya watoto wote kituoni",
    sw_search_placeholder: "Tafuta wageni, mtoto...",
    sw_all_children: "Watoto Wote",
    sw_empty_logs: "Hakuna kumbukumbu za wageni zilizolingana na vichujio vyako.",
    sw_col_visitor: "Mgeni & Simu",
    sw_col_child: "Mtoto Aliyetembelewa",
    sw_col_relationship: "Uhusiano",
    sw_col_date_duration: "Tarehe na Muda",
    sw_col_supervision: "Usimamizi",
    sw_col_purpose_obs: "Madhumuni na Uchunguzi",
    sw_col_actions: "Hatua",
    sw_supervised_badge: "Alisimamiwa",
    sw_unsupervised_badge: "Hakusimamiwa",
    sw_donor_only: "Ripoti za Wafadhili Tu",
    sw_media_title: "Itifaki ya Ulinzi wa Watoto Kwenye Vyombo vya Habari na Mitandao",
    sw_media_desc: "Muhtasari wa vibali vya ulinzi kwa watoto wote ili kuzuia uchapishaji usioidhinishwa wa picha zao.",
    sw_safeguarding_active: "Ulinzi Unaendelea",
    sw_view_casework: "Tazama Faili la Mtoto",
    sw_modal_title: "Sajili Mgeni Kwenye Daftari Kuu",
    sw_modal_desc: "Rekodi utambulisho wa mgeni, uhusiano wake na mtoto, na maoni ya afisa ustawi",
    sw_modal_child_label: "Mtoto Anayetutembelewa *",
    sw_modal_child_placeholder: "Chagua mtoto",
    sw_modal_visitor_name: "Jina Kamili la Mgeni *",
    sw_modal_relationship: "Uhusiano",
    sw_modal_phone: "Namba ya Simu",
    sw_modal_datetime: "Tarehe na Saa ya Ujio",
    sw_modal_duration: "Muda Kituoni (Dakika)",
    sw_modal_purpose: "Madhumuni ya Ziara",
    sw_modal_items: "Vitu / Zawadi Zilizoletwa",
    sw_modal_observations: "Uchunguzi na Maoni ya Afisa Ustawi",
    sw_modal_submit: "Hifadhi Taarifa za Mgeni",

    // Children Extended
    children_profiles_title: "Wasifu wa Watoto",
    children_profiles_desc: "Simamia wasifu, elimu, rekodi za afya, na nyaraka za kisheria kwa watoto wote kwa wakati halisi.",
    children_sandbox_title: "Mazingira ya Majaribio (PDPC Sandbox)",
    children_sandbox_badge: "Taarifa za Mfano",
    children_sandbox_desc: "Rekodi na wasifu wote wa watoto unaoonekana hapa ni taarifa za kubuni kwa ajili ya mafunzo na maonyesho ya mfumo kulingana na Kifungu cha 30 cha Sheria ya PDPA 2022. Hakuna taarifa halisi au za siri zinazofichuliwa.",
    children_cached_alert: "Inaonyesha wasifu uliohifadhiwa awali. Inaunganisha tena Firestore kwa taarifa mpya...",
    children_clear_filters: "Futa Vichujio",
    children_no_match: "Hakuna watoto waliolingana na vigezo ulivyochagua.",
    children_none_added: "Bado hakuna wasifu wa mtoto uliosajiliwa kwenye mfumo.",
    children_view_profile: "Tazama Wasifu Kamili",
    children_admitted_prefix: "Alipokewa",
    children_gender_unspecified: "Haijabainishwa",

    // Staff Extended
    staff_page_title: "Wafanyakazi & Walezi",
    staff_page_desc: "wafanyakazi kwa wakati halisi",
    staff_page_loading: "Inapakia wasifu wa wafanyakazi...",
    staff_add_member: "Ongeza Mfanyakazi",
    staff_cached_alert: "Inaonyesha orodha ya wafanyakazi iliyohifadhiwa awali. Inaunganisha tena Firestore...",
    staff_failed_load: "Imeshindwa kupakia wafanyakazi",
    staff_no_match: "Hakuna mfanyakazi anayelingana na vichujio vyako",
    staff_no_members_yet: "Bado hakuna wafanyakazi kwenye mfumo",
    staff_adjust_filters: "Jaribu kubadilisha maneno ya utafutaji au vichujio.",
    staff_get_started: "Anza kwa kusajili mfanyakazi wa kwanza.",
    staff_add_first: "Sajili Mfanyakazi wa Kwanza",

    // Healthcare Extended
    health_page_title: "Kumbukumbu za Afya na Kliniki ya Kituo",
    health_page_badge: "Afya na Matibabu",
    health_page_desc: "Rekodi za matibabu ya kituo mzima, vipimo vya daktari, ratiba za dawa, na ufuatiliaji wa kliniki",
    health_btn_children: "Nenda Kwenye Wasifu wa Watoto",
    health_kpi_total_visits: "Jumla ya Ziara za Kliniki",
    health_kpi_total_sub: "Ziara zote za matibabu zilizorekodiwa",
    health_kpi_followups: "Ufuatiliaji Ulioratibiwa",
    health_kpi_followups_sub: "Miadi ya kliniki inayokuja",
    health_search_placeholder: "Tafuta jina la mtoto, hospitali, utambuzi...",

    // Stock Extended
    stock_page_title: "Stoo ya Vyakula na Mahitaji ya Kituo",
    stock_page_badge: "Stoo & Vyakula",
    stock_page_desc: "Fuatilia chumvi, mchele, mafuta ya kupikia, sabuni, na matumizi ya kila siku ya stoo",
    stock_add_item_btn: "Ongeza Bidhaa Kwenye Stoo",
    stock_kpi_total: "Jumla ya Bidhaa",
    stock_kpi_well_stocked: "bidhaa zenye akiba ya kutosha",
    stock_kpi_low_alerts: "Tahadhari za Upungufu",
    stock_kpi_below_min: "Chini ya kiwango cha chini",
    stock_kpi_out_stock: "Zimekwisha Kabisa",
    stock_kpi_procurement: "Zinahitaji kununuliwa mara moja",
    stock_kpi_value: "Thamani ya Stoo",
    stock_kpi_valuation: "Thamani ya jumla ya bidhaa zilizopo",
    stock_warning_title: "Tahadhari ya Upungufu: bidhaa zinahitaji kuongezwa",
    stock_tab_inventory: "Orodha ya Vyakula na Vifaa",
    stock_tab_matcher: "Kulinganisha Mahitaji na Michango",
    stock_tab_transactions: "Kumbukumbu za Kuingiza na Kutoa Bidhaa",

    // Search Palette & Bar
    search_input_placeholder: "Tafuta kumbukumbu...",
    search_palette_placeholder: "Tafuta watoto, wafanyakazi, ripoti...",
    search_palette_start: "Anza kuandika ili kutafuta watoto, wafanyakazi na ripoti",
    search_palette_tip: "Kidokezo: Tumia Cmd+K au Ctrl+K kufungua utafutaji",
    search_palette_results_found: "matokeo yamepatikana",
    search_palette_view_all: "Tazama matokeo yote",

    // Filters & Sorting
    filter_search_child: "Tafuta kwa jina la mtoto au ngazi ya elimu...",
    filter_gender_all: "Jinsia Zote",
    filter_gender_male: "Wavulana",
    filter_gender_female: "Wasichana",
    filter_edu_placeholder: "Ngazi ya Elimu",
    filter_edu_all: "Ngazi Zote za Elimu",
    filter_edu_preschool: "Chekechea / Awali",
    filter_edu_primary: "Shule ya Msingi",
    filter_edu_secondary: "Shule ya Sekondari",
    filter_edu_highschool: "Kidato cha 5 & 6",
    filter_edu_not_enrolled: "Hajaandikishwa Shuleni",
    filter_sort_placeholder: "Panga kwa",
    filter_sort_newest: "Waliopokewa Hivi Karibuni",
    filter_sort_oldest: "Waliopokewa Awali",
    filter_sort_name_asc: "Jina (A → Z)",
    filter_sort_name_desc: "Jina (Z → A)",
    filter_sort_age_youngest: "Umri Mdogo Zaidi",
    filter_sort_age_oldest: "Umri Mkubwa Zaidi",
  },
};

export type TranslationKey = keyof Translations;
