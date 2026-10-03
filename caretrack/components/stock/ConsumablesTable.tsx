"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Package,
  AlertTriangle,
  ArrowDownUp,
  Trash2,
  CheckCircle2,
  XCircle,
  Plus,
  Minus,
  MapPin,
} from "lucide-react";
import { ConsumableItem, StockStatus, StockCategory } from "@/types";
import { deleteConsumableItem } from "@/lib/firebase/stock";
import { toast } from "sonner";
import { useRole } from "@/hooks/useRole";

interface ConsumablesTableProps {
  items: ConsumableItem[];
  onSelectItemForTransaction: (item: ConsumableItem) => void;
  onRefresh: () => void;
}

const categoryLabels: Record<StockCategory, string> = {
  food_and_kitchen: "Food & Kitchen (Jikoni)",
  food_kitchen: "Food & Kitchen (Jikoni)",
  hygiene_sanitation: "Hygiene & Cleaning",
  hygiene_cleaning: "Hygiene & Cleaning",
  medical_supplies: "Medical Supplies",
  education_office: "Education & Office",
  school_stationery: "Education & Stationery",
  clothes_bedding: "Clothes & Bedding",
  general: "General Supplies",
  other: "Other Supplies",
};

export default function ConsumablesTable({
  items,
  onSelectItemForTransaction,
  onRefresh,
}: ConsumablesTableProps) {
  const { can } = useRole();

  const handleDelete = async (item: ConsumableItem) => {
    if (!confirm(`Are you sure you want to delete ${item.name}?`)) return;
    try {
      await deleteConsumableItem(item.id);
      toast.success(`${item.name} deleted.`);
      onRefresh();
    } catch {
      toast.error("Failed to delete stock item.");
    }
  };

  return (
    <div className="rounded-xl border bg-white overflow-hidden shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50 hover:bg-gray-50">
            <TableHead className="font-semibold text-gray-700">Item Name</TableHead>
            <TableHead className="font-semibold text-gray-700">Category</TableHead>
            <TableHead className="font-semibold text-gray-700">Current Stock</TableHead>
            <TableHead className="font-semibold text-gray-700">Threshold</TableHead>
            <TableHead className="font-semibold text-gray-700">Location</TableHead>
            <TableHead className="font-semibold text-gray-700">Status</TableHead>
            <TableHead className="text-right font-semibold text-gray-700">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const isLow = item.status === "low_stock";
            const isOut = item.status === "out_of_stock";

            return (
              <TableRow key={item.id} className="hover:bg-emerald-50/30 transition-colors">
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                        isOut
                          ? "bg-rose-100 text-rose-700"
                          : isLow
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      <Package className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{item.name}</p>
                      {item.unitCost && (
                        <p className="text-[11px] text-muted-foreground">
                          TZS {item.unitCost.toLocaleString()} / {item.unit}
                        </p>
                      )}
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  <Badge variant="outline" className="text-xs font-medium bg-gray-50 text-gray-700">
                    {categoryLabels[item.category] || item.category}
                  </Badge>
                </TableCell>

                <TableCell>
                  <span
                    className={`text-sm font-bold ${
                      isOut ? "text-rose-600" : isLow ? "text-amber-600" : "text-gray-900"
                    }`}
                  >
                    {item.quantity ?? item.currentQuantity ?? 0}{" "}
                    <span className="font-normal text-xs text-muted-foreground">{item.unit}</span>
                  </span>
                </TableCell>

                <TableCell className="text-xs text-muted-foreground">
                  Min: {item.minThreshold} {item.unit}
                </TableCell>

                <TableCell className="text-xs text-gray-600">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                    {item.storageLocation || "Kitchen Store"}
                  </span>
                </TableCell>

                <TableCell>
                  <Badge
                    variant="outline"
                    className={`text-[11px] font-semibold px-2 py-0.5 ${
                      isOut
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : isLow
                        ? "bg-amber-50 text-amber-700 border-amber-300"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    {isOut ? (
                      <>
                        <XCircle className="w-3 h-3 mr-1 inline-block" /> Out of Stock
                      </>
                    ) : isLow ? (
                      <>
                        <AlertTriangle className="w-3 h-3 mr-1 inline-block text-amber-600" /> Low Stock
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3 h-3 mr-1 inline-block text-emerald-600" /> In Stock
                      </>
                    )}
                  </Badge>
                </TableCell>

                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {(can("stock:transact") || can("stock:manage")) && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onSelectItemForTransaction(item)}
                        className="h-8 px-2.5 text-xs text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                      >
                        <ArrowDownUp className="w-3.5 h-3.5 mr-1" />
                        In / Out
                      </Button>
                    )}

                    {can("stock:manage") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(item)}
                        className="h-8 w-8 p-0 text-red-400 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
