"use client";

import { useState } from "react";
import {
  User,
  Building2,
  Sliders,
  AlertTriangle,
  Settings as SettingsIcon,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageHeader from "@/components/shared/PageHeader";
import ProfileTab from "./ProfileTab";
import CenterSettingsTab from "./CenterSettingsTab";
import SystemPreferencesTab from "./SystemPreferencesTab";
import DangerZoneTab from "./DangerZoneTab";
import { useAuthContext } from "@/context/AuthContext";

export default function SettingsPage() {
  const { isManager } = useAuthContext();
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <PageHeader
        title="Settings & Preferences"
        description="Manage your user profile, center details, and system preferences."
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
            className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2"
          >
            <User className="w-3.5 h-3.5" />
            My Profile
          </TabsTrigger>

          {/* Tab 2: Center Settings — manager only */}
          {isManager && (
            <TabsTrigger
              value="center"
              className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2"
            >
              <Building2 className="w-3.5 h-3.5" />
              Center Settings
            </TabsTrigger>
          )}

          {/* Tab 3: System Preferences — manager only */}
          {isManager && (
            <TabsTrigger
              value="system"
              className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2"
            >
              <Sliders className="w-3.5 h-3.5" />
              System Preferences
            </TabsTrigger>
          )}

          {/* Tab 4: Danger Zone — manager only */}
          {isManager && (
            <TabsTrigger
              value="danger"
              className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 text-red-600 data-[state=active]:text-red-700"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Danger Zone
            </TabsTrigger>
          )}
        </TabsList>

        {/* Tab Contents */}
        <TabsContent value="profile" className="focus-visible:outline-none">
          <ProfileTab />
        </TabsContent>

        {isManager && (
          <TabsContent value="center" className="focus-visible:outline-none">
            <CenterSettingsTab />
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
