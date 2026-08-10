"use client";

import React, { memo, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { StaffProfile } from "@/types";
import { VIRTUAL_LIST_CONFIG } from "@/lib/performance/virtualList";

interface VirtualStaffListProps {
  staffList: StaffProfile[];
  renderItem: (member: StaffProfile, index: number) => React.ReactNode;
}

const THRESHOLD = VIRTUAL_LIST_CONFIG.VIRTUALIZE_THRESHOLD;

function VirtualStaffListInner({
  staffList: items,
  renderItem,
}: VirtualStaffListProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => VIRTUAL_LIST_CONFIG.STAFF_CARD_HEIGHT,
    overscan: VIRTUAL_LIST_CONFIG.OVERSCAN_COUNT,
  });

  if (items.length < THRESHOLD) {
    return (
      <div className="space-y-3">
        {items.map((member, i) => renderItem(member, i))}
      </div>
    );
  }

  return (
    <div
      ref={parentRef}
      className="overflow-auto max-h-[650px] pr-1"
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: "100%",
          position: "relative",
        }}
      >
        {virtualizer.getVirtualItems().map((vi) => (
          <div
            key={vi.key}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: `${vi.size}px`,
              transform: `translateY(${vi.start}px)`,
            }}
          >
            {renderItem(items[vi.index], vi.index)}
          </div>
        ))}
      </div>
    </div>
  );
}

export const VirtualStaffList = memo(VirtualStaffListInner);
VirtualStaffList.displayName = "VirtualStaffList";
