"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { TrendChartData, GRADE_COLORS } from "@/lib/charts/educationChartData";

interface ScoreTrendLineProps {
  data: TrendChartData[];
}

interface CustomDotProps {
  cx?: number;
  cy?: number;
  payload?: TrendChartData;
}

function CustomDot(props: CustomDotProps) {
  const { cx, cy, payload } = props;
  const score = payload?.score || 0;
  const grade =
    score >= 80 ? "A" : score >= 70 ? "B" : score >= 60 ? "C" : score >= 50 ? "D" : "F";

  const color = GRADE_COLORS[grade] || "#3b82f6";

  return (
    <circle
      cx={cx}
      cy={cy}
      r={5}
      fill={color}
      stroke="#ffffff"
      strokeWidth={2}
    />
  );
}

interface TrendTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function TrendTooltip({ active, payload, label }: TrendTooltipProps) {
  if (!active || !payload?.length) return null;
  const score = payload[0].value as number;
  const grade =
    score >= 80 ? "A" : score >= 70 ? "B" : score >= 60 ? "C" : score >= 50 ? "D" : "F";

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-2.5 text-xs">
      <p className="font-bold text-gray-900 mb-1">{label}</p>
      <p className="text-brand-600 font-bold text-sm">{score}%</p>
      <p className="text-muted-foreground mt-0.5">Grade {grade}</p>
    </div>
  );
}

export default function ScoreTrendLine({ data }: ScoreTrendLineProps) {
  if (data.length < 2) {
    return (
      <div className="flex flex-col items-center justify-center h-[180px] text-center p-4 bg-gray-50/50 border border-dashed rounded-xl">
        <p className="text-xs font-semibold text-gray-700">Insufficient Data for Trend Line</p>
        <p className="text-[11px] text-muted-foreground max-w-[220px] mt-1">
          Add at least 2 term results to visualize academic performance trends over time.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <p className="text-xs font-semibold text-gray-700 mb-3">Academic Performance Progress Trend</p>
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart
          data={data}
          margin={{
            top: 10,
            right: 10,
            left: -20,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.02} />
            </linearGradient>
          </defs>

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

          <ReferenceLine
            y={50}
            stroke="#e5e7eb"
            strokeDasharray="4 4"
            label={{
              value: "Pass 50%",
              position: "insideRight",
              fontSize: 9,
              fill: "#9ca3af",
            }}
          />

          <Tooltip content={<TrendTooltip />} />

          <Area
            type="monotone"
            dataKey="score"
            stroke="#1d4ed8"
            strokeWidth={2.5}
            fill="url(#trendGradient)"
            dot={<CustomDot />}
            activeDot={{
              r: 7,
              fill: "#1d4ed8",
              stroke: "#ffffff",
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
