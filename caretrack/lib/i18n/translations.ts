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

  // Care Plans
  care_plans_title: string;
  care_plans_badge: string;
  care_plans_subtitle: string;
  care_plans_btn_children: string;
  care_plans_kpi_total: string;
  care_plans_kpi_total_sub: string;
  care_plans_kpi_active: string;
  care_plans_kpi_active_sub: string;
  care_plans_kpi_review: string;
  care_plans_kpi_review_sub: string;
  care_plans_kpi_achieved: string;
  care_plans_kpi_achieved_sub: string;
  care_plans_search_placeholder: string;
  care_plans_filter_status: string;
  care_plans_status_all: string;
  care_plans_status_active: string;
  care_plans_status_in_review: string;
  care_plans_status_completed: string;
  care_plans_status_needs_revision: string;
  care_plans_empty_title: string;
  care_plans_empty_desc: string;
  care_plans_academic_goal: string;
  care_plans_action_steps: string;
  care_plans_completed_of: string;
  care_plans_review_date: string;
  care_plans_view_profile: string;

  // Analytics & Presentation
  analytics_title: string;
  analytics_board_ready: string;
  analytics_subtitle: string;
  analytics_light: string;
  analytics_dark: string;
  analytics_btn_fullscreen: string;
  analytics_btn_exit: string;
  analytics_kpi_children: string;
  analytics_kpi_children_sub: string;
  analytics_kpi_workforce: string;
  analytics_kpi_workforce_sub: string;
  analytics_kpi_plans: string;
  analytics_kpi_plans_sub: string;
  analytics_kpi_stock: string;
  analytics_kpi_stock_sub: string;
  analytics_kpi_clinic: string;
  analytics_kpi_clinic_sub: string;
  analytics_demographics_title: string;
  analytics_demographics_desc: string;
  analytics_age_cohorts: string;
  analytics_gender_split: string;

  // Reports
  reports_title: string;
  reports_subtitle: string;
  reports_btn_refresh: string;
  reports_btn_pdf_builder: string;
  reports_banner_badge_vector: string;
  reports_banner_badge_format: string;
  reports_banner_title: string;
  reports_banner_desc: string;
  reports_banner_btn_launch: string;
  reports_tab_compliance: string;
  reports_tab_donor: string;
  reports_kpi_all: string;
  reports_kpi_completed: string;
  reports_kpi_drafts: string;

  // Accounts
  accounts_title: string;
  accounts_subtitle: string;
  accounts_btn_refresh: string;
  accounts_btn_create: string;
  accounts_kpi_total: string;
  accounts_kpi_active: string;
  accounts_kpi_inactive: string;
  accounts_security_notice: string;
  accounts_search_placeholder: string;
  accounts_filter_role_all: string;
  accounts_filter_status_all: string;
  accounts_showing_count: string;
  accounts_empty_title: string;
  accounts_empty_desc: string;
  accounts_badge_you: string;
  accounts_joined_prefix: string;

  // Audit
  audit_title: string;
  audit_subtitle: string;
  audit_retention_notice_title: string;
  audit_retention_notice_body: string;
  audit_search_placeholder: string;
  audit_btn_refresh: string;
  audit_btn_export_csv: string;
  audit_filter_category: string;
  audit_filter_timeframe: string;
  audit_filter_actor: string;
  audit_timeframe_all: string;
  audit_timeframe_today: string;
  audit_timeframe_week: string;
  audit_timeframe_month: string;
  audit_showing_logs: string;
  audit_filtered_badge: string;
  audit_clear_filters: string;
  audit_table_title: string;
  audit_table_recorded_events: string;
  audit_page_info: string;
  audit_btn_prev: string;
  audit_btn_next: string;
  audit_empty_match_title: string;
  audit_empty_match_desc: string;
  audit_empty_all_title: string;
  audit_empty_all_desc: string;

  // Export & Backup
  export_title: string;
  export_subtitle: string;
  export_dossier_badge: string;
  export_dossier_compliance: string;
  export_dossier_title: string;
  export_dossier_desc: string;
  export_dossier_btn: string;
  export_dossier_loading: string;
  export_secure_title: string;
  export_secure_instant: string;
  export_secure_desc: string;
  export_modules_heading: string;
  export_card_children_title: string;
  export_card_children_desc: string;
  export_card_staff_title: string;
  export_card_staff_desc: string;
  export_card_reports_title: string;
  export_card_reports_desc: string;
  export_strip_doc_title: string;
  export_strip_doc_desc: string;
  export_strip_excel_title: string;
  export_strip_excel_desc: string;
  export_strip_csv_title: string;
  export_strip_csv_desc: string;
  export_strip_audit_title: string;
  export_strip_audit_desc: string;
  export_card_records: string;
  export_card_last_exported: string;
  export_card_format_label: string;
  export_card_cols_title: string;
  export_card_cols_selected: string;
  export_card_select_all: string;
  export_card_deselect_all: string;
  export_card_preview_btn: string;
  export_card_btn_now: string;
  export_card_generating: string;
  export_card_select_hint: string;

  // Danger Zone & Backup in Settings
  danger_zone_title: string;
  danger_zone_subtitle: string;
  danger_zone_manager_only: string;
  danger_backup_title: string;
  danger_backup_desc: string;
  danger_backup_btn: string;
  danger_backup_backing_up: string;
  danger_restore_title: string;
  danger_restore_desc: string;
  danger_restore_btn_select: string;
  danger_restore_btn_replace: string;
  danger_restore_preview_title: string;
  danger_restore_confirm_btn: string;
  danger_wipe_title: string;
  danger_wipe_desc: string;
  danger_wipe_confirm_notice: string;
  danger_wipe_btn_show: string;
  danger_wipe_btn_cancel: string;
  danger_wipe_btn_execute: string;

  // System Engine Specifications in Settings
  sys_engine_title: string;
  sys_engine_desc: string;
  sys_engine_framework: string;
  sys_engine_runtime: string;
  sys_engine_version: string;
  sys_engine_platform: string;
  sys_engine_pdpc_status: string;

  // Field Work Desk
  fw_title: string;
  fw_subtitle: string;
  fw_cloud_connected: string;
  fw_offline_active: string;
  fw_live_ready: string;
  fw_cached_badge: string;
  fw_banner_online_desc: string;
  fw_banner_offline_desc: string;
  fw_btn_sync_pending: string;
  fw_btn_new_visit: string;
  fw_kpi_visits: string;
  fw_kpi_visits_sub: string;
  fw_kpi_reintegration: string;
  fw_kpi_reintegration_sub: string;
  fw_kpi_queue: string;
  fw_kpi_queue_sub: string;
  fw_kpi_cached: string;
  fw_kpi_cached_sub: string;
  fw_register_title: string;
  fw_register_desc: string;
  fw_search_placeholder: string;
  fw_filter_all_children: string;
  fw_no_visits: string;
  fw_guardian_label: string;
  fw_living_conditions: string;
  fw_support_needs: string;
  fw_action_plan: string;
  fw_visited_by: string;
  fw_by: string;
  fw_next_visit: string;
  fw_reintegration_prefix: string;
  fw_badge_offline: string;
  fw_badge_cloud: string;
  fw_modal_title: string;
  fw_modal_desc: string;
  fw_form_child: string;
  fw_form_guardian: string;
  fw_form_relationship: string;
  fw_form_village: string;
  fw_form_phone: string;
  fw_form_living_rating: string;
  fw_form_reintegration: string;
  fw_form_observations: string;
  fw_form_observations_placeholder: string;
  fw_form_action_plan: string;
  fw_form_action_plan_placeholder: string;
  fw_form_date: string;
  fw_form_next_date: string;
  fw_form_btn_save_online: string;
  fw_form_btn_save_offline: string;

  // Offline Sync Dashboard
  sync_title: string;
  sync_subtitle: string;
  sync_btn_refresh: string;
  sync_btn_sync_now: string;
  sync_syncing: string;
  sync_banner_offline_title: string;
  sync_banner_offline_desc: string;
  sync_kpi_pending: string;
  sync_kpi_conflicts: string;
  sync_kpi_failed: string;
  sync_kpi_synced: string;
  sync_tab_all: string;
  sync_tab_conflicts: string;
  sync_tab_failed: string;
  sync_tab_synced: string;
  sync_clear_failed: string;
  sync_clear_completed: string;
  sync_empty_title: string;
  sync_empty_online_desc: string;
  sync_empty_offline_desc: string;
  sync_empty_badge_online: string;
  sync_empty_badge_offline: string;
  sync_guide_title: string;
  sync_guide_desc: string;
  sync_guide_works_title: string;
  sync_guide_queued_title: string;
  sync_guide_requires_title: string;
  sync_history_title: string;
  sync_history_empty: string;
  sync_history_clear: string;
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

    // Care Plans
    care_plans_title: "Child Care Plans",
    care_plans_badge: "Care Plans & Goals",
    care_plans_subtitle: "Center-wide monitoring of individual child education goals and case milestones",
    care_plans_btn_children: "Go to Children List",
    care_plans_kpi_total: "Total Plans",
    care_plans_kpi_total_sub: "Across all active children",
    care_plans_kpi_active: "Active Plans",
    care_plans_kpi_active_sub: "Ongoing interventions",
    care_plans_kpi_review: "Under Review",
    care_plans_kpi_review_sub: "Scheduled for case evaluation",
    care_plans_kpi_achieved: "Goals Achieved",
    care_plans_kpi_achieved_sub: "Milestones completed",
    care_plans_search_placeholder: "Search by child name, plan title, or education level...",
    care_plans_filter_status: "Filter Status",
    care_plans_status_all: "All Statuses",
    care_plans_status_active: "Active Plans",
    care_plans_status_in_review: "In Review",
    care_plans_status_completed: "Completed",
    care_plans_status_needs_revision: "Needs Revision",
    care_plans_empty_title: "No Care Plans Found",
    care_plans_empty_desc: "Try adjusting your search query or status filter.",
    care_plans_academic_goal: "Academic Goal",
    care_plans_action_steps: "Action Steps",
    care_plans_completed_of: "of completed",
    care_plans_review_date: "Review Date",
    care_plans_view_profile: "View Child Profile",

    // Analytics & Presentation
    analytics_title: "Executive Analytics",
    analytics_board_ready: "Board Ready",
    analytics_subtitle: "Comprehensive Welfare Metrics & Center Operations",
    analytics_light: "Light",
    analytics_dark: "Dark",
    analytics_btn_fullscreen: "Fullscreen Presentation Mode",
    analytics_btn_exit: "Exit Presentation",
    analytics_kpi_children: "Children",
    analytics_kpi_children_sub: "Active residential children",
    analytics_kpi_workforce: "Workforce",
    analytics_kpi_workforce_sub: "Staff, mothers & caregivers",
    analytics_kpi_plans: "Care Plans",
    analytics_kpi_plans_sub: "Active development goals",
    analytics_kpi_stock: "Stock Supplies",
    analytics_kpi_stock_sub: "Consumable pantry items",
    analytics_kpi_clinic: "Clinic Visits",
    analytics_kpi_clinic_sub: "Pediatric checkups & care",
    analytics_demographics_title: "Child Age Distribution & Gender Ratio",
    analytics_demographics_desc: "Resident breakdown across age cohorts and gender proportions",
    analytics_age_cohorts: "Age Cohorts",
    analytics_gender_split: "Gender Split",

    // Reports
    reports_title: "Report Center & Donor Documents",
    reports_subtitle: "Visual infographics for donors and stakeholders, individual child dossiers, and official compliance reports.",
    reports_btn_refresh: "Refresh",
    reports_btn_pdf_builder: "Custom PDF Builder",
    reports_banner_badge_vector: "Vector Charts & Layout Designer",
    reports_banner_badge_format: "Official Center Format",
    reports_banner_title: "PDF Report Builder & Designer",
    reports_banner_desc: "Design custom reports, select themes, toggle demographic pie charts & age breakdown bars, and generate print-ready PDFs with official signature seals.",
    reports_banner_btn_launch: "Launch PDF Designer",
    reports_tab_compliance: "Generated Compliance Reports",
    reports_tab_donor: "Executive Donor & Stakeholder Report",
    reports_kpi_all: "All Generated Reports",
    reports_kpi_completed: "Completed & Exported",
    reports_kpi_drafts: "Draft Reports",

    // Accounts
    accounts_title: "Account Management",
    accounts_subtitle: "Manage system user accounts and access levels",
    accounts_btn_refresh: "Refresh",
    accounts_btn_create: "Create Account",
    accounts_kpi_total: "Total Accounts",
    accounts_kpi_active: "Active Accounts",
    accounts_kpi_inactive: "Inactive Accounts",
    accounts_security_notice: "Only grant Manager access to trusted senior staff. Managers have full control over all system data including the ability to delete records.",
    accounts_search_placeholder: "Search by name or email...",
    accounts_filter_role_all: "All Roles",
    accounts_filter_status_all: "All Status",
    accounts_showing_count: "accounts",
    accounts_empty_title: "No accounts found",
    accounts_empty_desc: "Create the first account using the button above.",
    accounts_badge_you: "You",
    accounts_joined_prefix: "Joined",

    // Audit
    audit_title: "System Audit Log",
    audit_subtitle: "Comprehensive audit trail of all security, child, staff, account, and report activities.",
    audit_retention_notice_title: "Log Retention Policy",
    audit_retention_notice_body: "Audit logs are securely stored for 90 days for security compliance and center accountability. Actions are recorded in real-time and cannot be altered or deleted.",
    audit_search_placeholder: "Search logs by actor, target name or action...",
    audit_btn_refresh: "Refresh",
    audit_btn_export_csv: "Export CSV",
    audit_filter_category: "Category",
    audit_filter_timeframe: "Timeframe",
    audit_filter_actor: "Performed By",
    audit_timeframe_all: "All Time",
    audit_timeframe_today: "Today",
    audit_timeframe_week: "Past 7 Days",
    audit_timeframe_month: "Past 30 Days",
    audit_showing_logs: "logs",
    audit_filtered_badge: "Filtered",
    audit_clear_filters: "Clear Filters",
    audit_table_title: "System Audit Trail",
    audit_table_recorded_events: "Recorded Events",
    audit_page_info: "Page",
    audit_btn_prev: "Previous",
    audit_btn_next: "Next",
    audit_empty_match_title: "No Matching Audit Logs",
    audit_empty_match_desc: "No system actions matched your selected filters. Try broadening your date range or search query.",
    audit_empty_all_title: "No Audit Logs Yet",
    audit_empty_all_desc: "System actions such as adding children, updating staff, creating accounts, or logging in will automatically be recorded here.",

    // Export & Backup
    export_title: "Data Backup & Export",
    export_subtitle: "Export system records as styled Excel spreadsheets, CSV data, or Official Center Document Dossiers for government compliance, board reviews, and donor briefs.",
    export_dossier_badge: "Official Center Document Format",
    export_dossier_compliance: "Compliance Ready",
    export_dossier_title: "Official Dossier",
    export_dossier_desc: "Generates a comprehensive executive document formatted with official letterhead, leadership details, mission, vision, leadership roster, full child admissions registry, staff contracts, and pantry stock.",
    export_dossier_btn: "Export Official Center Dossier (.doc / .html)",
    export_dossier_loading: "Building Official Dossier…",
    export_secure_title: "Secure Client-Side Export",
    export_secure_instant: "Instant",
    export_secure_desc: "All files are generated directly on your device from live Firestore data. Choose between Excel (.xlsx) with styled headers, Universal CSV, or Official Document (.doc) format with full center descriptions.",
    export_modules_heading: "Module-Specific Exports",
    export_card_children_title: "Children Profiles",
    export_card_children_desc: "Export comprehensive child records including admission details, age, status, birthplaces, and life story backgrounds.",
    export_card_staff_title: "Staff & Governance Records",
    export_card_staff_desc: "Export registered staff profiles, contact information, duty stations, contract IDs, and employment roles.",
    export_card_reports_title: "Generated Reports & Compliance Logs",
    export_card_reports_desc: "Export metadata logs of all completed statutory reports, donor summaries, and drafts.",
    export_strip_doc_title: "Document Format",
    export_strip_doc_desc: "Official letterhead & center info",
    export_strip_excel_title: "Styled Excel",
    export_strip_excel_desc: "Colored headers & auto-widths",
    export_strip_csv_title: "Universal CSV",
    export_strip_csv_desc: "Google Sheets & Numbers ready",
    export_strip_audit_title: "Full Audit Trail",
    export_strip_audit_desc: "Every export logged for compliance",
    export_card_records: "records",
    export_card_last_exported: "Last exported",
    export_card_format_label: "Export Format",
    export_card_cols_title: "Columns to Export",
    export_card_cols_selected: "selected",
    export_card_select_all: "Select all",
    export_card_deselect_all: "Deselect all",
    export_card_preview_btn: "Data Preview",
    export_card_btn_now: "Export",
    export_card_generating: "Generating",
    export_card_select_hint: "Select at least one column above to enable export",

    // Danger Zone & Backup in Settings
    danger_zone_title: "Admin Danger Zone",
    danger_zone_subtitle: "These actions are irreversible. Always download a backup before making destructive changes.",
    danger_zone_manager_only: "Manager Only",
    danger_backup_title: "Download Full Database Backup",
    danger_backup_desc: "Exports all Firestore collections as a structured JSON file. Store securely — this contains all child, staff, and case records.",
    danger_backup_btn: "Download Backup (.json)",
    danger_backup_backing_up: "Backing up…",
    danger_restore_title: "Restore from Backup",
    danger_restore_desc: "Upload a previously downloaded backup .json file to re-import all records. Existing documents with the same ID will be overwritten.",
    danger_restore_btn_select: "Select Backup File (.json)",
    danger_restore_btn_replace: "Replace Backup File",
    danger_restore_preview_title: "Backup Preview",
    danger_restore_confirm_btn: "Confirm Restore",
    danger_wipe_title: "Wipe All System Data",
    danger_wipe_desc: "This permanently deletes every record in all collections — children, staff, reports, care plans, medical records, and more. User accounts in Firebase Auth are not affected. This action cannot be undone.",
    danger_wipe_confirm_notice: "Final confirmation required. Type the exact phrase to unlock the wipe button.",
    danger_wipe_btn_show: "I understand — Show Wipe Controls",
    danger_wipe_btn_cancel: "Cancel",
    danger_wipe_btn_execute: "Wipe All Data",

    // System Engine Specifications in Settings
    sys_engine_title: "System Environment & Engine Specifications",
    sys_engine_desc: "Runtime framework, build engine, and data protection governance architecture.",
    sys_engine_framework: "Next.js 16.2.10 (Turbopack Engine)",
    sys_engine_runtime: "React 19.0.0 & Node.js Production Architecture",
    sys_engine_version: "CareTrack Enterprise v2.0.0 (Bilingual & PDPC Ready)",
    sys_engine_platform: "Cloud Firestore Distributed Real-Time Architecture",
    sys_engine_pdpc_status: "PDPC Act 2022 Compliant (Tanzania)",

    // Field Work Desk
    fw_title: "Field Work & Offline Home Visits Desk",
    fw_subtitle: "Conduct community assessments, family tracing, and sync reports seamlessly with or without internet connection.",
    fw_cloud_connected: "Field Work Cloud Connected",
    fw_offline_active: "Offline Field Mode Active",
    fw_live_ready: "Live Sync Ready",
    fw_cached_badge: "Local Storage Cached",
    fw_banner_online_desc: "Conduct community visits and sync reports in real-time to center headquarters.",
    fw_banner_offline_desc: "You can freely record family tracing visits in rural villages. Reports will automatically sync once internet returns.",
    fw_btn_sync_pending: "Sync {count} Pending",
    fw_btn_new_visit: "New Home Visit",
    fw_kpi_visits: "COMMUNITY VISITS",
    fw_kpi_visits_sub: "Family assessments conducted",
    fw_kpi_reintegration: "HIGH REINTEGRATION",
    fw_kpi_reintegration_sub: "Stable home environments",
    fw_kpi_queue: "PENDING OFFLINE QUEUE",
    fw_kpi_queue_sub: "Queued on device",
    fw_kpi_cached: "CACHED CHILDREN",
    fw_kpi_cached_sub: "Available for offline search",
    fw_register_title: "Community Home Visits & Family Tracing Register",
    fw_register_desc: "Field worker assessments, household viability, and follow-up reintegration plans",
    fw_search_placeholder: "Search village, child, guardian...",
    fw_filter_all_children: "All Children",
    fw_no_visits: "No home visits recorded yet. Click \"New Home Visit\" to start an assessment.",
    fw_guardian_label: "Guardian / Household Head",
    fw_living_conditions: "Living Conditions",
    fw_support_needs: "Support Needs Identified:",
    fw_action_plan: "Action Plan:",
    fw_visited_by: "Visited",
    fw_by: "by",
    fw_next_visit: "Next",
    fw_reintegration_prefix: "Reintegration",
    fw_badge_offline: "Offline",
    fw_badge_cloud: "Cloud Synced",
    fw_modal_title: "Record Community Home Visit",
    fw_modal_desc: "Fill out household assessment. Works completely offline when network is disconnected.",
    fw_form_child: "Child Being Assessed *",
    fw_form_guardian: "Guardian / Household Head *",
    fw_form_relationship: "Relationship",
    fw_form_village: "Village / Street Address *",
    fw_form_phone: "Guardian Phone Number",
    fw_form_living_rating: "Living Conditions Rating",
    fw_form_reintegration: "Reintegration Viability",
    fw_form_observations: "Key Caseworker Observations *",
    fw_form_observations_placeholder: "Describe the visit atmosphere, child's relationship with guardian, emotional state...",
    fw_form_action_plan: "Social Worker Action Plan",
    fw_form_action_plan_placeholder: "Next steps: School transfer, food assistance package, home repairs...",
    fw_form_date: "Date of Visit",
    fw_form_next_date: "Next Recommended Visit",
    fw_form_btn_save_online: "Sync & Save Report",
    fw_form_btn_save_offline: "Save to Offline Device Memory",

    // Offline Sync Dashboard
    sync_title: "Offline Sync Dashboard",
    sync_subtitle: "Manage pending offline operations, resolve conflicts, and view sync history",
    sync_btn_refresh: "Refresh",
    sync_btn_sync_now: "Sync Now",
    sync_syncing: "Syncing...",
    sync_banner_offline_title: "Working Offline",
    sync_banner_offline_desc: "All child and staff profile modifications are saved locally and will sync automatically when internet connectivity restores.",
    sync_kpi_pending: "Pending",
    sync_kpi_conflicts: "Conflicts",
    sync_kpi_failed: "Failed",
    sync_kpi_synced: "Synced",
    sync_tab_all: "All Operations",
    sync_tab_conflicts: "Conflicts",
    sync_tab_failed: "Failed",
    sync_tab_synced: "Synced",
    sync_clear_failed: "Clear Failed",
    sync_clear_completed: "Clear Completed",
    sync_empty_title: "Offline Queue is Clear",
    sync_empty_online_desc: "All pending operations have been successfully synced to Firestore.",
    sync_empty_offline_desc: "No pending offline actions. Any new writes performed offline will appear here.",
    sync_empty_badge_online: "fully up to date",
    sync_empty_badge_offline: "ready for offline work",
    sync_guide_title: "Offline Capabilities Matrix",
    sync_guide_desc: "CareTrack automatically handles network dropouts. Here is what is available when offline:",
    sync_guide_works_title: "Fully Available Offline (Cache)",
    sync_guide_queued_title: "Queued Offline (Auto-syncs when online)",
    sync_guide_requires_title: "Requires Active Connection",
    sync_history_title: "Sync History Log",
    sync_history_empty: "No sync history recorded yet. Runs are logged after each automatic or manual sync.",
    sync_history_clear: "Clear Log",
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

    // Care Plans
    care_plans_title: "Mipango ya Malezi ya Watoto",
    care_plans_badge: "Mpango wa Malezi",
    care_plans_subtitle: "Ufuatiliaji wa malengo ya elimu, makuzi na hatua za maendeleo kwa kila mtoto kituoni",
    care_plans_btn_children: "Nenda Orodha ya Watoto",
    care_plans_kpi_total: "Jumla ya Mipango",
    care_plans_kpi_total_sub: "Kwa watoto wote kituoni",
    care_plans_kpi_active: "Mipango Inayoendelea",
    care_plans_kpi_active_sub: "Uingiliaji na malezi yanayoendelea",
    care_plans_kpi_review: "Inayosubiri Mapitio",
    care_plans_kpi_review_sub: "Imeratibiwa kutathminiwa upya",
    care_plans_kpi_achieved: "Malengo Yaliyotimia",
    care_plans_kpi_achieved_sub: "Hatua zilizokamilika kikamilifu",
    care_plans_search_placeholder: "Tafuta jina la mtoto, jina la mpango, au ngazi ya elimu...",
    care_plans_filter_status: "Chuja Hali",
    care_plans_status_all: "Hali Zote",
    care_plans_status_active: "Mipango Inayoendelea",
    care_plans_status_in_review: "Inayosubiri Mapitio",
    care_plans_status_completed: "Imekamilika",
    care_plans_status_needs_revision: "Inahitaji Marekebisho",
    care_plans_empty_title: "Hakuna Mpango wa Malezi Uliopatikana",
    care_plans_empty_desc: "Jaribu kubadilisha maneno ya utafutaji au chujio la hali.",
    care_plans_academic_goal: "Lengo la Masomo",
    care_plans_action_steps: "Hatua za Utekelezaji",
    care_plans_completed_of: "kati ya zimekamilika",
    care_plans_review_date: "Tarehe ya Mapitio",
    care_plans_view_profile: "Tazama Wasifu wa Mtoto",

    // Analytics & Presentation
    analytics_title: "Takwimu na Ripoti za Bodi",
    analytics_board_ready: "Tayari kwa Bodi & Wafadhili",
    analytics_subtitle: "Kielelezo Kamili cha Makuzi ya Watoto na Utendaji wa Kituo",
    analytics_light: "Nyeupe",
    analytics_dark: "Giza",
    analytics_btn_fullscreen: "Onyesho la Skrini Nzima (Presentation)",
    analytics_btn_exit: "Toka Onyesho la Skrini Nzima",
    analytics_kpi_children: "Watoto",
    analytics_kpi_children_sub: "Watoto wanaolelewa kituoni",
    analytics_kpi_workforce: "Wafanyakazi",
    analytics_kpi_workforce_sub: "Wafanyakazi, walezi na madaktari",
    analytics_kpi_plans: "Mipango ya Malezi",
    analytics_kpi_plans_sub: "Malengo binafsi ya makuzi",
    analytics_kpi_stock: "Stoo ya Vyakula",
    analytics_kpi_stock_sub: "Bidhaa na akiba ya vyakula",
    analytics_kpi_clinic: "Ziara za Kliniki",
    analytics_kpi_clinic_sub: "Matibabu na vipimo vya afya",
    analytics_demographics_title: "Mgawanyo wa Umri na Uwiano wa Jinsia",
    analytics_demographics_desc: "Takwimu za watoto kulingana na makundi ya umri na jinsia zao",
    analytics_age_cohorts: "Makundi ya Umri",
    analytics_gender_split: "Uwiano wa Jinsia",

    // Reports
    reports_title: "Kituo cha Ripoti na Nyaraka za Wafadhili",
    reports_subtitle: "Grafu na takwimu za picha kwa wafadhili na bodi, wasifu wa watoto, na ripoti rasmi za serikali.",
    reports_btn_refresh: "Sasisha",
    reports_btn_pdf_builder: "Tengeneza PDF Maalum",
    reports_banner_badge_vector: "Grafu za Picha na Mpangilio wa PDF",
    reports_banner_badge_format: "Mfumo Rasmi wa Kituo",
    reports_banner_title: "Ubunifu wa Ripoti na Hati za PDF",
    reports_banner_desc: "Tengeneza ripoti maalum, chagua muonekano, weka grafu za umri na jinsia, na pakua PDF zenye mihuri na sahihi rasmi za kituo.",
    reports_banner_btn_launch: "Fungua Mbuni wa PDF",
    reports_tab_compliance: "Ripoti Rasmi Zilizozalishwa",
    reports_tab_donor: "Ripoti Maalum ya Wafadhili na Bodi",
    reports_kpi_all: "Ripoti Zote Zilizozalishwa",
    reports_kpi_completed: "Zilizokamilika na Kupakuliwa",
    reports_kpi_drafts: "Ripoti za Rasimu",

    // Accounts
    accounts_title: "Usimamizi wa Akaunti za Mfumo",
    accounts_subtitle: "Simamia akaunti za watumiaji na ngazi za ruhusa kwenye mfumo",
    accounts_btn_refresh: "Sasisha",
    accounts_btn_create: "Fungua Akaunti Mpya",
    accounts_kpi_total: "Jumla ya Akaunti",
    accounts_kpi_active: "Akaunti Hai",
    accounts_kpi_inactive: "Akaunti Zilizositishwa",
    accounts_security_notice: "Tahadhari ya Usalama: Toa tu jukumu la Meneja kwa watumishi wakuu wa kuaminika. Wasimamizi wana udhibiti kamili wa mfumo na kufuta kumbukumbu.",
    accounts_search_placeholder: "Tafuta kwa jina au barua pepe...",
    accounts_filter_role_all: "Majukumu Yote",
    accounts_filter_status_all: "Hali Zote",
    accounts_showing_count: "akaunti",
    accounts_empty_title: "Hakuna akaunti zilizopatikana",
    accounts_empty_desc: "Fungua akaunti ya kwanza ukitumia kitufe cha hapo juu.",
    accounts_badge_you: "Wewe",
    accounts_joined_prefix: "Amejiunga",

    // Audit
    audit_title: "Kumbukumbu za Ukaguzi wa Mfumo",
    audit_subtitle: "Ufuatiliaji wa kina wa vitendo vyote vya kiusalama, watoto, wafanyakazi, akaunti na ripoti.",
    audit_retention_notice_title: "Sera ya Uhifadhi wa Kumbukumbu",
    audit_retention_notice_body: "Kumbukumbu za matukio huhifadhiwa salama kwa siku 90 kwa ajili ya usalama na uwajibikaji. Vitendo hurekodiwa moja kwa moja na haviwezi kufutwa au kubadilishwa.",
    audit_search_placeholder: "Tafuta kumbukumbu kwa mtendaji, mlengwa au kitendo...",
    audit_btn_refresh: "Sasisha",
    audit_btn_export_csv: "Pakua CSV",
    audit_filter_category: "Aina ya Kitendo",
    audit_filter_timeframe: "Kipindi cha Muda",
    audit_filter_actor: "Imefanywa Na",
    audit_timeframe_all: "Muda Wote",
    audit_timeframe_today: "Leo",
    audit_timeframe_week: "Siku 7 Zilizopita",
    audit_timeframe_month: "Siku 30 Zilizopita",
    audit_showing_logs: "matukio",
    audit_filtered_badge: "Yaliyochujwa",
    audit_clear_filters: "Ondoa Vichungi",
    audit_table_title: "Ufuatiliaji wa Kumbukumbu za Mfumo",
    audit_table_recorded_events: "Matukio Yaliyorekodiwa",
    audit_page_info: "Ukurasa",
    audit_btn_prev: "Iliyotangulia",
    audit_btn_next: "Inayofuata",
    audit_empty_match_title: "Hakuna Kumbukumbu Zilizolingana",
    audit_empty_match_desc: "Hakuna vitendo vya mfumo vilivyolingana na vichungi ulivyochagua. Jaribu kubadilisha tarehe au neno unalotafuta.",
    audit_empty_all_title: "Bado Hakuna Kumbukumbu za Matukio",
    audit_empty_all_desc: "Vitendo vya mfumo kama vile kuongeza watoto, kusasisha watumishi, kufungua akaunti, au kuingia vitarekodiwa hapa kiotomatiki.",

    // Export & Backup
    export_title: "Nakala ya Akiba na Upakuaji wa Data",
    export_subtitle: "Pakua kumbukumbu za kituo kama Excel, CSV, au Nyaraka Rasmi za Kituo kwa ukaguzi wa serikali, bodi na wafadhili.",
    export_dossier_badge: "Muundo Rasmi wa Nyaraka za Kituo",
    export_dossier_compliance: "Tayari kwa Ukaguzi",
    export_dossier_title: "Nyaraka Rasmi za Kituo",
    export_dossier_desc: "Inazalisha nyaraka kamili yenye kichwa cha barua cha kituo, viongozi, dira, dhima, orodha ya watoto wote, mikataba ya wafanyakazi, na orodha ya stoo.",
    export_dossier_btn: "Pakua Nyaraka Rasmi za Kituo (.doc / .html)",
    export_dossier_loading: "Inatayarisha Nyaraka Rasmi...",
    export_secure_title: "Upakuaji Salama Kwenye Kifaa Chako",
    export_secure_instant: "Papo Hapo",
    export_secure_desc: "Faili zote zinazalishwa moja kwa moja kwenye kifaa chako kutoka hifadhidata ya Firestore. Chagua Excel (.xlsx), Universal CSV, au Nyaraka Rasmi (.doc).",
    export_modules_heading: "Upakuaji wa Kisekta",
    export_card_children_title: "Kumbukumbu za Watoto",
    export_card_children_desc: "Pakua taarifa kamili za watoto ikiwa ni pamoja na usajili, umri, hali, mahali walipozaliwa, na historia za maisha yao.",
    export_card_staff_title: "Kumbukumbu za Wafanyakazi na Uongozi",
    export_card_staff_desc: "Pakua wasifu wa wafanyakazi, mawasiliano, vituo vya kazi, nambari za mikataba na majukumu yao.",
    export_card_reports_title: "Kumbukumbu za Ripoti na Ukaguzi",
    export_card_reports_desc: "Pakua orodha ya ripoti zote za kisheria zilizokamilika, muhtasari wa wafadhili na rasimu.",
    export_strip_doc_title: "Muundo wa Waraka",
    export_strip_doc_desc: "Kichwa cha barua & taarifa za kituo",
    export_strip_excel_title: "Excel Yenye Mpangilio",
    export_strip_excel_desc: "Vichwa vyenye rangi & upana thabiti",
    export_strip_csv_title: "CSV ya Jumla",
    export_strip_csv_desc: "Tayari kwa Google Sheets na Excel",
    export_strip_audit_title: "Kumbukumbu Kamili",
    export_strip_audit_desc: "Kila upakuaji hurekodiwa kisheria",
    export_card_records: "kumbukumbu",
    export_card_last_exported: "Ilipakuliwa mara ya mwisho",
    export_card_format_label: "Muundo wa Upakuaji",
    export_card_cols_title: "Safu Wima za Kupakua",
    export_card_cols_selected: "zimechaguliwa",
    export_card_select_all: "Chagua zote",
    export_card_deselect_all: "Ondoa zote",
    export_card_preview_btn: "Angalia Data Kabla ya Kupakua",
    export_card_btn_now: "Pakua Sasa",
    export_card_generating: "Inazalisha",
    export_card_select_hint: "Chagua angalau safu wima moja hapo juu ili kuwezesha upakuaji",

    // Danger Zone & Backup in Settings
    danger_zone_title: "Eneo Hatari la Msimamizi Mkuu",
    danger_zone_subtitle: "Vitendo hivi haviwezi kurudishwa. Pakua nakala ya akiba (backup) kabla ya kufanya mabadiliko yoyote.",
    danger_zone_manager_only: "Meneja Pekee",
    danger_backup_title: "Pakua Nakala Kamili ya Akiba (Database Backup)",
    danger_backup_desc: "Inapakua kumbukumbu zote za Firestore kama faili salama la JSON. Ihifadhi mahali salama — inajumuisha watoto, wafanyakazi, na taarifa zote za kesi.",
    danger_backup_btn: "Pakua Nakala ya Akiba (.json)",
    danger_backup_backing_up: "Inatayarisha Nakala ya Akiba…",
    danger_restore_title: "Rejesha Kutoka Kwenye Nakala ya Akiba",
    danger_restore_desc: "Pakia faili la JSON la akiba uliopakua awali ili kurejesha taarifa zote. Hati zilizopo zenye utambulisho sawa zitabadilishwa.",
    danger_restore_btn_select: "Chagua Faili la Akiba (.json)",
    danger_restore_btn_replace: "Badilisha Faili la Akiba",
    danger_restore_preview_title: "Muhtasari wa Nakala ya Akiba",
    danger_restore_confirm_btn: "Thibitisha Urejeshaji wa Data",
    danger_wipe_title: "Futa Kumbukumbu Zote za Mfumo",
    danger_wipe_desc: "Hii itafuta kabisa kila rekodi katika mifumo yote — watoto, watumishi, ripoti, mipango ya malezi, matibabu na vinginevyo. Akaunti za kuingilia mfumo hazitaathiriwa. Kitendo hiki hakiwezi kubadilishwa.",
    danger_wipe_confirm_notice: "Uthibitisho wa mwisho unahitajika. Andika maneno kamili ili kufungua kitufe cha kufuta.",
    danger_wipe_btn_show: "Ninaelewa — Onyesha Vidhibiti vya Kufuta",
    danger_wipe_btn_cancel: "Ghairi",
    danger_wipe_btn_execute: "Futa Data Zote Sasa",

    // System Engine Specifications in Settings
    sys_engine_title: "Mfumo wa Uendeshaji na Vipimo vya Teknolojia",
    sys_engine_desc: "Mfumo kikuu, injini ya ujenzi, na usanifu wa ulinzi wa data kulingana na sheria.",
    sys_engine_framework: "Next.js 16.2.10 (Injini ya Turbopack)",
    sys_engine_runtime: "React 19.0.0 & Usanifu Thabiti wa Node.js",
    sys_engine_version: "CareTrack Enterprise v2.0.0 (Toleo la Lugha Mbili & PDPC)",
    sys_engine_platform: "Usanifu wa Mtandao wa Firestore Unaosambazwa Moja kwa Moja",
    sys_engine_pdpc_status: "Inazingatia Sheria ya Ulinzi wa Taarifa Binafsi ya 2022 (PDPC Tanzania)",

    // Field Work Desk
    fw_title: "Dawati la Kazi za Nyanjani & Ziara za Familia",
    fw_subtitle: "Fanya tathmini za jamii, utafutaji wa familia, na usawazishe ripoti bila intaneti.",
    fw_cloud_connected: "Kazi za Nyanjani Zimeunganishwa Mtandaoni",
    fw_offline_active: "Hali ya Nje ya Mtandao Inaendelea",
    fw_live_ready: "Tayari Kusawazisha Moja kwa Moja",
    fw_cached_badge: "Imehifadhiwa Kwenye Kifaa",
    fw_banner_online_desc: "Fanya ziara za kijamii na kusawazisha ripoti moja kwa moja kwenda makao makuu ya kituo.",
    fw_banner_offline_desc: "Unaweza kurekodi ziara za familia vijijini bila wasiwasi. Ripoti zitasawazishwa mtandao ukirudi.",
    fw_btn_sync_pending: "Sawazisha {count} Zinazosubiri",
    fw_btn_new_visit: "Ziara Mpya ya Familia",
    fw_kpi_visits: "ZIARA ZA JAMII",
    fw_kpi_visits_sub: "Tathmini za familia zilizofanyika",
    fw_kpi_reintegration: "UWEZEKANO MKUBWA WA KUREJEA",
    fw_kpi_reintegration_sub: "Mazingira thabiti ya kifamilia",
    fw_kpi_queue: "ZINAZOSUBIRI KWENYE KIFAA",
    fw_kpi_queue_sub: "Zimehifadhiwa kwenye foleni ya kifaa",
    fw_kpi_cached: "WATOTO WALIOHIFADHIWA",
    fw_kpi_cached_sub: "Wanapatikana kwa utafutaji nje ya mtandao",
    fw_register_title: "Daftari la Ziara za Jamii na Ufuatiliaji wa Familia",
    fw_register_desc: "Tathmini za watumishi wa nyanjani, ustawi wa kaya, na mipango ya kurejesha watoto kwenye familia",
    fw_search_placeholder: "Tafuta kijiji, mtoto, mlezi...",
    fw_filter_all_children: "Watoto Wote",
    fw_no_visits: "Hakuna ripoti za ziara zilizorekodiwa bado. Bofya \"Ziara Mpya ya Familia\" kuanza tathmini.",
    fw_guardian_label: "Mlezi / Mkuu wa Kaya",
    fw_living_conditions: "Mazingira ya Makazi",
    fw_support_needs: "Mahitaji Yaliyotambuliwa:",
    fw_action_plan: "Mpango Kazi:",
    fw_visited_by: "Ilitembelewa",
    fw_by: "na",
    fw_next_visit: "Ijayo",
    fw_reintegration_prefix: "Kurejea Familia",
    fw_badge_offline: "Nje ya Mtandao",
    fw_badge_cloud: "Imesawazishwa Mtandaoni",
    fw_modal_title: "Rekodi Ziara ya Jamii Kwenye Kaya",
    fw_modal_desc: "Jaza tathmini ya kaya. Inafanya kazi kikamilifu hata bila intaneti.",
    fw_form_child: "Mtoto Anayetathminiwa *",
    fw_form_guardian: "Mlezi / Mkuu wa Kaya *",
    fw_form_relationship: "Uhusiano",
    fw_form_village: "Kijiji / Mtaa *",
    fw_form_phone: "Namba ya Simu ya Mlezi",
    fw_form_living_rating: "Kiwango cha Mazingira ya Makazi",
    fw_form_reintegration: "Uwezekano wa Mtoto Kurejea",
    fw_form_observations: "Maoni Muhimu ya Afisa Ustawi *",
    fw_form_observations_placeholder: "Eleza hali ya ziara, uhusiano wa mtoto na mlezi, hali ya kisaikolojia...",
    fw_form_action_plan: "Mpango Kazi wa Afisa Ustawi",
    fw_form_action_plan_placeholder: "Hatua zinazofuata: Kuhamisha shule, vifurushi vya chakula, ukarabati wa nyumba...",
    fw_form_date: "Tarehe ya Ziara",
    fw_form_next_date: "Tarehe ya Ziara Inayopendekezwa Ijayo",
    fw_form_btn_save_online: "Sawazisha & Hifadhi Ripoti",
    fw_form_btn_save_offline: "Hifadhi Kwenye Kumbukumbu ya Kifaa",

    // Offline Sync Dashboard
    sync_title: "Dashibodi ya Usawazishaji Nje ya Mtandao",
    sync_subtitle: "Simamia kumbukumbu zinazosubiri kusawazishwa, suluhisha migongano ya data, na tazama historia ya usawazishaji",
    sync_btn_refresh: "Sasisha",
    sync_btn_sync_now: "Sawazisha Sasa",
    sync_syncing: "Inasawazisha...",
    sync_banner_offline_title: "Inafanya Kazi Nje ya Mtandao",
    sync_banner_offline_desc: "Marekebisho yote ya wasifu wa watoto na wafanyakazi yanahifadhiwa kwenye kifaa na yatasawazishwa mtandao ukirudi.",
    sync_kpi_pending: "Inasubiri",
    sync_kpi_conflicts: "Migongano",
    sync_kpi_failed: "Zilizoshindikana",
    sync_kpi_synced: "Zilizosawazishwa",
    sync_tab_all: "Kazi Zote",
    sync_tab_conflicts: "Migongano",
    sync_tab_failed: "Zilizoshindikana",
    sync_tab_synced: "Zilizosawazishwa",
    sync_clear_failed: "Futa Zilizoshindikana",
    sync_clear_completed: "Futa Zilizokamilika",
    sync_empty_title: "Foleni ya Nje ya Mtandao Haina Kitu",
    sync_empty_online_desc: "Kazi zote zilizokuwa zinasubiri zimesawazishwa kikamilifu kwenye Firestore.",
    sync_empty_offline_desc: "Hakuna vitendo vinavyosubiri nje ya mtandao. Taarifa mpya zitakazoandikwa zitaonekana hapa.",
    sync_empty_badge_online: "imesasishwa kikamilifu",
    sync_empty_badge_offline: "tayari kwa kazi za nje ya mtandao",
    sync_guide_title: "Jedwali la Uwezo wa Nje ya Mtandao",
    sync_guide_desc: "CareTrack inahimili kukatika kwa mtandao. Hapa kuna mambo yanayopatikana nje ya mtandao:",
    sync_guide_works_title: "Inapatikana Kikamilifu Nje ya Mtandao (Kumbukumbu ya Kifaa)",
    sync_guide_queued_title: "Inapangwa Kwenye Foleni (Inasawazishwa mtandao ukirudi)",
    sync_guide_requires_title: "Inahitaji Mtandao Uliounganishwa",
    sync_history_title: "Kumbukumbu za Historia ya Usawazishaji",
    sync_history_empty: "Hakuna historia ya usawazishaji iliyorekodiwa bado. Zitaonekana baada ya usawazishaji kufanyika.",
    sync_history_clear: "Futa Kumbukumbu",
  },
};

export type TranslationKey = keyof Translations;
