"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowDownCircle, ArrowUpCircle, RefreshCw, Loader2 } from "lucide-react";
import { ConsumableItem, StockTransactionType } from "@/types";
import { recordStockTransaction } from "@/lib/firebase/stock";
import { useAuthContext } from "@/context/AuthContext";
import { toast } from "sonner";

interface StockTransactionModalProps {
  open: boolean;
  onClose: () => void;
  item: ConsumableItem | null;
  onSuccess: () => void;
}

export default function StockTransactionModal({
  open,
  onClose,
  item,
  onSuccess,
}: StockTransactionModalProps) {
  const { user, profile } = useAuthContext();
  const [submitting, setSubmitting] = useState(false);

  const [type, setType] = useState<StockTransactionType>("stock_out");
  const [quantity, setQuantity] = useState("5");
  const [purpose, setPurpose] = useState("Daily Kitchen Food Preparation");
  const [recipientOrSource, setRecipientOrSource] = useState("Chef / Kitchen Duty Staff");
  const [notes, setNotes] = useState("");

  if (!item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty <= 0) {
      toast.error("Please enter a valid quantity greater than 0.");
      return;
    }

    const availableQty = item.quantity ?? item.currentQuantity ?? 0;
    if (type === "stock_out" && qty > availableQty) {
      toast.error(
        `Cannot issue ${qty} ${item.unit}. Only ${availableQty} ${item.unit} available in stock!`
      );
      return;
    }

    setSubmitting(true);
    try {
      await recordStockTransaction({
        itemId: item.id,
        itemName: item.name,
        type,
        quantity: qty,
        unit: item.unit,
        purpose: purpose.trim() || undefined,
        recipientOrSource: recipientOrSource.trim() || undefined,
        performedBy: user?.uid || "system",
        performedByName: profile?.name || "Staff",
        notes: notes.trim() || undefined,
      });

      toast.success(
        `${type === "stock_in" ? "Received" : "Issued"} ${qty} ${item.unit} of ${item.name}.`
      );
      onSuccess();
      onClose();
      // Reset
      setQuantity("5");
      setNotes("");
    } catch {
      toast.error("Failed to record transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  const availableStock = item.quantity ?? item.currentQuantity ?? 0;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            {type === "stock_in" ? (
              <ArrowDownCircle className="w-5 h-5 text-emerald-600" />
            ) : type === "stock_out" ? (
              <ArrowUpCircle className="w-5 h-5 text-amber-600" />
            ) : (
              <RefreshCw className="w-5 h-5 text-blue-600" />
            )}
            Stock Transaction: {item.name}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Current Stock: <strong>{availableStock} {item.unit}</strong> in {item.storageLocation || item.location || "Pantry"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-gray-700">Transaction Type</Label>
            <Select
              value={type}
              onValueChange={(val: StockTransactionType) => {
                setType(val);
                if (val === "stock_in") {
                  setPurpose("Restocking / Donation Delivery");
                  setRecipientOrSource("Supplier / Donor");
                } else if (val === "stock_out") {
                  setPurpose("Daily Kitchen Food Preparation");
                  setRecipientOrSource("Chef / Kitchen Duty Staff");
                }
              }}
            >
              <SelectTrigger className="h-10 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="stock_out">Stock Out / Kitchen Issue (Kutoa Stoo)</SelectItem>
                <SelectItem value="stock_in">Stock In / Receipt (Kupokea Stoo)</SelectItem>
                <SelectItem value="adjustment">Inventory Adjustment / Audit (Kusawazisha)</SelectItem>
                <SelectItem value="waste">Damage / Expired / Waste (Uharibifu)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">
                Quantity ({item.unit}) <span className="text-red-500">*</span>
              </Label>
              <Input
                type="number"
                step="any"
                min="0.1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Unit</Label>
              <Input value={item.unit} disabled className="h-10 bg-gray-100" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-gray-700">
              Purpose / Reason (Kusudi / Matumizi)
            </Label>
            <Input
              placeholder="e.g. Lunch cooking for 45 children / Sanitation"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="h-10"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-gray-700">
              Issued To / Received From
            </Label>
            <Input
              placeholder="e.g. Mary (Kitchen Staff) / Kariakoo Vendor"
              value={recipientOrSource}
              onChange={(e) => setRecipientOrSource(e.target.value)}
              className="h-10"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-gray-700">Additional Notes</Label>
            <Textarea
              placeholder="Batch number, condition notes..."
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="resize-none text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={submitting}
              className={`${
                type === "stock_in"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-amber-600 hover:bg-amber-700"
              } text-white min-w-[130px]`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                  Updating...
                </>
              ) : (
                "Record Entry"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
