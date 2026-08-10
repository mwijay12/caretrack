import { Users, UserCheck, UserCircle, CalendarPlus } from "lucide-react";
import AnimatedStatCard from "./AnimatedStatCard";
import { DashboardStats } from "@/types";

interface StatsGridProps {
  stats: DashboardStats | null;
  loading: boolean;
}

export default function StatsGrid({ stats }: StatsGridProps) {
  const cards = [
    {
      label: "Total Children",
      value: stats?.totalChildren ?? 0,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
      sub: "All children registered in system",
    },
    {
      label: "Active Children",
      value: stats?.activeChildren ?? 0,
      icon: UserCheck,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      sub: "Currently residing in center",
    },
    {
      label: "Total Staff",
      value: stats?.totalStaff ?? 0,
      icon: UserCircle,
      color: "text-purple-600",
      bg: "bg-purple-50",
      sub: "Active staff directory count",
    },
    {
      label: "Recent Admissions",
      value: stats?.recentAdmissions ?? 0,
      icon: CalendarPlus,
      color: "text-amber-600",
      bg: "bg-amber-50",
      sub: "Admitted in the last 30 days",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <AnimatedStatCard
          key={card.label}
          label={card.label}
          value={card.value}
          icon={card.icon}
          color={card.color}
          bg={card.bg}
          sub={card.sub}
          index={index}
        />
      ))}
    </div>
  );
}
