import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "./config";
import { COLLECTIONS } from "@/constants";
import { ConsumableItem, StockTransaction, StockCategory, StockStatus } from "@/types";

export type CreateConsumableInput = Partial<Omit<ConsumableItem, "id" | "createdAt" | "updatedAt" | "status">> & {
  name: string;
  category: StockCategory;
  unit: string;
  minThreshold: number;
  quantity?: number;
  currentQuantity?: number;
  storageLocation?: string;
  location?: string;
  unitCost?: number;
  unitPrice?: number;
  supplier?: string;
  notes?: string;
  createdBy?: string;
};

function computeStatus(quantity: number, minThreshold: number): StockStatus {
  if (quantity <= 0) return "out_of_stock";
  if (quantity <= minThreshold) return "low_stock";
  return "in_stock";
}

// ─── Get all consumable items ──────────────────────────────────────────────────

export async function getConsumables(categoryFilter?: StockCategory): Promise<ConsumableItem[]> {
  try {
    const stockRef = collection(db, COLLECTIONS.INVENTORY);
    let q = query(stockRef, orderBy("name", "asc"), limit(200));

    if (categoryFilter) {
      q = query(
        stockRef,
        where("category", "==", categoryFilter),
        orderBy("name", "asc"),
        limit(200)
      );
    }

    const snap = await getDocs(q);
    return snap.docs.map((doc) => {
      const data = doc.data();
      const qty = data.quantity ?? data.currentQuantity ?? 0;
      const threshold = data.minThreshold ?? 10;
      const status = computeStatus(qty, threshold);
      const loc = data.storageLocation ?? data.location ?? "Main Kitchen Pantry";
      return {
        id: doc.id,
        ...data,
        quantity: qty,
        currentQuantity: qty,
        storageLocation: loc,
        location: loc,
        unitCost: data.unitCost ?? data.unitPrice,
        unitPrice: data.unitPrice ?? data.unitCost,
        status,
      } as ConsumableItem;
    });
  } catch (error) {
    console.error("Error fetching consumables:", error);
    return [];
  }
}

// ─── Get single consumable item ───────────────────────────────────────────────

export async function getConsumableById(id: string): Promise<ConsumableItem | null> {
  try {
    const itemRef = doc(db, COLLECTIONS.INVENTORY, id);
    const snap = await getDoc(itemRef);
    if (!snap.exists()) return null;
    const data = snap.data();
    const qty = data.quantity ?? data.currentQuantity ?? 0;
    const threshold = data.minThreshold ?? 10;
    const loc = data.storageLocation ?? data.location ?? "Main Kitchen Pantry";
    return {
      id: snap.id,
      ...data,
      quantity: qty,
      currentQuantity: qty,
      storageLocation: loc,
      location: loc,
      unitCost: data.unitCost ?? data.unitPrice,
      unitPrice: data.unitPrice ?? data.unitCost,
      status: computeStatus(qty, threshold),
    } as ConsumableItem;
  } catch (error) {
    console.error("Error fetching consumable item:", error);
    return null;
  }
}

// ─── Create a new consumable item ─────────────────────────────────────────────

export async function createConsumable(data: CreateConsumableInput): Promise<string> {
  try {
    const stockRef = collection(db, COLLECTIONS.INVENTORY);
    const now = new Date().toISOString();
    const qty = data.quantity ?? data.currentQuantity ?? 0;
    const min = data.minThreshold ?? 10;
    const status = computeStatus(qty, min);
    const loc = data.storageLocation ?? data.location ?? "Main Kitchen Pantry";

    const docRef = await addDoc(stockRef, {
      ...data,
      quantity: qty,
      currentQuantity: qty,
      storageLocation: loc,
      location: loc,
      status,
      createdAt: now,
      updatedAt: now,
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating consumable:", error);
    throw new Error("Failed to add consumable item.");
  }
}

// ─── Update consumable item ───────────────────────────────────────────────────

export async function updateConsumable(
  id: string,
  data: Partial<Omit<ConsumableItem, "id" | "createdAt">>
): Promise<void> {
  try {
    const itemRef = doc(db, COLLECTIONS.INVENTORY, id);
    const snap = await getDoc(itemRef);
    const current = snap.exists() ? snap.data() : {};
    const newQty = data.quantity !== undefined ? data.quantity : current.quantity || 0;
    const newThreshold = data.minThreshold !== undefined ? data.minThreshold : current.minThreshold || 0;
    const status = computeStatus(newQty, newThreshold);

    await updateDoc(itemRef, {
      ...data,
      status,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error updating consumable:", error);
    throw new Error("Failed to update consumable item.");
  }
}

// ─── Delete consumable item ───────────────────────────────────────────────────

export async function deleteConsumable(id: string): Promise<void> {
  try {
    const itemRef = doc(db, COLLECTIONS.INVENTORY, id);
    await deleteDoc(itemRef);
  } catch (error) {
    console.error("Error deleting consumable:", error);
    throw new Error("Failed to delete consumable item.");
  }
}

// ─── Record Stock In / Stock Out Transaction ──────────────────────────────────

export async function recordStockTransaction(
  transaction: Omit<StockTransaction, "id" | "date">
): Promise<string> {
  try {
    const txRef = collection(db, COLLECTIONS.INVENTORY_TRANSACTIONS);
    const now = new Date().toISOString();
    const cleanTransaction = Object.fromEntries(
      Object.entries(transaction).filter(([_, v]) => v !== undefined)
    );

    const docRef = await addDoc(txRef, {
      ...cleanTransaction,
      date: now,
    });

    // Update quantity on consumable item
    const itemRef = doc(db, COLLECTIONS.INVENTORY, transaction.itemId);
    const itemSnap = await getDoc(itemRef);

    if (itemSnap.exists()) {
      const itemData = itemSnap.data();
      let currentQty = Number(itemData.quantity || 0);
      const delta = Number(transaction.quantity || 0);

      if (transaction.type === "stock_in") {
        currentQty += delta;
      } else if (transaction.type === "stock_out") {
        currentQty = Math.max(0, currentQty - delta);
      } else if (transaction.type === "adjustment") {
        currentQty = delta;
      }

      const status = computeStatus(currentQty, Number(itemData.minThreshold || 0));
      await updateDoc(itemRef, {
        quantity: currentQty,
        status,
        lastRestockedDate: transaction.type === "stock_in" ? now : itemData.lastRestockedDate || now,
        updatedAt: now,
      });
    }

    return docRef.id;
  } catch (error) {
    console.error("Error recording stock transaction:", error);
    throw new Error("Failed to record stock transaction.");
  }
}

// ─── Get stock transactions history ───────────────────────────────────────────

export async function getStockTransactions(
  itemId?: string,
  limitCount = 100
): Promise<StockTransaction[]> {
  try {
    const txRef = collection(db, COLLECTIONS.INVENTORY_TRANSACTIONS);
    let q = query(txRef, orderBy("date", "desc"), limit(limitCount));

    if (itemId) {
      q = query(
        txRef,
        where("itemId", "==", itemId),
        orderBy("date", "desc"),
        limit(limitCount)
      );
    }

    const snap = await getDocs(q);
    return snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as StockTransaction[];
  } catch (error) {
    console.error("Error fetching stock transactions:", error);
    return [];
  }
}

// Aliases for convenience
export const getConsumableItems = getConsumables;
export const createConsumableItem = createConsumable;
export const deleteConsumableItem = deleteConsumable;
export const updateConsumableItem = updateConsumable;
