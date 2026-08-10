"use client";

import { useState } from "react";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EducationTermResult } from "@/types";
import {
  buildRadarChartData,
  formatTermLabel,
  SubjectChartData,
} from "@/lib/charts/educationChartData";

interface SubjectRadarChartProps {
  results: EducationTermResult[];
}

interface RadarTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: SubjectChartData; value: number }>;
}

function RadarTooltip({ active, payload }: RadarTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as SubjectChartData;

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-2 text-xs">
      <p className="font-bold text-gray-900">{d.subject}</p>
      <p className="text-brand-600 font-semibold mt-0.5">{d.score}%</p>
    </div>
  );
}

export default function SubjectRadarChart({ results }: SubjectRadarChartProps) {
  const sorted = [...results].sort((a, b) => {
    const yearA = Number(a.year) || 0;
    const yearB = Number(b.year) || 0;
    if (yearA !== yearB) return yearB - yearA;
    return String(b.term).localeCompare(String(a.term));
  });

  const [selectedId, setSelectedId] = useState<string>(sorted[0]?.id || "");

  const selectedResult = results.find((r) => r.id === selectedId) || sorted[0];

  if (!selectedResult) return null;

  const radarData = buildRadarChartData(selectedResult);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <p className="text-xs font-semibold text-gray-700">Subject Performance Radar</p>

        {results.length > 1 && (
          <Select value={selectedId} onValueChange={setSelectedId}>
            <SelectTrigger className="h-7 w-32 text-xs border-gray-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sorted.map((r) => (
                <SelectItem key={r.id} value={r.id} className="text-xs">
                  {formatTermLabel(r.term, r.year)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{
              fontSize: 10,
              fill: "#4b5563",
              fontFamily: "sans-serif",
            }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{
              fontSize: 8,
              fill: "#9ca3af",
            }}
            tickFormatter={(v) => `${v}%`}
            tickCount={5}
          />
          <Radar
            name="Score"
            dataKey="score"
            stroke="#1d4ed8"
            fill="#1d4ed8"
            fillOpacity={0.2}
            strokeWidth={2}
            dot={{
              fill: "#1d4ed8",
              strokeWidth: 0,
              r: 3,
            }}
          />
          <Tooltip content={<RadarTooltip />} />
        </RadarChart>
      </ResponsiveContainer>

      <p className="text-[10px] text-muted-foreground text-center mt-1">
        Showing: {formatTermLabel(selectedResult.term, selectedResult.year)} — Overall Average: {selectedResult.overallScore}%
      </p>
    </div>
  );
}
