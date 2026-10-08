"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Package,
  Plus,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowDownUp,
  History,
  Loader2,
  TrendingDown,
  Warehouse,
  Gift,
} from "lucide-react";
import { ConsumableItem, StockTransaction, StockCategory } from "@/types";
import {
  getConsumableItems,
  getStockTransactions,
} from "@/lib/firebase/stock";
import ConsumablesTable from "@/components/stock/ConsumablesTable";
import AddConsumableModal from "@/components/stock/AddConsumableModal";
import StockTransactionModal from "@/components/stock/StockTransactionModal";
import PantryDonationMatcher from "@/components/stock/PantryDonationMatcher";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { useRole } from "@/hooks/useRole";
import { useLanguage } from "@/context/LanguageContext";
import { useAuthContext } from "@/context/AuthContext";
import DemoReadOnlyNotice from "@/components/demo/DemoReadOnlyNotice";

export default function StockPage() {
  const { can } = useRole();
  const { isDemo } = useAuthContext();
  const { t, isSwahili } = useLanguage();

  const [items, setItems] = useState<ConsumableItem[]>([]);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Modal states
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedItemForTx, setSelectedItemForTx] = useState<ConsumableItem | null>(null);

  const loadStockData = async () => {
    setLoading(true);
    try {
      // Guest preview: static sample pantry, never Firestore.
      if (isDemo) {
        const { DEMO_MOCK_STOCK } = await import("@/lib/demo/mockExtra");
        setItems(DEMO_MOCK_STOCK);
        setTransactions([]);
        return;
      }
      const [itemsData, txData] = await Promise.all([
        getConsumableItems(),
        getStockTransactions(undefined, 50),
      ]);
      setItems(itemsData);
      setTransactions(txData);
    } catch {
      toast.error("Failed to load inventory data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStockData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDemo]);

  const filteredItems = items.filter((item) => {
    const matchesQuery =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.storageLocation || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.notes || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;

    return matchesQuery && matchesCategory && matchesStatus;
  });

  const lowStockItems = items.filter((i) => i.status === "low_stock");
  const outOfStockItems = items.filter((i) => i.status === "out_of_stock");
  const inStockItems = items.filter((i) => i.status === "in_stock");

  const totalValue = items.reduce(
    (acc, curr) =>
      acc +
      (curr.quantity ?? curr.currentQuantity ?? 0) *
        (curr.unitCost ?? curr.unitPrice ?? 0),
    0
  );

  return (
    <div className="space-y-6 animate-fade-in-down">
      {isDemo && <DemoReadOnlyNotice />}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">
              {t("stock_page_title")}
            </h1>
            <Badge className="bg-blue-100 text-blue-800 border-blue-300">
              {t("stock_page_badge")}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t("stock_page_desc")}
          </p>
        </div>

        {(can("stock:manage") || can("stock:transact")) && (
          <Button
            onClick={() => setAddModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t("stock_add_item_btn")}
          </Button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-blue-50/50">
          <p className="text-xs font-semibold text-muted-foreground uppercase">{t("stock_kpi_total")}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{items.length}</p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {inStockItems.length} {t("stock_kpi_well_stocked")}
          </p>
        </Card>
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-amber-50/50">
          <p className="text-xs font-semibold text-amber-700 uppercase">{t("stock_kpi_low_alerts")}</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{lowStockItems.length}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("stock_kpi_below_min")}</p>
        </Card>
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-rose-50/50">
          <p className="text-xs font-semibold text-rose-700 uppercase">{t("stock_kpi_out_stock")}</p>
          <p className="text-2xl font-bold text-rose-700 mt-1">{outOfStockItems.length}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("stock_kpi_procurement")}</p>
        </Card>
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-blue-50/40">
          <p className="text-xs font-semibold text-blue-700 uppercase">{t("stock_kpi_value")}</p>
          <p className="text-xl font-bold text-blue-700 mt-1">
            TZS {totalValue.toLocaleString()}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("stock_kpi_valuation")}</p>
        </Card>
      </div>

      {/* Low Stock Warning Alert Banner */}
      {lowStockItems.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs sm:text-sm font-bold text-amber-900">
              {isSwahili ? "Tahadhari ya Upungufu wa Stoo" : "Low Stock Warning"}: {lowStockItems.length} {isSwahili ? "bidhaa zinahitaji kuongezwa" : "items need replenishment"}
            </h4>
            <div className="flex flex-wrap gap-2 pt-1">
              {lowStockItems.map((item) => {
                const qty = item.quantity ?? item.currentQuantity ?? 0;
                return (
                  <Badge
                    key={item.id}
                    variant="outline"
                    className="bg-white text-amber-900 border-amber-300 text-xs flex items-center gap-1"
                  >
                    <AlertTriangle className="w-3 h-3 text-amber-600" /> {item.name}: {qty} {item.unit} ({isSwahili ? "Kiwango cha Chini" : "Threshold"}: {item.minThreshold} {item.unit})
                  </Badge>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tabs: Inventory Table vs Donation Matcher vs Transaction History */}
      <Tabs defaultValue="inventory" className="space-y-4">
        <TabsList className="bg-gray-100 p-1 rounded-xl flex-wrap">
          <TabsTrigger value="inventory" className="px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2">
            <Warehouse className="w-4 h-4 text-blue-600" />
            {t("stock_tab_inventory")} ({items.length})
          </TabsTrigger>
          <TabsTrigger value="matcher" className="px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2">
            <Gift className="w-4 h-4 text-amber-600" />
            {t("stock_tab_matcher")} ({lowStockItems.length} {isSwahili ? "Upungufu" : "Shortages"})
          </TabsTrigger>
          <TabsTrigger value="transactions" className="px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2">
            <History className="w-4 h-4 text-blue-600" />
            {t("stock_tab_transactions")} ({transactions.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder={isSwahili ? "Tafuta bidhaa ya stoo (chumvi, mchele, sabuni) au eneo..." : "Search by supply name (salt, rice, soap) or pantry location..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="h-10 w-full sm:w-[190px] text-xs">
                  <Filter className="w-3.5 h-3.5 mr-2 text-gray-500" />
                  <SelectValue placeholder={isSwahili ? "Makundi Yote" : "All Categories"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isSwahili ? "Makundi Yote" : "All Categories"}</SelectItem>
                  <SelectItem value="food_and_kitchen">{isSwahili ? "Chakula na Jikoni" : "Food & Kitchen"}</SelectItem>
                  <SelectItem value="hygiene_sanitation">{isSwahili ? "Usafi na Mazingira" : "Hygiene & Cleaning"}</SelectItem>
                  <SelectItem value="medical_supplies">{isSwahili ? "Vifaa vya Afya & Dawa" : "Medical Supplies"}</SelectItem>
                  <SelectItem value="education_office">{isSwahili ? "Elimu na Vifaa vya Ofisi" : "Education & Office"}</SelectItem>
                  <SelectItem value="clothes_bedding">{isSwahili ? "Mavazi na Matandiko" : "Clothes & Bedding"}</SelectItem>
                  <SelectItem value="other">{isSwahili ? "Vifaa Vingine" : "Other Supplies"}</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-10 w-full sm:w-[140px] text-xs">
                  <SelectValue placeholder={isSwahili ? "Hali Zote" : "All Statuses"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isSwahili ? "Hali Zote" : "All Statuses"}</SelectItem>
                  <SelectItem value="in_stock">{isSwahili ? "Ipo Stoo" : "In Stock"}</SelectItem>
                  <SelectItem value="low_stock">{isSwahili ? "Iko Chini" : "Low Stock"}</SelectItem>
                  <SelectItem value="out_of_stock">{isSwahili ? "Imeisha" : "Out of Stock"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : filteredItems.length === 0 ? (
            <Card className="p-12 text-center border-dashed rounded-2xl space-y-3">
              <Package className="w-12 h-12 text-gray-300 mx-auto" />
              <h3 className="text-base font-bold text-gray-800">
                {isSwahili ? "Hakuna Bidhaa Zilizopatikana" : "No Consumables Found"}
              </h3>
              <p className="text-xs text-muted-foreground">
                {searchQuery || categoryFilter !== "all"
                  ? (isSwahili ? "Jaribu kufuta maneno ya utafutaji au vichujio." : "Try clearing your search query or filters.")
                  : (isSwahili ? "Bado hakuna bidhaa zilizosajiliwa kwenye stoo." : "No stock items registered yet.")}
              </p>
            </Card>
          ) : (
            <ConsumablesTable
              items={filteredItems}
              onSelectItemForTransaction={(item) => setSelectedItemForTx(item)}
              onRefresh={loadStockData}
            />
          )}
        </TabsContent>

        <TabsContent value="matcher" className="space-y-4">
          <PantryDonationMatcher consumables={items} onStockUpdated={loadStockData} />
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card className="border shadow-sm overflow-hidden">
            <div className="p-4 bg-gray-50 border-b flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-800">
                {isSwahili ? "Daftari la Kuingiza na Kutoa Bidhaa Stoo" : "Recent Pantry In / Out Ledger"}
              </h3>
              <Badge variant="outline" className="text-xs font-semibold">
                {isSwahili ? "Mienendo 50 ya karibuni" : "Last 50 movements"}
              </Badge>
            </div>
            <div className="divide-y max-h-[600px] overflow-y-auto">
              {transactions.length === 0 ? (
                <p className="p-8 text-center text-xs text-muted-foreground">
                  {isSwahili ? "Bado hakuna mienendo ya stoo iliyorekodiwa." : "No stock transactions recorded yet."}
                </p>
              ) : (
                transactions.map((tx) => (
                  <div key={tx.id} className="p-4 flex items-start justify-between gap-4 hover:bg-gray-50/70 text-xs">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                          tx.type === "stock_in"
                            ? "bg-blue-100 text-blue-700"
                            : tx.type === "stock_out"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {tx.type === "stock_in" ? (isSwahili ? "INGIA" : "IN") : tx.type === "stock_out" ? (isSwahili ? "TOKA" : "OUT") : (isSwahili ? "REK" : "ADJ")}
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-semibold text-gray-900 text-sm">
                          {tx.itemName}{" "}
                          <span
                            className={
                              tx.type === "stock_in" ? "text-blue-700 font-bold" : "text-amber-700 font-bold"
                            }
                          >
                            ({tx.type === "stock_in" ? "+" : "-"}{tx.quantity} {tx.unit})
                          </span>
                        </p>
                        {tx.purpose && <p className="text-gray-600">{isSwahili ? "Sababu:" : "Reason:"} {tx.purpose}</p>}
                        {tx.recipientOrSource && (
                          <p className="text-muted-foreground text-[11px]">
                            {isSwahili ? "Mhusika:" : "Party:"} {tx.recipientOrSource} · {isSwahili ? "Mfanyakazi:" : "Staff:"} {tx.performedByName || (isSwahili ? "Mfanyakazi wa Zamu" : "Duty Staff")}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      {formatDate(tx.date || tx.createdAt || new Date().toISOString())}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <AddConsumableModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSuccess={loadStockData}
      />

      <StockTransactionModal
        open={!!selectedItemForTx}
        onClose={() => setSelectedItemForTx(null)}
        item={selectedItemForTx}
        onSuccess={loadStockData}
      />
    </div>
  );
}
