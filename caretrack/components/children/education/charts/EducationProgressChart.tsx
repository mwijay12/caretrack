"use client";

import { useState } from "react";
import { BarChart3, TrendingUp, Activity, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import PerformanceSummaryCard from "./PerformanceSummaryCard";
import TermScoreBarChart from "./TermScoreBarChart";
import SubjectRadarChart from "./SubjectRadarChart";
import ScoreTrendLine from "./ScoreTrendLine";
import { EducationTermResult } from "@/types";
import {
  buildBarChartData,
  buildTrendData,
  calculatePerformanceStats,
} from "@/lib/charts/educationChartData";

interface EducationProgressChartProps {
  termResults: EducationTermResult[];
}

export default function EducationProgressChart({ termResults }: EducationProgressChartProps) {
  const [expanded, setExpanded] = useState(true);

  if (!termResults || termResults.length === 0) return null;

  const barData = buildBarChartData(termResults);
  const trendData = buildTrendData(termResults);
  const stats = calculatePerformanceStats(termResults);

  return (
    <div className="space-y-4">
      {/* Section header — collapsible */}
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center justify-between group cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-brand-600" />
          <h3 className="text-sm font-bold text-gray-800">
            Academic Performance & Progress Analytics
          </h3>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground group-hover:text-gray-700">
          <span>{expanded ? "Hide Charts" : "Show Charts"}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </div>
      </button>

      {expanded && (
        <div className="space-y-4">
          {/* Performance summary stats */}
          <PerformanceSummaryCard stats={stats} />

          {/* Charts card */}
          <Card className="border shadow-sm">
            <CardContent className="p-4">
              <Tabs defaultValue="bar" className="w-full">
                {/* Tab selector */}
                <TabsList className="bg-gray-100 border border-gray-200 p-1 h-auto rounded-lg mb-4 w-full sm:w-auto">
                  <TabsTrigger
                    value="bar"
                    className="text-xs px-3 py-1.5 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-brand-700 flex items-center gap-1.5"
                  >
                    <BarChart3 className="w-3 h-3" />
                    Term Scores
                  </TabsTrigger>
                  <TabsTrigger
                    value="radar"
                    className="text-xs px-3 py-1.5 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-brand-700 flex items-center gap-1.5"
                  >
                    <Activity className="w-3 h-3" />
                    Subjects Radar
                  </TabsTrigger>
                  <TabsTrigger
                    value="trend"
                    className="text-xs px-3 py-1.5 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-brand-700 flex items-center gap-1.5"
                  >
                    <TrendingUp className="w-3 h-3" />
                    Progress Trend
                  </TabsTrigger>
                </TabsList>

                {/* Bar chart tab */}
                <TabsContent value="bar" className="mt-0">
                  <TermScoreBarChart data={barData} />
                </TabsContent>

                {/* Radar chart tab */}
                <TabsContent value="radar" className="mt-0">
                  <SubjectRadarChart results={termResults} />
                </TabsContent>

                {/* Trend line tab */}
                <TabsContent value="trend" className="mt-0">
                  <ScoreTrendLine data={trendData} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
