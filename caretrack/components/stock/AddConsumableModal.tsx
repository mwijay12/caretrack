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
import { Package, Plus, Loader2 } from "lucide-react";
import { StockCategory, ConsumableItem } from "@/types";
import { createConsumableItem } from "@/lib/firebase/stock";
import { useAuthContext } from "@/context/AuthContext";
import { toast } from "sonner";

interface AddConsumableModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddConsumableModal({
  open,
  onClose,
  onSuccess,
}: AddConsumableModalProps) {
  const { user } = useAuthContext();
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<StockCategory>("food_and_kitchen");
  const [currentQuantity, setCurrentQuantity] = useState("50");
  const [minThreshold, setMinThreshold] = useState("15");
  const [unit, setUnit] = useState("kg");
  const [unitCost, setUnitCost] = useState("");
  const [storageLocation, setStorageLocation] = useState("Main Kitchen Pantry");
  const [supplier, setSupplier] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter the consumable item name.");
      return;
    }

    const qty = parseFloat(currentQuantity) || 0;
    const min = parseFloat(minThreshold) || 0;
    const cost = unitCost ? parseFloat(unitCost) : undefined;

    setSubmitting(true);
    try {
      await createConsumableItem({
        name: name.trim(),
        category,
        currentQuantity: qty,
        minThreshold: min,
        unit: unit.trim() || "unit",
        unitCost: cost,
        storageLocation: storageLocation.trim() || "General Store",
        supplier: supplier.trim() || undefined,
        notes: notes.trim() || undefined,
        createdBy: user?.uid || "system",
      });

      toast.success(`${name} added to consumables inventory.`);
      onSuccess();
      onClose();
      // Reset form
      setName("");
      setCurrentQuantity("50");
      setMinThreshold("15");
      setUnit("kg");
      setUnitCost("");
      setSupplier("");
      setNotes("");
    } catch {
      toast.error("Failed to add consumable item.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            <Package className="w-5 h-5 text-emerald-600" />
            Add Consumable Supply / Stock Item
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Register kitchen supplies (salt, rice, beans), sanitation items, or stationery.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-gray-700">
              Item Name (Jina la Bidhaa) <span className="text-red-500">*</span>
            </Label>
            <Input
              placeholder="e.g. Table Salt (Chumvi ya mezani) / Mchele Super Kyela"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-10"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Category</Label>
              <Select
                value={category}
                onValueChange={(val: StockCategory) => setCategory(val)}
              >
                <SelectTrigger className="h-10 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="food_and_kitchen">Food & Kitchen (Chakula & Jikoni)</SelectItem>
                  <SelectItem value="hygiene_sanitation">Hygiene & Cleaning (Usafi)</SelectItem>
                  <SelectItem value="medical_supplies">Medical Supplies (Dawa & Huduma ya Kwanza)</SelectItem>
                  <SelectItem value="education_office">Education & Stationery (Vifaa vya Shule)</SelectItem>
                  <SelectItem value="clothes_bedding">Clothes & Bedding (Mavazi & Matandiko)</SelectItem>
                  <SelectItem value="other">Other Supplies</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Unit of Measure</Label>
              <Input
                placeholder="e.g. kg, liters, packets, bags, pieces"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                required
                className="h-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">
                Initial Stock <span className="text-red-500">*</span>
              </Label>
              <Input
                type="number"
                step="any"
                placeholder="50"
                value={currentQuantity}
                onChange={(e) => setCurrentQuantity(e.target.value)}
                required
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">
                Low Alert Threshold <span className="text-red-500">*</span>
              </Label>
              <Input
                type="number"
                step="any"
                placeholder="10"
                value={minThreshold}
                onChange={(e) => setMinThreshold(e.target.value)}
                required
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Unit Cost (TZS)</Label>
              <Input
                type="number"
                placeholder="e.g. 2500"
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                className="h-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Storage Location</Label>
              <Input
                placeholder="e.g. Main Kitchen Pantry / Store Room B"
                value={storageLocation}
                onChange={(e) => setStorageLocation(e.target.value)}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Supplier / Source</Label>
              <Input
                placeholder="e.g. Kariakoo Market / Local Bakery"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="h-10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-gray-700">Notes & Expiry Info</Label>
            <Textarea
              placeholder="Packaging notes, batch info, or shelf life details..."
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
              className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[130px]"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Consumable"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
