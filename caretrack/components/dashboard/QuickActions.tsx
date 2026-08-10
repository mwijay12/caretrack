"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  UserPlus,
  Users,
  UserCircle,
  FileText,
  Zap,
} from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import { ROUTES } from "@/constants";

export default function QuickActions() {
  const router = useRouter();
  const { isManager } = useAuthContext();

  // Manager actions — full control
  const managerActions = [
    {
      label: "Add Child",
      description: "Register a new child",
      icon: UserPlus,
      href: `${ROUTES.CHILDREN}/new`,
      color: "bg-brand-600 hover:bg-brand-700 text-white",
    },
    {
      label: "Add Staff",
      description: "Register a new staff member",
      icon: UserCircle,
      href: `${ROUTES.STAFF}/new`,
      color: "bg-violet-600 hover:bg-violet-700 text-white",
    },
    {
      label: "View Children",
      description: "Browse all children",
      icon: Users,
      href: ROUTES.CHILDREN,
      color: "bg-emerald-600 hover:bg-emerald-700 text-white",
    },
    {
      label: "Reports",
      description: "Generate a report",
      icon: FileText,
      href: ROUTES.REPORTS,
      color: "bg-orange-500 hover:bg-orange-600 text-white",
    },
  ];

  // Assistant actions — read + report fill only
  const assistantActions = [
    {
      label: "View Children",
      description: "Browse all children",
      icon: Users,
      href: ROUTES.CHILDREN,
      color: "bg-brand-600 hover:bg-brand-700 text-white",
    },
    {
      label: "View Staff",
      description: "Browse staff members",
      icon: UserCircle,
      href: ROUTES.STAFF,
      color: "bg-violet-600 hover:bg-violet-700 text-white",
    },
    {
      label: "Fill Report",
      description: "Complete a report",
      icon: FileText,
      href: ROUTES.REPORTS,
      color: "bg-orange-500 hover:bg-orange-600 text-white",
    },
  ];

  const actions = isManager ? managerActions : assistantActions;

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
