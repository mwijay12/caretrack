"use client";

import { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Gift,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Package,
  Share2,
  Printer,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Loader2,
  Utensils,
  Download,
} from "lucide-react";
import {
  ConsumableItem,
  DonationPledge,
  DonationItemPledge,
  PantryRequisition,
} from "@/types";
import {
  calculatePantryRequisitions,
  getDonationPledges,
  createDonationPledge,
  fulfillDonationPledge,
} from "@/lib/firebase/stockDonations";
import { useAuthContext } from "@/context/AuthContext";
import { useRole } from "@/hooks/useRole";
import { useCenterSettings } from "@/hooks/useCenterSettings";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

interface PantryDonationMatcherProps {
  consumables: ConsumableItem[];
  onStockUpdated: () => void;
}

export default function PantryDonationMatcher({
  consumables,
  onStockUpdated,
}: PantryDonationMatcherProps) {
  const { user, profile } = useAuthContext();
  const { can } = useRole();
  const { settings } = useCenterSettings();

  const [pledges, setPledges] = useState<DonationPledge[]>([]);
  const [loading, setLoading] = useState(true);

  // New Pledge Modal
  const [pledgeModalOpen, setPledgeModalOpen] = useState(false);
  const [donorName, setDonorName] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [donorOrg, setDonorOrg] = useState("");
  const [selectedItemId, setSelectedItemId] = useState("");
  const [pledgedQty, setPledgedQty] = useState("25");
  const [expectedDate, setExpectedDate] = useState(
    new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [pledgeNotes, setPledgeNotes] = useState("");
  const [submittingPledge, setSubmittingPledge] = useState(false);
  const [fulfillingId, setFulfillingId] = useState<string | null>(null);

  // Wishlist share modal
  const [wishlistModalOpen, setWishlistModalOpen] = useState(false);
  const wishlistCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const pList = await getDonationPledges();
        setPledges(pList);
      } catch (err) {
        console.error("Failed to load pledges:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const requisitions: PantryRequisition[] = calculatePantryRequisitions(consumables, pledges);

  const handleCreatePledge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorName.trim()) {
      toast.error("Please enter the donor's name.");
      return;
    }
    if (!selectedItemId) {
      toast.error("Please select a food item shortage to match.");
      return;
    }

    const targetItem = consumables.find((c) => c.id === selectedItemId);
    if (!targetItem) return;

    setSubmittingPledge(true);
    try {
      const newPledge: Omit<DonationPledge, "id" | "createdAt"> = {
        donorName: donorName.trim(),
        donorPhone: donorPhone.trim() || undefined,
        donorOrganization: donorOrg.trim() || undefined,
        status: "pledged",
        expectedDeliveryDate: expectedDate,
        notes: pledgeNotes.trim() || undefined,
        pledgedItems: [
          {
            itemId: targetItem.id,
            itemName: targetItem.name,
            category: targetItem.category,
            pledgedQuantity: parseFloat(pledgedQty) || 10,
            unit: targetItem.unit || "kg",
          },
        ],
      };

      await createDonationPledge(newPledge);
      const updated = await getDonationPledges();
      setPledges(updated);
      setPledgeModalOpen(false);
      toast.success(`Donation pledge from ${donorName} recorded & matched!`);

      // Reset
      setDonorName("");
      setDonorPhone("");
      setDonorOrg("");
      setPledgeNotes("");
    } catch {
      toast.error("Failed to create donation pledge.");
    } finally {
      setSubmittingPledge(false);
    }
  };

  const handleFulfill = async (pledge: DonationPledge) => {
    setFulfillingId(pledge.id);
    try {
      await fulfillDonationPledge(
        pledge,
        user?.uid || "staff",
        profile?.name || "Pantry Manager"
      );
      const updated = await getDonationPledges();
      setPledges(updated);
      onStockUpdated();
      toast.success(
        `Donation fulfilled! Consumables inventory automatically replenished.`
      );
    } catch {
      toast.error("Failed to fulfill pledge.");
    } finally {
      setFulfillingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-600/10 via-teal-500/10 to-amber-500/10 border border-emerald-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 font-bold">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-gray-900">
                  Pantry Donation Requisition Matcher
                </h3>
                <Badge className="bg-emerald-100 text-emerald-900 border-emerald-300 text-xs">
                  Automated Shortage Matching
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Automatically detects low pantry supplies (Salt, Rice, Beans, Oil) and matches them to incoming donor pledges for instant restocking.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setWishlistModalOpen(true)}
              className="border-emerald-300 text-emerald-800 hover:bg-emerald-50 text-xs font-semibold"
            >
              <Share2 className="w-3.5 h-3.5 mr-1.5" />
              Donor Food Wishlist
            </Button>

            {can("stock:manage") && (
              <Button
                size="sm"
                onClick={() => {
                  if (requisitions.length > 0) {
                    setSelectedItemId(requisitions[0].itemId);
                    setPledgedQty(String(requisitions[0].remainingDeficit || 25));
                  }
                  setPledgeModalOpen(true);
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Record Donor Pledge
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Requisitions Grid (Deficit Matcher Cards) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-rose-500" />
            Active Pantry Food Deficits & Urgency Ranking
          </h4>
          <span className="text-xs text-muted-foreground">
            {requisitions.length} pantry items require donor sponsorship
          </span>
        </div>

        {requisitions.length === 0 ? (
          <Card className="p-8 text-center bg-white border border-dashed border-gray-300">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <h5 className="text-sm font-bold text-gray-900">All Kitchen Pantry Supplies Are Well Stocked!</h5>
            <p className="text-xs text-muted-foreground mt-1">
              Salt, Rice, Beans, and Cooking Oil are above safe buffer thresholds.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {requisitions.map((req) => (
              <Card
                key={req.itemId}
                className="border border-gray-200 hover:border-emerald-300 transition-colors p-4 space-y-3 bg-white"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h5 className="text-sm font-bold text-gray-900">{req.itemName}</h5>
                    <p className="text-xs text-muted-foreground capitalize">
                      Category: {req.category.replace("_", " ")}
                    </p>
                  </div>

                  <Badge
                    className={`text-[10px] ${
                      req.urgencyLevel === "critical"
                        ? "bg-rose-100 text-rose-800 border-rose-300 animate-pulse"
                        : req.urgencyLevel === "high"
                        ? "bg-amber-100 text-amber-800 border-amber-300"
                        : "bg-blue-50 text-blue-800 border-blue-200"
                    }`}
                  >
                    {req.urgencyLevel === "critical"
                      ? "CRITICAL DEFICIT"
                      : req.urgencyLevel === "high"
                      ? "HIGH URGENCY"
                      : "RECOMMENDED"}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 p-2.5 bg-gray-50 rounded-lg text-center border border-gray-100">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold block">
                      In Stock
                    </span>
                    <strong className="text-xs text-gray-900">
                      {req.currentQuantity} {req.unit}
                    </strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold block">
                      Pledged
                    </span>
                    <strong className="text-xs text-emerald-700">
                      +{req.matchedPledgesTotal} {req.unit}
                    </strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold block">
                      Needed
                    </span>
                    <strong className="text-xs text-rose-700 font-bold">
                      {req.remainingDeficit} {req.unit}
                    </strong>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-500">Pledge Coverage</span>
                    <span className="font-bold text-emerald-700">
                      {Math.min(
                        100,
                        Math.round((req.matchedPledgesTotal / (req.deficitQuantity || 1)) * 100)
                      )}
                      %
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round((req.matchedPledgesTotal / (req.deficitQuantity || 1)) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="pt-2 border-t flex justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedItemId(req.itemId);
                      setPledgedQty(String(req.remainingDeficit || 20));
                      setPledgeModalOpen(true);
                    }}
                    className="text-xs h-7 border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                  >
                    Match Donor Pledge →
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Incoming Pledges Ledger */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
            <Gift className="w-4 h-4 text-emerald-600" />
            Donor Pledges Ledger & Auto-Restock Action
          </CardTitle>
          <CardDescription className="text-xs">
            Confirm deliveries from donors to automatically replenish consumable inventory
          </CardDescription>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="py-8 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
            </div>
          ) : pledges.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No active donor pledges logged yet.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {pledges.map((p) => (
                <div
                  key={p.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <strong className="text-sm font-bold text-gray-900">
                        {p.donorName}
                      </strong>
                      {p.donorOrganization && (
                        <Badge variant="outline" className="text-[10px] text-gray-600">
                          {p.donorOrganization}
                        </Badge>
                      )}
                      <Badge
                        className={`text-[10px] ${
                          p.status === "fulfilled"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : p.status === "pledged"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-gray-50 text-gray-700"
                        }`}
                      >
                        {p.status.toUpperCase()}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-xs text-gray-800 font-medium">
                      Pledged:{" "}
                      {p.pledgedItems.map((item, idx) => (
                        <span key={idx} className="bg-emerald-50 text-emerald-900 px-2 py-0.5 rounded border border-emerald-200">
                          {item.pledgedQuantity} {item.unit} of {item.itemName}
                        </span>
                      ))}
                    </div>

                    <p className="text-[11px] text-muted-foreground">
                      Expected Delivery: {formatDate(p.expectedDeliveryDate)}
                      {p.donorPhone && ` · Tel: ${p.donorPhone}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {p.status === "pledged" && can("stock:manage") && (
                      <Button
                        size="sm"
                        onClick={() => handleFulfill(p)}
                        disabled={fulfillingId === p.id}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        {fulfillingId === p.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                        )}
                        Receive & Restock Pantry
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Record Pledge Modal */}
      <Dialog open={pledgeModalOpen} onOpenChange={setPledgeModalOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Gift className="w-4 h-4 text-emerald-600" />
              Record Donor Food Supply Pledge
            </DialogTitle>
            <DialogDescription className="text-xs">
              Link donor promised supplies (Salt, Rice, Beans, Oil) to inventory requisitions
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreatePledge} className="space-y-3.5 mt-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Shortage Item to Pledge *</Label>
              <Select value={selectedItemId} onValueChange={setSelectedItemId}>
                <SelectTrigger className="text-xs">
                  <SelectValue placeholder="Select supply" />
                </SelectTrigger>
                <SelectContent>
                  {consumables.map((c) => (
                    <SelectItem key={c.id} value={c.id} className="text-xs">
                      {c.name} (Current: {c.quantity} {c.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Pledged Quantity *</Label>
                <Input
                  type="number"
                  value={pledgedQty}
                  onChange={(e) => setPledgedQty(e.target.value)}
                  placeholder="e.g. 50"
                  required
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Expected Delivery Date</Label>
                <Input
                  type="date"
                  value={expectedDate}
                  onChange={(e) => setExpectedDate(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Donor / Sponsor Full Name *</Label>
              <Input
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="e.g. Rotary Club Mikocheni / Mama Mary"
                required
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Donor Phone</Label>
                <Input
                  value={donorPhone}
                  onChange={(e) => setDonorPhone(e.target.value)}
                  placeholder="+255 7XX XXX XXX"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Organization (Optional)</Label>
                <Input
                  value={donorOrg}
                  onChange={(e) => setDonorOrg(e.target.value)}
                  placeholder="e.g. Church / NGO"
                  className="text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Notes / Transportation Method</Label>
              <Input
                value={pledgeNotes}
                onChange={(e) => setPledgeNotes(e.target.value)}
                placeholder="e.g. Will deliver on Saturday morning"
                className="text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPledgeModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submittingPledge}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                {submittingPledge ? "Saving..." : "Save Donor Pledge"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Shareable Donor Wishlist Modal */}
      <Dialog open={wishlistModalOpen} onOpenChange={setWishlistModalOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Share2 className="w-4 h-4 text-emerald-600" />
              Weekly Food & Pantry Wishlist
            </DialogTitle>
            <DialogDescription className="text-xs">
              Live wishlist generated directly from current pantry shortages for donors and sponsors
            </DialogDescription>
          </DialogHeader>

          <div
            ref={wishlistCardRef}
            className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 text-white space-y-4 shadow-xl border border-emerald-500/30"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h4 className="text-base font-bold text-white tracking-wide">
                  {settings?.centerName || "Children's Care Center"}
                </h4>
                <p className="text-xs text-emerald-300">
                  {settings?.district && settings?.region ? `${settings.district}, ${settings.region}` : settings?.centerAddress ? settings.centerAddress.split(',')[0].trim() : "Tanzania"} · Pantry Food Appeal · CareTrack
                </p>
              </div>
              <Badge className="bg-amber-400 text-amber-950 font-bold text-[10px]">
                Active Needs
              </Badge>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-gray-200 font-medium">
                Dear Donors &amp; Friends, our residential kitchen urgently requires the following pantry supplies for our children&apos;s daily meals this week:
              </p>

              <div className="space-y-1.5 pt-1">
                {requisitions.map((r, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 rounded-lg bg-white/10 text-xs border border-white/5"
                  >
                    <span className="font-semibold text-emerald-200">
                      • {r.itemName}
                    </span>
                    <Badge className="bg-emerald-500 text-white font-bold text-[11px]">
                      Need: {r.remainingDeficit} {r.unit}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-emerald-200/80">
              <span className="truncate max-w-[200px]">Drop-off: {settings?.centerName || "Care Center Campus"}</span>
              <span>Contact: {settings?.centerPhone || "+255 754 711 218"}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              size="sm"
              onClick={() => {
                const cName = settings?.centerName || "Children's Care Center";
                const cPhone = settings?.centerPhone || "+255 754 711 218";
                const cLocation = settings?.centerAddress || "Center Campus, Tanzania";

                navigator.clipboard.writeText(
                  `*${cName} - Weekly Pantry Food Appeal*\n\n` +
                    requisitions
                      .map((r) => `• ${r.itemName}: Need ${r.remainingDeficit} ${r.unit}`)
                      .join("\n") +
                    `\n\nDrop-off Location: ${cLocation}\nContact: ${cPhone}\nThank you for supporting our children.`
                );
                toast.success("Wishlist copied to clipboard for WhatsApp!");
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              Copy for WhatsApp / SMS
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
