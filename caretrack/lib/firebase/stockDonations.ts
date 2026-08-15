import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  orderBy,
  where,
  increment,
} from "firebase/firestore";
import { db } from "./config";
import { COLLECTIONS } from "@/constants";
import {
  ConsumableItem,
  DonationPledge,
  DonationItemPledge,
  PantryRequisition,
  PledgeFulfillmentStatus,
} from "@/types";
import { logAction } from "@/lib/audit/logger";

/**
 * Automatically computes pantry shortages and matches them with active pledges.
 */
export function calculatePantryRequisitions(
  items: ConsumableItem[],
  pledges: DonationPledge[]
): PantryRequisition[] {
  // Only consider pledges that are active/pledged
  const activePledges = pledges.filter(
    (p) => p.status === "pledged" || p.status === "partially_received"
  );

  return items
    .map((item) => {
      const currentQty = item.quantity ?? (item as any).currentQuantity ?? 0;
      const minThresh = item.minThreshold ?? 10;
      const deficit = Math.max(0, minThresh * 2 - currentQty); // Target buffer = 2x min threshold

      // Sum all pledged quantities for this item
      const matchedPledgesTotal = activePledges.reduce((sum, p) => {
        const itemPledge = p.pledgedItems?.find(
          (pi) => pi.itemId === item.id || pi.itemName.toLowerCase() === item.name.toLowerCase()
        );
        return sum + (itemPledge ? itemPledge.pledgedQuantity : 0);
      }, 0);

      const remainingDeficit = Math.max(0, deficit - matchedPledgesTotal);

      let urgencyLevel: "critical" | "high" | "moderate" = "moderate";
      if (currentQty <= 0) {
        urgencyLevel = "critical";
      } else if (currentQty <= minThresh) {
        urgencyLevel = "high";
      }

      return {
        itemId: item.id,
        itemName: item.name,
        category: item.category,
        currentQuantity: currentQty,
        minThreshold: minThresh,
        unit: item.unit || "kg",
        deficitQuantity: deficit,
        urgencyLevel,
        matchedPledgesTotal,
        remainingDeficit,
      };
    })
    .filter((req) => req.deficitQuantity > 0 || req.currentQuantity <= req.minThreshold)
    .sort((a, b) => {
      const urgencyScore = { critical: 3, high: 2, moderate: 1 };
      return urgencyScore[b.urgencyLevel] - urgencyScore[a.urgencyLevel];
    });
}

/**
 * Fetch all donation pledges
 */
export async function getDonationPledges(): Promise<DonationPledge[]> {
  try {
    const ref = collection(db, COLLECTIONS.DONATION_PLEDGES);
    const q = query(ref, orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as DonationPledge[];
  } catch (err) {
    console.error("Failed to load donation pledges:", err);
    return [];
  }
}

/**
 * Create a new donation pledge
 */
export async function createDonationPledge(
  pledge: Omit<DonationPledge, "id" | "createdAt">
): Promise<string> {
  const now = new Date().toISOString();
  const ref = collection(db, COLLECTIONS.DONATION_PLEDGES);
  const docRef = await addDoc(ref, {
    ...pledge,
    createdAt: now,
  });

  return docRef.id;
}

/**
 * Fulfill a donation pledge: marks pledge fulfilled AND automatically replenishes inventory stock!
 */
export async function fulfillDonationPledge(
  pledge: DonationPledge,
  staffId: string,
  staffName: string
): Promise<void> {
  const now = new Date().toISOString();

  // 1. Update pledge record
  const pledgeRef = doc(db, COLLECTIONS.DONATION_PLEDGES, pledge.id);
  await updateDoc(pledgeRef, {
    status: "fulfilled",
    fulfilledDate: now,
    fulfilledByStaffId: staffId,
    fulfilledByStaffName: staffName,
    updatedAt: now,
  });

  // 2. Automatically replenish consumable stock for each pledged item
  const inventoryTransactionsRef = collection(db, COLLECTIONS.INVENTORY_TRANSACTIONS);

  for (const itemPledge of pledge.pledgedItems) {
    if (itemPledge.itemId && itemPledge.pledgedQuantity > 0) {
      try {
        const itemDocRef = doc(db, COLLECTIONS.INVENTORY, itemPledge.itemId);
        // Increment quantity in inventory item
        await updateDoc(itemDocRef, {
          quantity: increment(itemPledge.pledgedQuantity),
          currentQuantity: increment(itemPledge.pledgedQuantity),
          updatedAt: now,
        });

        // Record stock-in transaction
        await addDoc(inventoryTransactionsRef, {
          itemId: itemPledge.itemId,
          itemName: itemPledge.itemName,
          type: "in",
          quantity: itemPledge.pledgedQuantity,
          sourceDestination: `Donor Pledge: ${pledge.donorName}`,
          reason: `Fulfilled food donation from ${pledge.donorName}`,
          performedBy: staffId,
          performedByName: staffName,
          createdAt: now,
        });
      } catch (err) {
        console.warn(`Could not auto-increment stock for item ${itemPledge.itemId}:`, err);
      }
    }
  }

  // 3. Log audit event
  await logAction({
    action: "stock.transaction",
    actorId: staffId,
    actorName: staffName,
    actorRole: "staff",
    targetType: "stock",
    targetId: pledge.id,
    targetName: `Donation Pledge: ${pledge.donorName}`,
    description: `Fulfilled donation of ${pledge.pledgedItems.map((p) => `${p.pledgedQuantity} ${p.unit} ${p.itemName}`).join(", ")}`,
  });
}
