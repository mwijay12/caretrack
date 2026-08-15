"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  UserPlus,
  Users,
  UserCircle,
  FileText,
  Zap,
  Target,
  Heart,
  Package,
  Presentation,
  HeartHandshake,
  Sparkles,
  Home,
} from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import { ROUTES } from "@/constants";

export default function QuickActions() {
  const router = useRouter();
  const { isManager, isSocialWorker } = useAuthContext();

  const actions = [
    {
      label: "Executive Analytics",
      description: "Live charts & presentation",
      icon: Presentation,
      href: ROUTES.ANALYTICS,
      color: "bg-indigo-600 hover:bg-indigo-700 text-white",
    },
    {
      label: "Donor & Visual Reports",
      description: "Infographics & sponsorship dossiers",
      icon: Sparkles,
      href: ROUTES.REPORTS,
      color: "bg-blue-600 hover:bg-blue-700 text-white",
    },
    {
      label: "Field Work",
      description: "Offline community home visits",
      icon: Home,
      href: ROUTES.FIELD_WORK,
      color: "bg-emerald-700 hover:bg-emerald-800 text-white",
    },
    {
      label: "Care Plans",
      description: "Education goals & milestones",
      icon: Target,
      href: ROUTES.CARE_PLANS,
      color: "bg-teal-600 hover:bg-teal-700 text-white",
    },
    {
      label: "Social Work & Visitors",
      description: "Visitor logs & media consent",
      icon: HeartHandshake,
      href: ROUTES.SOCIAL_WORK,
      color: "bg-purple-600 hover:bg-purple-700 text-white",
    },
    {
      label: "Healthcare & Clinic",
      description: "Medical records & appointments",
      icon: Heart,
      href: ROUTES.HEALTHCARE,
      color: "bg-rose-600 hover:bg-rose-700 text-white",
    },
    {
      label: "Consumables Stock",
      description: "Salt, rice, pantry supplies",
      icon: Package,
      href: ROUTES.STOCK,
      color: "bg-emerald-600 hover:bg-emerald-700 text-white",
    },
    {
      label: "Add Child",
      description: "Register a child profile",
      icon: UserPlus,
      href: `${ROUTES.CHILDREN}/new`,
      color: "bg-brand-600 hover:bg-brand-700 text-white",
    },
    {
      label: "Staff & Contracts",
      description: "Manage staff & volunteers",
      icon: UserCircle,
      href: ROUTES.STAFF,
      color: "bg-violet-600 hover:bg-violet-700 text-white",
    },
  ];

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-gray-900 flex items-center gap-2">
          <Zap className="w-4 h-4 text-brand-500" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-1 gap-2">
          {actions.map((action) => (
            <button
              key={action.label}
              onClick={() => router.push(action.href)}
              className={`
                flex items-center gap-3 w-full p-3 rounded-lg text-left
                transition-all duration-150 active:scale-[0.98]
                ${action.color}
              `}
            >
              <div className="w-8 h-8 rounded-md bg-white/20 flex items-center justify-center shrink-0">
                <action.icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">{action.label}</p>
                <p className="text-xs opacity-80">{action.description}</p>
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
