"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Baby } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChildOption } from "@/types";
import { cn } from "@/lib/utils";
import { differenceInYears, parseISO } from "date-fns";

interface ChildSelectorProps {
  options: ChildOption[];
  selectedChild: ChildOption | null;
  onSelect: (child: ChildOption | null) => void;
}

export default function ChildSelector({
  options,
  selectedChild,
  onSelect,
}: ChildSelectorProps) {
  const handleSelect = (childId: string) => {
    if (childId === "none") {
      onSelect(null);
      return;
    }
    const child = options.find((c) => c.id === childId);
    onSelect(child || null);
  };

  const getAge = (dob: string) => {
    try {
      return differenceInYears(new Date(), parseISO(dob));
    } catch {
      return null;
    }
  };

  return (
    <Card className="border shadow-sm border-violet-200 bg-gradient-to-r from-violet-50/60 to-white">
      <CardContent className="p-5">
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
              <Baby className="w-4 h-4 text-violet-600" />
            </div>
            <div>
              <Label className="text-sm font-semibold text-gray-800">
                Select Child{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  (optional — for individual child reports)
                </span>
              </Label>
            </div>
          </div>

          {/* Selector row */}
          <div className="flex items-center gap-3">
            <Select
              value={selectedChild?.id || "none"}
              onValueChange={handleSelect}
            >
              <SelectTrigger className="flex-1 h-10 bg-white">
                <SelectValue placeholder="Choose a child to populate child fields..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">
                  <span className="text-muted-foreground">
                    No child selected (General report)
                  </span>
                </SelectItem>
                {options.map((child) => {
                  const age = child.dob ? getAge(child.dob) : null;
                  return (
                    <SelectItem key={child.id} value={child.id}>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{child.name}</span>
                        {age !== null && (
                          <span className="text-xs text-muted-foreground">
                            ({age} yrs)
                          </span>
                        )}
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] py-0 px-1 capitalize",
                            child.gender?.toLowerCase() === "male"
                              ? "bg-blue-50 text-blue-600 border-blue-200"
                              : "bg-pink-50 text-pink-600 border-pink-200"
                          )}
                        >
                          {child.gender}
                        </Badge>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Helper hint */}
          {selectedChild ? (
            <p className="text-xs text-emerald-700 font-medium">
              ✓ Child details auto-populated for {selectedChild.name}.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Selecting a child auto-fills their name, DOB, age, gender, admission date, and health notes into the report.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
