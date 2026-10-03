"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Heart,
  Search,
  Calendar,
  Activity,
  AlertCircle,
  Stethoscope,
  Pill,
  Clock,
  User,
  ChevronRight,
  Loader2,
  Users,
  Building2,
  Thermometer,
  Scale,
} from "lucide-react";
import { MedicalRecord } from "@/types";
import { getMedicalRecords } from "@/lib/firebase/healthcare";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { ROUTES } from "@/constants";

export default function HealthcarePage() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const recs = await getMedicalRecords(undefined, 200);
      setRecords(recs);
    } catch {
      toast.error("Failed to load medical records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredRecords = records.filter((r) => {
    return (
      (r.childName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.facilityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.diagnosis || "").toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const followUpCount = records.filter((r) => r.status === "scheduled_followup").length;
  const totalVisitsThisMonth = records.length;

  return (
    <div className="space-y-6 animate-fade-in-down">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">Center Healthcare & Clinic Logs</h1>
            <Badge className="bg-rose-100 text-rose-800 border-rose-200">
              Afya na Matibabu
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Center-wide medical records, doctor examinations, medication schedules, and clinical follow-ups
          </p>
        </div>

        <Link href={ROUTES.CHILDREN}>
          <Button className="bg-rose-600 hover:bg-rose-700 text-white shadow-sm">
            <Users className="w-4 h-4 mr-2" />
            Go to Children Profiles
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-rose-50/50">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Total Clinic Visits</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{records.length}</p>
          <p className="text-[11px] text-muted-foreground mt-1">Recorded medical visits</p>
        </Card>
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-amber-50/50">
          <p className="text-xs font-semibold text-amber-700 uppercase">Follow-ups Scheduled</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{followUpCount}</p>
          <p className="text-[11px] text-muted-foreground mt-1">Upcoming clinic appointments</p>
        </Card>
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-emerald-50/50">
          <p className="text-xs font-semibold text-emerald-700 uppercase">Recoveries</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {records.filter((r) => r.status === "recovered").length}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">Completed treatments</p>
        </Card>
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-teal-50/50">
          <p className="text-xs font-semibold text-teal-700 uppercase">Health Coverage</p>
          <p className="text-2xl font-bold text-teal-700 mt-1">100% NHIF</p>
          <p className="text-[11px] text-muted-foreground mt-1">Active health scheme</p>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <Input
          placeholder="Search by child name, clinic reason, doctor, or diagnosis..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 h-10"
        />
      </div>

      {/* Records List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-rose-600" />
        </div>
      ) : filteredRecords.length === 0 ? (
        <Card className="p-12 text-center border-dashed rounded-2xl space-y-3">
          <Heart className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-base font-bold text-gray-800">No Medical Records Found</h3>
          <p className="text-xs text-muted-foreground">
            {searchQuery
              ? "Try adjusting your search terms."
              : "No medical visits or clinic examinations have been logged yet."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredRecords.map((record) => (
            <Card key={record.id} className="border shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
              <CardHeader className="pb-3 border-b bg-gray-50/40">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <Link
                      href={`${ROUTES.CHILDREN}/${record.childId}`}
                      className="text-base font-bold text-rose-600 hover:text-rose-800 hover:underline flex items-center gap-1.5"
                    >
                      <User className="w-4 h-4 text-gray-500" />
                      {record.childName || "Child"}
                    </Link>
                    <h3 className="text-sm font-semibold text-gray-900 leading-snug">
                      {record.reason}
                    </h3>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[10px] uppercase font-semibold shrink-0 ${
                      record.status === "recovered"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}
                  >
                    {record.status === "recovered" ? "Recovered" : "Follow-up"}
                  </Badge>
                </div>
                <CardDescription className="text-xs text-muted-foreground mt-1 flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-gray-500" /> {record.facilityName}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-gray-500" /> {formatDate(record.visitDate)}</span>
                </CardDescription>
              </CardHeader>

              <CardContent className="p-5 space-y-3 flex-1">
                {record.diagnosis && (
                  <p className="text-xs text-gray-800">
                    <strong>Diagnosis:</strong> {record.diagnosis}
                  </p>
                )}

                {/* Vitals Summary */}
                <div className="flex items-center gap-4 text-xs text-gray-600 p-2.5 bg-gray-50 rounded-lg border">
                  <span className="inline-flex items-center gap-1"><Thermometer className="w-3.5 h-3.5 text-orange-500" /> Temp: <strong>{record.temperature ? `${record.temperature}°C` : "—"}</strong></span>
                  <span className="inline-flex items-center gap-1"><Scale className="w-3.5 h-3.5 text-blue-500" /> Weight: <strong>{record.weight ? `${record.weight}kg` : "—"}</strong></span>
                  {record.bloodPressure && <span className="inline-flex items-center gap-1"><Stethoscope className="w-3.5 h-3.5 text-indigo-500" /> BP: <strong>{record.bloodPressure}</strong></span>}
                </div>

                {record.prescriptions && record.prescriptions.length > 0 && (
                  <div className="text-xs text-gray-700 pt-1">
                    <span className="font-semibold text-rose-800 flex items-center gap-1">
                      <Pill className="w-3.5 h-3.5 text-rose-500" /> Medications:
                    </span>
                    <p className="text-muted-foreground mt-0.5">
                      {record.prescriptions.map((p) => `${p.medication} (${p.dosage})`).join(", ")}
                    </p>
                  </div>
                )}
              </CardContent>

              <div className="p-4 border-t bg-gray-50/60 flex items-center justify-between">
                {record.followUpDate ? (
                  <span className="text-xs text-amber-800 font-medium flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Next: {formatDate(record.followUpDate)}
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">No pending follow-up</span>
                )}

                <Link href={`${ROUTES.CHILDREN}/${record.childId}`}>
                  <Button variant="ghost" size="sm" className="text-xs text-rose-600 hover:text-rose-800 h-8">
                    View Child <ChevronRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
