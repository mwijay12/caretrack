"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
  LabelList,
} from "recharts";
import { TermChartData, GRADE_COLORS } from "@/lib/charts/educationChartData";

interface TermScoreBarChartProps {
  data: TermChartData[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: TermChartData; value: number }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;

  const d = payload[0].payload as TermChartData;

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs min-w-[140px]">
      <p className="font-bold text-gray-900 mb-1.5">{label}</p>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted-foreground">Score</span>
          <span className="font-bold text-gray-900">{d.score}%</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted-foreground">Grade</span>
          <span className="font-bold" style={{ color: d.color }}>
            Grade {d.grade}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function TermScoreBarChart({ data }: TermScoreBarChartProps) {
  if (data.length === 0) return null;

  return (
    <div className="w-full">
      <p className="text-xs font-semibold text-gray-700 mb-3">Overall Score Per Term</p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={data}
          margin={{
            top: 15,
            right: 10,
            left: -20,
            bottom: 0,
          }}
          barSize={data.length > 6 ? 24 : 36}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{
              fontSize: 10,
              fill: "#6b7280",
              fontFamily: "sans-serif",
            }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{
              fontSize: 10,
              fill: "#6b7280",
              fontFamily: "sans-serif",
            }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f9fafb", radius: 4 }} />

          <ReferenceLine
            y={50}
            stroke="#d1d5db"
            strokeDasharray="4 4"
            label={{
              value: "Pass 50%",
              position: "insideRight",
              fontSize: 9,
              fill: "#9ca3af",
            }}
          />

          <Bar dataKey="score" radius={[6, 6, 0, 0]} maxBarSize={50}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.9} />
            ))}
            <LabelList
              dataKey="score"
              position="top"
              formatter={((v: unknown) => `${v ?? 0}%`) as never}
              style={{
                fontSize: 10,
                fill: "#374151",
                fontWeight: 600,
                fontFamily: "sans-serif",
              }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Grade legend */}
      <div className="flex items-center gap-3 flex-wrap justify-center mt-3 text-xs">
        {Object.entries(GRADE_COLORS).map(([grade, color]) => {
          const inUse = data.some((d) => d.grade === grade);
          if (!inUse) return null;
          return (
            <div key={grade} className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color }} />
              <span className="text-[10px] text-muted-foreground font-medium">Grade {grade}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
