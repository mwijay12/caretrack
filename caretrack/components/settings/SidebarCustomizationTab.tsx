"use client";

import { useState, useEffect } from "react";
import {
  SlidersHorizontal,
  Save,
  CheckCircle2,
  Sparkles,
  Home,
  Check,
  Eye,
  RotateCcw,
  Zap,
  Info,
  Shield,
  Layers,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  ALL_NAV_MODULES,
  DEFAULT_SIDEBAR_SETTINGS,
  resolveVisibleNavItems,
} from "@/lib/sidebarConfig";
import { useCenterSettings } from "@/hooks/useCenterSettings";
import { UserRole, SidebarSettings, SidebarModuleSetting } from "@/types";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS: { role: UserRole; label: string }[] = [
  { role: "manager", label: "Manager" },
  { role: "social_worker", label: "Social Worker" },
  { role: "assistant", label: "Assistant / Caregiver" },
];

export default function SidebarCustomizationTab() {
  const { settings, save, saving } = useCenterSettings();

  const [sidebarConfig, setSidebarConfig] = useState<SidebarSettings>(() => {
    return settings?.sidebarSettings || DEFAULT_SIDEBAR_SETTINGS;
  });

  const [previewRole, setPreviewRole] = useState<UserRole>("manager");
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (settings?.sidebarSettings) {
      setSidebarConfig(settings.sidebarSettings);
    }
  }, [settings?.sidebarSettings]);

  // Helper to get module setting
  const getModSetting = (id: string): SidebarModuleSetting => {
    const fallback = ALL_NAV_MODULES.find((m) => m.id === id);
    return (
      sidebarConfig.modules?.[id] || {
        enabled: fallback?.defaultEnabled ?? true,
        allowedRoles: fallback?.defaultAllowedRoles ?? ["manager"],
        badgeText: fallback?.defaultBadge || "",
      }
    );
  };

  // Toggle module enabled
  const handleToggleModule = (id: string, enabled: boolean) => {
    setSidebarConfig((prev) => {
      const current = getModSetting(id);
      return {
        ...prev,
        preset: "custom",
        modules: {
          ...prev.modules,
          [id]: {
            ...current,
            enabled,
          },
        },
      };
    });
  };

  // Toggle role allowed
  const handleToggleRole = (id: string, role: UserRole) => {
    setSidebarConfig((prev) => {
      const current = getModSetting(id);
      const roles = current.allowedRoles || [];
      const updatedRoles = roles.includes(role)
        ? roles.filter((r) => r !== role)
        : [...roles, role];

      return {
        ...prev,
        preset: "custom",
        modules: {
          ...prev.modules,
          [id]: {
            ...current,
            allowedRoles: updatedRoles,
          },
        },
      };
    });
  };

  // Update badge text
  const handleBadgeChange = (id: string, badgeText: string) => {
    setSidebarConfig((prev) => {
      const current = getModSetting(id);
      return {
        ...prev,
        preset: "custom",
        modules: {
          ...prev.modules,
          [id]: {
            ...current,
            badgeText,
          },
        },
      };
    });
  };

  // Quick Preset Handlers
  const applyPreset = (presetName: "all" | "minimal" | "field_season") => {
    if (presetName === "all") {
      setSidebarConfig(DEFAULT_SIDEBAR_SETTINGS);
      toast.info("Applied Full Suite Preset");
    } else if (presetName === "minimal") {
      const minimalModules: Record<string, SidebarModuleSetting> = {};
      ALL_NAV_MODULES.forEach((m) => {
        const isMin = ["dashboard", "children", "staff", "stock", "reports", "settings"].includes(m.id);
        minimalModules[m.id] = {
          enabled: isMin,
          allowedRoles: m.defaultAllowedRoles,
          badgeText: "",
        };
      });
      setSidebarConfig({
        preset: "minimal",
        modules: minimalModules,
      });
      toast.info("Applied Streamlined Minimal Preset");
    } else if (presetName === "field_season") {
      const fieldModules: Record<string, SidebarModuleSetting> = {};
      ALL_NAV_MODULES.forEach((m) => {
        const isFieldActive = [
          "dashboard",
          "children",
          "field_work",
          "social_work",
          "care_plans",
          "healthcare",
          "staff",
          "sync",
          "reports",
          "settings",
        ].includes(m.id);

        fieldModules[m.id] = {
          enabled: isFieldActive,
          allowedRoles: m.defaultAllowedRoles,
          badgeText: m.id === "field_work" ? "Active Season" : "",
        };
      });
      setSidebarConfig({
        preset: "field_season",
        modules: fieldModules,
      });
      toast.info("Applied Field Work Outreach Season Preset");
    }
  };

  const handleSave = async () => {
    setSaveSuccess(false);
    const ok = await save({ sidebarSettings: sidebarConfig });
    if (ok) {
      setSaveSuccess(true);
      toast.success("Sidebar configuration updated and applied system-wide!");
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  // Categories
  const categories = [
    { key: "case_management", label: "Child Welfare & Case Management" },
    { key: "operations", label: "Operations, Pantry & Logistics" },
    { key: "reports_admin", label: "Analytics, Reporting & Administration" },
    { key: "core", label: "Core System Modules" },
  ] as const;

  const previewItems = resolveVisibleNavItems(previewRole, sidebarConfig);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header Banner */}
      <div className="p-5 rounded-2xl border bg-gradient-to-r from-violet-50 via-indigo-50 to-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <SlidersHorizontal className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">
              Sidebar & Navigation Customization
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5 max-w-xl">
              Control which modules appear on the navigation sidebar. Toggle periodic or seasonal modules (like Field Work campaigns) on/off, and customize role-based visibility to keep the interface uncluttered.
            </p>
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold h-9 px-4 gap-1.5 shrink-0 shadow-sm"
        >
          {saving ? (
            "Saving..."
          ) : saveSuccess ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              Saved!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Sidebar Settings
            </>
          )}
        </Button>
      </div>

      {/* Quick Presets Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 bg-white border rounded-xl shadow-xs">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="text-xs font-bold text-gray-800">Quick Presets:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => applyPreset("all")}
            className={cn(
              "text-xs h-8 border-indigo-200 text-indigo-700 hover:bg-indigo-50",
              sidebarConfig.preset === "all" && "bg-indigo-50 border-indigo-400 font-bold"
            )}
          >
            <Layers className="w-3.5 h-3.5 mr-1 text-indigo-500" />
            Full Suite (All Modules)
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => applyPreset("field_season")}
            className={cn(
              "text-xs h-8 border-teal-200 text-teal-700 hover:bg-teal-50",
              sidebarConfig.preset === "field_season" && "bg-teal-50 border-teal-400 font-bold"
            )}
          >
            <Home className="w-3.5 h-3.5 mr-1 text-teal-600" />
            Field Work Season (Outreach Active)
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => applyPreset("minimal")}
            className={cn(
              "text-xs h-8 border-gray-200 text-gray-700 hover:bg-gray-50",
              sidebarConfig.preset === "minimal" && "bg-gray-100 border-gray-400 font-bold"
            )}
          >
            <Zap className="w-3.5 h-3.5 mr-1 text-gray-500" />
            Streamlined Minimal
          </Button>
        </div>
      </div>

      {/* Main Grid: Module Config (Left) + Live Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Module Settings (2 Columns on large screens) */}
        <div className="lg:col-span-2 space-y-6">
          {categories.map((cat) => {
            const mods = ALL_NAV_MODULES.filter((m) => m.category === cat.key);
            if (mods.length === 0) return null;

            return (
              <Card key={cat.key} className="border shadow-sm">
                <CardHeader className="pb-3 border-b bg-gray-50/50">
                  <CardTitle className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                    {cat.label}
                  </CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-gray-100 p-0">
                  {mods.map((mod) => {
                    const setting = getModSetting(mod.id);
                    const isEnabled = setting.enabled;
                    const isPerm = mod.isPermanent;

                    return (
                      <div
                        key={mod.id}
                        className={cn(
                          "p-4 transition-colors",
                          !isEnabled && "opacity-60 bg-gray-50/40"
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <div
                              className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                                isEnabled
                                  ? "bg-brand-50 text-brand-600 border border-brand-200"
                                  : "bg-gray-100 text-gray-400 border border-gray-200"
                              )}
                            >
                              <mod.icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-semibold text-gray-900">
                                  {mod.label}
                                </span>
                                {isPerm && (
                                  <Badge
                                    variant="outline"
                                    className="text-[9px] bg-blue-50 text-blue-700 border-blue-200"
                                  >
                                    Core System
                                  </Badge>
                                )}
                                {setting.badgeText && (
                                  <Badge className="text-[10px] bg-brand-100 text-brand-800 border-brand-300">
                                    {setting.badgeText}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground leading-relaxed">
                                {mod.description}
                              </p>
                            </div>
                          </div>

                          {/* Master Switch */}
                          <div className="flex items-center gap-2 shrink-0 pt-0.5">
                            <Switch
                              checked={isEnabled}
                              disabled={isPerm}
                              onCheckedChange={(checked) =>
                                handleToggleModule(mod.id, checked)
                              }
                            />
                          </div>
                        </div>

                        {/* Role & Badge Configuration (if enabled) */}
                        {isEnabled && (
                          <div className="mt-3.5 pt-3 border-t border-gray-100 pl-11 space-y-2.5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <span className="text-[11px] font-medium text-gray-500">
                                Visible to roles:
                              </span>
                              <div className="flex flex-wrap items-center gap-2">
                                {ROLE_OPTIONS.map((opt) => {
                                  const isAllowed =
                                    setting.allowedRoles?.includes(opt.role);
                                  return (
                                    <button
                                      key={opt.role}
                                      type="button"
                                      onClick={() =>
                                        handleToggleRole(mod.id, opt.role)
                                      }
                                      className={cn(
                                        "text-[11px] px-2 py-1 rounded-md border transition-all flex items-center gap-1",
                                        isAllowed
                                          ? "bg-violet-50 text-violet-800 border-violet-300 font-semibold"
                                          : "bg-white text-gray-400 border-gray-200 hover:border-gray-300"
                                      )}
                                    >
                                      {isAllowed && (
                                        <Check className="w-3 h-3 text-violet-600" />
                                      )}
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Seasonal / Custom Badge text input */}
                            <div className="flex items-center gap-2">
                              <Label className="text-[11px] text-gray-500 shrink-0">
                                Badge / Season Note:
                              </Label>
                              <Input
                                value={setting.badgeText || ""}
                                onChange={(e) =>
                                  handleBadgeChange(mod.id, e.target.value)
                                }
                                placeholder="e.g. Seasonal, July-Aug, Active"
                                className="h-7 text-xs border-gray-200 max-w-xs"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Live Sidebar Preview (Right Column) */}
        <div className="space-y-4">
          <Card className="border shadow-sm sticky top-20">
            <CardHeader className="pb-3 border-b bg-gray-50/80">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-brand-600" />
                  Live Sidebar Preview
                </CardTitle>
                <Badge variant="outline" className="text-[10px]">
                  {previewItems.length} items
                </Badge>
              </div>
              <CardDescription className="text-[11px] text-muted-foreground pt-1">
                Preview how the sidebar looks for each role:
              </CardDescription>

              {/* Role switcher */}
              <div className="flex items-center gap-1 pt-2">
                {ROLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.role}
                    type="button"
                    onClick={() => setPreviewRole(opt.role)}
                    className={cn(
                      "text-[10px] px-2 py-1 rounded transition-colors font-medium flex-1 text-center",
                      previewRole === opt.role
                        ? "bg-brand-600 text-white shadow-xs"
                        : "bg-white text-gray-600 border hover:bg-gray-50"
                    )}
                  >
                    {opt.label.split(" ")[0]}
                  </button>
                ))}
              </div>
            </CardHeader>

            <CardContent className="p-3">
              {/* Miniature Sidebar Frame */}
              <div className="rounded-xl bg-brand-900 text-white p-2.5 shadow-inner space-y-1 max-h-[520px] overflow-y-auto">
                <div className="px-2 py-1.5 border-b border-brand-800 flex items-center gap-2">
                  <div className="w-5 h-5 rounded bg-white/20 flex items-center justify-center font-bold text-[9px]">
                    CT
                  </div>
                  <span className="text-xs font-bold tracking-tight">
                    CareTrack
                  </span>
                </div>

                <div className="py-2 space-y-0.5">
                  {previewItems.map((item) => (
                    <div
                      key={item.id}
                      className={cn(
                        "flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-brand-200 hover:bg-brand-800"
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <item.icon className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badgeText && (
                        <span className="text-[8px] font-bold px-1 py-0.5 rounded bg-brand-700 text-brand-200 border border-brand-600">
                          {item.badgeText}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t">
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold h-9 gap-1.5 shadow-sm"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save & Apply to System
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
