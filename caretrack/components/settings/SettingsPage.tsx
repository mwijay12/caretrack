"use client";

import { useState } from "react";
import {
  User,
  Building2,
  Sliders,
  AlertTriangle,
  Sparkles,
  SlidersHorizontal,
  ShieldCheck,
  Settings as SettingsIcon,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageHeader from "@/components/shared/PageHeader";
import ProfileTab from "./ProfileTab";
import CenterSettingsTab from "./CenterSettingsTab";
import PDPCSettingsTab from "./PDPCSettingsTab";
import SystemPreferencesTab from "./SystemPreferencesTab";
import DangerZoneTab from "./DangerZoneTab";
import DemoManagementTab from "./DemoManagementTab";
import SidebarCustomizationTab from "./SidebarCustomizationTab";
import { useAuthContext } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";

export default function SettingsPage() {
  const { isManager } = useAuthContext();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <PageHeader
        title={t("settings_title", "Settings & Preferences")}
        description={t(
          "settings_subtitle",
          "Manage your user profile, center details, sidebar navigation modules, and demo suite."
        )}
        icon={SettingsIcon}
      />

      {/* Tabs */}
      <Tabs
        defaultValue="profile"
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="bg-gray-100 p-1 rounded-xl h-auto flex flex-wrap gap-1 w-fit">
          {/* Tab 1: Profile — both roles */}
          <TabsTrigger
            value="profile"
            className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 cursor-pointer"
          >
            <User className="w-3.5 h-3.5" />
            {t("settings_tab_profile", "My Profile")}
          </TabsTrigger>

          {/* Tab 2: Sidebar & Modules — manager only */}
          {isManager && (
            <TabsTrigger
              value="sidebar"
              className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 text-violet-700 data-[state=active]:text-violet-800 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-violet-600" />
              {t("settings_tab_sidebar", "Sidebar & Modules")}
            </TabsTrigger>
          )}

          {/* Tab 3: Demo & Presentation — manager only */}
          {isManager && (
            <TabsTrigger
              value="demo"
              className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 text-indigo-700 data-[state=active]:text-indigo-800 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              {t("settings_tab_demo", "Demo Suite")}
            </TabsTrigger>
          )}

          {/* Tab 4: Center Settings — manager only */}
          {isManager && (
            <TabsTrigger
              value="center"
              className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              {t("settings_tab_center", "Center Settings")}
            </TabsTrigger>
          )}

          {/* Tab 5: PDPC & Data Governance — manager only */}
          {isManager && (
            <TabsTrigger
              value="pdpc"
              className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 text-blue-700 data-[state=active]:text-blue-800 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              {t("settings_tab_pdpc", "PDPC & Data Governance")}
            </TabsTrigger>
          )}

          {/* Tab 6: System Preferences — manager only */}
          {isManager && (
            <TabsTrigger
              value="system"
              className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              {t("settings_tab_system", "System Preferences")}
            </TabsTrigger>
          )}

          {/* Tab 7: Danger Zone — manager only */}
          {isManager && (
            <TabsTrigger
              value="danger"
              className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 text-red-600 data-[state=active]:text-red-700 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              {t("settings_tab_danger", "Danger Zone")}
            </TabsTrigger>
          )}
        </TabsList>

        {/* Tab Contents */}
        <TabsContent value="profile" className="focus-visible:outline-none">
          <ProfileTab />
        </TabsContent>

        {isManager && (
          <TabsContent value="sidebar" className="focus-visible:outline-none">
            <SidebarCustomizationTab />
          </TabsContent>
        )}

        {isManager && (
          <TabsContent value="demo" className="focus-visible:outline-none">
            <DemoManagementTab />
          </TabsContent>
        )}

        {isManager && (
          <TabsContent value="center" className="focus-visible:outline-none">
            <CenterSettingsTab />
          </TabsContent>
        )}

        {isManager && (
          <TabsContent value="pdpc" className="focus-visible:outline-none">
            <PDPCSettingsTab />
          </TabsContent>
        )}

        {isManager && (
          <TabsContent value="system" className="focus-visible:outline-none">
            <SystemPreferencesTab />
          </TabsContent>
        )}

        {isManager && (
          <TabsContent value="danger" className="focus-visible:outline-none">
            <DangerZoneTab />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
