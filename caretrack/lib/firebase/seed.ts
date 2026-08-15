import {
  collection,
  doc,
  setDoc,
  addDoc,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { db } from "./config";
import { COLLECTIONS, SETTINGS_DOC_ID } from "@/constants";
import { DEFAULT_SIDEBAR_SETTINGS } from "@/lib/sidebarConfig";

export async function checkDatabaseEmpty(): Promise<boolean> {
  try {
    const childrenSnap = await getDocs(collection(db, COLLECTIONS.CHILDREN));
    return childrenSnap.empty;
  } catch {
    return true;
  }
}

/**
 * Wipes all demo records across all application collections,
 * leaving center settings intact for a clean production start.
 */
export async function wipeDemoDatabase(): Promise<{
  success: boolean;
  message: string;
  totalDeleted: number;
}> {
  try {
    const WIPE_COLLECTIONS = [
      COLLECTIONS.CHILDREN,
      COLLECTIONS.STAFF,
      COLLECTIONS.CARE_PLANS,
      COLLECTIONS.INVENTORY,
      COLLECTIONS.INVENTORY_TRANSACTIONS,
      COLLECTIONS.HEALTH_RECORDS,
      COLLECTIONS.HEALTH_PROFILES,
      COLLECTIONS.SOCIAL_VISITORS,
      COLLECTIONS.SOCIAL_AFFAIRS,
      COLLECTIONS.INFANT_DEVELOPMENT,
      COLLECTIONS.HOME_VISITS,
      COLLECTIONS.DONATION_PLEDGES,
      COLLECTIONS.REPORTS,
      COLLECTIONS.GENERATED_REPORTS,
      COLLECTIONS.AUDIT_LOGS,
      COLLECTIONS.NOTIFICATIONS,
    ];

    let totalDeleted = 0;

    for (const colName of WIPE_COLLECTIONS) {
      const snap = await getDocs(collection(db, colName));
      if (snap.empty) continue;

      // Firestore batch limit is 500
      const CHUNK = 400;
      for (let i = 0; i < snap.docs.length; i += CHUNK) {
        const batch = writeBatch(db);
        const chunk = snap.docs.slice(i, i + CHUNK);
        chunk.forEach((d) => batch.delete(doc(db, colName, d.id)));
        await batch.commit();
        totalDeleted += chunk.length;
      }
    }

    return {
      success: true,
      message: `System successfully reset to clean state — deleted ${totalDeleted} demo documents across all modules.`,
      totalDeleted,
    };
  } catch (error) {
    const err = error as Error;
    console.error("Failed to wipe demo database:", err);
    return {
      success: false,
      message: err.message || "Failed to wipe demo database.",
      totalDeleted: 0,
    };
  }
}

/**
 * Seeds a full-featured, realistic, presentation-ready demo dataset
 * matching Jerusalem Children's Home Foundation (Kigamboni Kibada, Dar es Salaam),
 * Founder Madam Upendo Nelson Ngoda, Managers Emmanuel, Julieth, Anitha,
 * Social Worker David Mwijay (mwijaydavie@gmail.com), house mothers, diverse children & babies.
 */
export async function seedInitialDatabase(
  userId: string = "system"
): Promise<{ success: boolean; message: string; countSummary?: Record<string, number> }> {
  try {
    const now = new Date().toISOString();

    // ── 1. Seed Verified Center Settings ──────────────────────────────────────
    const settingsRef = doc(db, COLLECTIONS.SETTINGS, SETTINGS_DOC_ID);
    await setDoc(
      settingsRef,
      {
        centerName: "Jerusalem Children's Home Foundation",
        centerAddress:
          "Plot no 232, Block 15, Kiziza Street, Kigamboni, Kibada, Dar es Salaam, Tanzania",
        centerPhone: "+255 754 711 218",
        centerEmail: "jjcjerusalem@gmail.com",
        website: "https://jerusalem.or.tz",
        founder: "Madam Upendo Nelson Ngoda",
        mission:
          "To offer a favourable living condition, together with accessibility of welfare services to children living at Jerusalem Children centre.",
        vision:
          "To be home where children living in difficult situations get a chance of starting the new life from early childhood.(new life ,new beggining)",
        tagline:
          "Bringing hope and new beginnings to every child in need. You're the hope of others.",
        services: [
          "Child Care",
          "Emotional Care",
          "Psychological Care",
          "Healthcare & Nutrition",
          "Education Support (Sunray School)",
          "Community Outreach & Reintegration",
        ],
        logoURL: "/logo1.png",
        logoStoragePath: "",
        dateFormat: "DD/MM/YYYY",
        sidebarSettings: DEFAULT_SIDEBAR_SETTINGS,
        updatedAt: now,
        updatedBy: userId,
      },
      { merge: true }
    );

    // ── 2. Seed Sample Children (Babies, Toddlers, Primary, Secondary) ───
    const childrenRef = collection(db, COLLECTIONS.CHILDREN);
    const sampleChildren = [
      {
        name: "Baby Zawadi Mussa",
        fullName: "Baby Zawadi Mussa",
        dob: "2026-01-10",
        dateOfBirth: "2026-01-10",
        gender: "female",
        admissionDate: "2026-03-05",
        educationLevel: "Nursery (Infant Crib)",
        photoURL:
          "https://images.unsplash.com/photo-1544126592-807ade215a0b?auto=format&fit=crop&w=400&q=80",
        healthNotes:
          "Infant in good health. Fully vaccinated (BCG, Polio, Pentavalent, Rotavirus). Weaning on formula and pureed fruits.",
        healthInfo:
          "Infant in good health. Fully vaccinated (BCG, Polio, Pentavalent, Rotavirus). Weaning on formula and pureed fruits.",
        birthPlace: "Kigamboni Health Centre, Dar es Salaam",
        familyBackground:
          "Found safely wrapped in a warm blanket near Kigamboni ferry. Social Welfare Unit facilitated placement at Jerusalem Children's Centre under statutory child protection. Maternal tracing is in progress.",
        lifeStory:
          "Baby Zawadi is a healthy, energetic, and cheerful 7-month-old infant under the round-the-clock motherly care of Mama Beatrice Mushi in Dormitory Block 15. She has started sitting upright unsupported and giggles when listening to soft lullabies.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Ethan Emmanuel",
        fullName: "Ethan Emmanuel",
        dob: "2024-06-15",
        dateOfBirth: "2024-06-15",
        gender: "male",
        admissionDate: "2024-11-20",
        educationLevel: "Daycare Playgroup",
        photoURL:
          "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=400&q=80",
        healthNotes:
          "Good general growth. Vaccinations up to date. Requires multivitamin syrup.",
        healthInfo:
          "Good general growth. Vaccinations up to date. Requires multivitamin syrup.",
        birthPlace: "Temeke Regional Referral Hospital, Dar es Salaam",
        familyBackground:
          "Referred by District Social Welfare Department following vulnerable home circumstances in Kibada outskirts. Caseworker David Mwijay is managing ongoing paternal tracing.",
        lifeStory:
          "Ethan is an inquisitive 2-year-old toddler who loves building block towers and kicking small footballs in the garden. He has a vocabulary of over 30 Swahili words and loves singing nursery rhymes with the house mothers.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Asha Said",
        fullName: "Asha Said",
        dob: "2021-03-04",
        dateOfBirth: "2021-03-04",
        gender: "female",
        admissionDate: "2024-02-10",
        educationLevel: "PP2 (Sunray Pre-Primary)",
        photoURL:
          "https://images.unsplash.com/photo-1595454223600-91fbdd7dd34d?auto=format&fit=crop&w=400&q=80",
        healthNotes:
          "Lactose sensitive; receives fortified soya milk. Otherwise healthy.",
        healthInfo:
          "Lactose sensitive; receives fortified soya milk. Otherwise healthy.",
        birthPlace: "Amana Regional Referral Hospital, Ilala",
        familyBackground:
          "Admitted under statutory protection from Chamazi outskirts. Maternal aunt in Kibada is in regular supervised contact and plans holiday visits.",
        lifeStory:
          "Asha is full of imagination and artistic talent. She loves drawing colorful trees and houses with crayons and reciting Swahili poems at Sunray School. She is preparing to join Grade 1 next January.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Baraka Juma",
        fullName: "Baraka Juma",
        dob: "2016-05-12",
        dateOfBirth: "2016-05-12",
        gender: "male",
        admissionDate: "2023-01-15",
        educationLevel: "Grade 3 (Sunray Primary)",
        photoURL:
          "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80",
        healthNotes:
          "No known allergies, fully vaccinated, excellent physical fitness.",
        healthInfo:
          "No known allergies, fully vaccinated, excellent physical fitness.",
        birthPlace: "Kigamboni Health Centre, Dar es Salaam",
        familyBackground:
          "Born into a vulnerable household. Following the loss of his biological parents in 2022, Baraka was cared for by his elderly grandmother Bibi Fatuma, who stays in close contact through monthly center visits.",
        lifeStory:
          "Baraka is the proud captain of the junior football team and a standout student in mathematics. He dreams of becoming an aeronautical engineer. Caseworker David Mwijay describes him as an inspiring young peer leader.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Neema Ally",
        fullName: "Neema Ally",
        dob: "2015-11-20",
        dateOfBirth: "2015-11-20",
        gender: "female",
        admissionDate: "2022-09-01",
        educationLevel: "Grade 5 (Sunray Primary)",
        photoURL:
          "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
        healthNotes:
          "Mild asthma, carries salbutamol inhaler, requires warm attire in rainy and cold mornings.",
        healthInfo:
          "Mild asthma, carries salbutamol inhaler, requires warm attire in rainy and cold mornings.",
        birthPlace: "Mwananyamala Hospital, Kinondoni, Dar es Salaam",
        familyBackground:
          "Family displaced due to economic hardship in coastal outskirts. Aunt Amina Mwajuma provides family support and visits regularly.",
        lifeStory:
          "Neema leads the center children's choir and has a profound empathy for younger children. She enjoys reading science storybooks and aspires to become a pediatric nurse to care for newborn babies.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Kelvin Joseph",
        fullName: "Kelvin Joseph",
        dob: "2017-08-19",
        dateOfBirth: "2017-08-19",
        gender: "male",
        admissionDate: "2023-06-18",
        educationLevel: "Grade 4 (Sunray Primary)",
        photoURL:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
        healthNotes:
          "Good general health. Regular dental checkup completed with clean results.",
        healthInfo:
          "Good general health. Regular dental checkup completed with clean results.",
        birthPlace: "Morogoro Regional Referral Hospital, Morogoro",
        familyBackground:
          "Originally from Kilosa. Relocated to Jerusalem Children's Home to secure quality schooling and developmental support.",
        lifeStory:
          "Kelvin has a remarkable affinity for computers, robotics toys, and science experiments. He consistently ranks in the top 3 of his class in Science & Technology at Sunray School.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Gloria Mushi",
        fullName: "Gloria Mushi",
        dob: "2018-04-22",
        dateOfBirth: "2018-04-22",
        gender: "female",
        admissionDate: "2024-05-10",
        educationLevel: "Grade 2 (Sunray Primary)",
        photoURL:
          "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80",
        healthNotes: "Normal health parameters. Vision screening clear.",
        healthInfo: "Normal health parameters. Vision screening clear.",
        birthPlace: "Mawenzi Regional Hospital, Moshi",
        familyBackground:
          "Admitted to the center following an extended social welfare assessment. Loving maternal grandmother visits during festive periods.",
        lifeStory:
          "Gloria is a gifted young storyteller who loves reading Swahili storybooks and participating in traditional ngoma dance performances. She dreams of becoming a primary school teacher.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Dennis Kimaro",
        fullName: "Dennis Kimaro",
        dob: "2014-02-14",
        dateOfBirth: "2014-02-14",
        gender: "male",
        admissionDate: "2022-01-10",
        educationLevel: "Grade 6 (Sunray Primary)",
        photoURL:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
        healthNotes: "Excellent general health, athletic build.",
        healthInfo: "Excellent general health, athletic build.",
        birthPlace: "Bombo Regional Referral Hospital, Tanga",
        familyBackground:
          "Enrolled through statutory referral to ensure comprehensive primary and secondary school transition.",
        lifeStory:
          "Dennis heads the center vegetable garden project and participated in the Jerusalem Marathon Season 5. He plays central midfield for the senior center football club.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Joyce Mgaya",
        fullName: "Joyce Mgaya",
        dob: "2011-09-08",
        dateOfBirth: "2011-09-08",
        gender: "female",
        admissionDate: "2021-04-12",
        educationLevel: "Form 2 (Kigamboni Secondary)",
        photoURL:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
        healthNotes: "Regular adolescent health checkups. Blood group A+.",
        healthInfo: "Regular adolescent health checkups. Blood group A+.",
        birthPlace: "Iringa Regional Referral Hospital, Iringa",
        familyBackground:
          "Long-term resident supported by education sponsorship. Regularly mentors younger children in Dormitory Block 15.",
        lifeStory:
          "Joyce is a diligent Form 2 student excelling in History, Civics, and English. She serves as head prefect for girl residents and aspires to study law to defend vulnerable children's rights.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Tumaini Bakari",
        fullName: "Tumaini Bakari",
        dob: "2010-07-03",
        dateOfBirth: "2010-07-03",
        gender: "male",
        admissionDate: "2020-08-01",
        educationLevel: "Vocational Electrical Level 1",
        photoURL:
          "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
        healthNotes: "Fit for technical workshop activities.",
        healthInfo: "Fit for technical workshop activities.",
        birthPlace: "Dodoma Regional Referral Hospital, Dodoma",
        familyBackground:
          "Transitioning toward independent youth living and vocational self-reliance under social work guidance.",
        lifeStory:
          "Tumaini is enrolled in a certified technical apprenticeship program specializing in residential solar power installation and appliance repair. He aims to establish a technical workshop in Kigamboni.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
    ];

    const childIds: string[] = [];
    for (const child of sampleChildren) {
      const ref = await addDoc(childrenRef, child);
      childIds.push(ref.id);
    }

    // ── 3. Seed Verified Staff (Founder Upendo Ngoda, Managers, Social Worker David Mwijay) ───
    const staffRef = collection(db, COLLECTIONS.STAFF);
    const sampleStaff = [
      {
        name: "Madam Upendo Nelson Ngoda",
        fullName: "Madam Upendo Nelson Ngoda",
        email: "jjcjerusalem@gmail.com",
        position: "Founder & Executive Director",
        role: "manager",
        phone: "+255 754 711 218",
        photoURL:
          "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
        staffType: "permanent",
        contractId: "JCH-FND-001",
        dutyStation: "Founder & Executive Office - Kigamboni Kibada",
        stationId: "STN-EXEC-01",
        contractStartDate: "2015-01-01",
        contractEndDate: "2030-12-31",
        department: "Leadership & Strategic Governance",
        supervisor: "Board of Trustees",
        isActive: true,
        notes:
          "Founded Jerusalem Children's Centre 10 years ago to provide a safe home, education, and holistic welfare to orphans and vulnerable children in Dar es Salaam.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Emmanuel",
        fullName: "Emmanuel (Center Manager)",
        email: "emmanuel@jerusalem.or.tz",
        position: "Operations & Center Manager",
        role: "manager",
        phone: "+255 754 711 219",
        photoURL:
          "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80",
        staffType: "permanent",
        contractId: "JCH-MGR-001",
        dutyStation: "Main Administration - Block 15, Kibada",
        stationId: "STN-OPS-01",
        contractStartDate: "2020-01-01",
        contractEndDate: "2028-12-31",
        department: "Operations & Center Administration",
        supervisor: "Madam Upendo Nelson Ngoda",
        isActive: true,
        notes:
          "Directs daily center operations, campus logistics, maintenance, and community event coordination (Jerusalem Marathon).",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Julieth",
        fullName: "Julieth (Programs Manager)",
        email: "julieth@jerusalem.or.tz",
        position: "Programs & Child Welfare Manager",
        role: "manager",
        phone: "+255 754 711 220",
        photoURL:
          "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80",
        staffType: "permanent",
        contractId: "JCH-MGR-002",
        dutyStation: "Programs Desk - Kibada",
        stationId: "STN-PROG-01",
        contractStartDate: "2021-01-01",
        contractEndDate: "2028-12-31",
        department: "Child Welfare & Educational Programs",
        supervisor: "Madam Upendo Nelson Ngoda",
        isActive: true,
        notes:
          "Leads child psychosocial development, Sunray School academic integration, and volunteer coordination.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Anitha",
        fullName: "Anitha (Finance Manager)",
        email: "anitha@jerusalem.or.tz",
        position: "Finance & Administration Manager",
        role: "manager",
        phone: "+255 754 711 221",
        photoURL:
          "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80",
        staffType: "permanent",
        contractId: "JCH-MGR-003",
        dutyStation: "Finance & Audit Desk - Kibada",
        stationId: "STN-FIN-01",
        contractStartDate: "2021-06-01",
        contractEndDate: "2028-12-31",
        department: "Finance & Donor Accountability",
        supervisor: "Madam Upendo Nelson Ngoda",
        isActive: true,
        notes:
          "Oversees financial budgeting, donor grant compliance, pantry requisitions, and statutory accounting audits.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "David Mwijay",
        fullName: "David Mwijay",
        email: "mwijaydavie@gmail.com",
        position: "Senior Social Worker & Child Protection Officer",
        role: "social_worker",
        phone: "+255 754 890 123",
        photoURL:
          "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80",
        staffType: "permanent",
        contractId: "JCH-SW-2024-001",
        dutyStation: "Main Center - Social Welfare Desk, Kibada",
        stationId: "STN-HQ-01",
        contractStartDate: "2024-01-01",
        contractEndDate: "2027-12-31",
        department: "Social Welfare & Child Protection",
        supervisor: "Madam Upendo Nelson Ngoda",
        isActive: true,
        notes:
          "Lead case manager overseeing child welfare, statutory court documentation, family tracing, and community integration across Kigamboni, Temeke, and Ilala.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Mama Beatrice Mushi",
        fullName: "Mama Beatrice Mushi",
        email: "beatrice.mushi@jerusalem.or.tz",
        position: "Senior House Mother & Infant Care Matron",
        role: "assistant",
        phone: "+255 784 112 334",
        photoURL:
          "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
        staffType: "permanent",
        contractId: "JCH-MOM-2023-004",
        dutyStation: "Infants & Toddlers Dormitory Block 15",
        stationId: "STN-DORM-01",
        contractStartDate: "2023-01-01",
        contractEndDate: "2026-12-31",
        department: "Residential Care & Infant Nutrition",
        supervisor: "David Mwijay",
        isActive: true,
        notes:
          "Veteran house mother dedicated to caring for resident babies and toddlers. Specializes in early childhood developmental stimulation, weaning nutrition, and bedtime care.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Mama Hadija Omari",
        fullName: "Mama Hadija Omari",
        email: "hadija.omari@jerusalem.or.tz",
        position: "Foster House Mother & Head Nutrition Matron",
        role: "assistant",
        phone: "+255 655 889 900",
        photoURL:
          "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80",
        staffType: "permanent",
        contractId: "JCH-MOM-2023-005",
        dutyStation: "Girls Dormitory & Main Kitchen",
        stationId: "STN-DORM-02",
        contractStartDate: "2023-03-01",
        contractEndDate: "2026-12-31",
        department: "Residential Care & Nutrition",
        supervisor: "David Mwijay",
        isActive: true,
        notes:
          "House mother managing girls dormitory guidance, life skills coaching, and wholesome meal planning for resident children.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Dr. Grace Mrema, MD",
        fullName: "Dr. Grace Mrema",
        email: "dr.grace@jerusalem.or.tz",
        position: "Chief Medical Officer & Pediatric Consultant",
        role: "manager",
        phone: "+255 712 998 877",
        photoURL:
          "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80",
        staffType: "contract",
        contractId: "JCH-MED-2025-008",
        dutyStation: "Health Clinic & Pediatric Ward - Kibada",
        stationId: "STN-CLINIC-01",
        contractStartDate: "2025-01-01",
        contractEndDate: "2027-01-01",
        department: "Healthcare & Medical Services",
        supervisor: "Madam Upendo Nelson Ngoda",
        isActive: true,
        notes:
          "Pediatrician overseeing preventative immunization programs, chronic condition management (asthma, sickle cell), and emergency clinical triage.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Zawadi Bakari",
        fullName: "Zawadi Bakari",
        email: "zawadi.bakari@jerusalem.or.tz",
        position: "Volunteer Education & Sunray School Tutor",
        role: "assistant",
        phone: "+255 744 112 233",
        photoURL:
          "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80",
        staffType: "volunteer",
        contractId: "JCH-VOL-2026-003",
        dutyStation: "Learning Center & Sunray School",
        stationId: "STN-EDU-02",
        contractStartDate: "2026-01-10",
        contractEndDate: "2026-12-31",
        department: "Education & Sunray Tutoring",
        supervisor: "David Mwijay",
        termsOrAllowance: "Transport & lunch stipend",
        isActive: true,
        notes:
          "Volunteer teaching mathematics, coding basics, and science experiments to primary and junior secondary students.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Rashid Ally",
        fullName: "Rashid Ally",
        email: "rashid.ally@jerusalem.or.tz",
        position: "Consumables Storekeeper & Inventory Controller",
        role: "assistant",
        phone: "+255 655 345 678",
        photoURL:
          "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80",
        staffType: "permanent",
        contractId: "JCH-STK-2024-002",
        dutyStation: "Central Supplies Depot & Kitchen Pantry",
        stationId: "STN-DEPOT-01",
        contractStartDate: "2024-01-01",
        contractEndDate: "2027-12-31",
        department: "Logistics & Operations",
        supervisor: "Emmanuel (Center Manager)",
        isActive: true,
        notes:
          "Maintains pantry consumables (Mchele, Unga, Mafuta, Chumvi), infant supplies, and coordinates matching donor donation pledges with center deficits.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
    ];

    for (const staffMember of sampleStaff) {
      await addDoc(staffRef, staffMember);
    }

    // ── 4. Seed Consumables Stock & Transactions ──────────────────────────────
    const inventoryRef = collection(db, COLLECTIONS.INVENTORY);
    const sampleInventory = [
      {
        name: "Rice (Mchele Safi wa Mbeya - Grade 1)",
        swahiliName: "Mchele wa Mbeya",
        category: "food_kitchen",
        quantity: 180,
        unit: "kg",
        minThreshold: 50,
        location: "Main Kitchen Pantry - Bin A",
        lastRestockedDate: "2026-08-01",
        unitPrice: 2800,
        status: "in_stock",
        notes: "High quality aromatic rice for children's lunch and dinner.",
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Table Salt (Chumvi ya Mawe na Meza)",
        swahiliName: "Chumvi Safi ya Meza",
        category: "food_kitchen",
        quantity: 8,
        unit: "kg",
        minThreshold: 15,
        location: "Kitchen Spice Shelf 1",
        lastRestockedDate: "2026-07-20",
        unitPrice: 1000,
        status: "low_stock", // LOW STOCK ALERT DEMO!
        notes: "Iodized salt for daily meal preparation. Urgent restock needed.",
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Cooking Oil (Mafuta ya Kupikia ya Alizeti)",
        swahiliName: "Mafuta ya Alizeti",
        category: "food_kitchen",
        quantity: 60,
        unit: "litres",
        minThreshold: 20,
        location: "Kitchen Store Room 2",
        lastRestockedDate: "2026-08-05",
        unitPrice: 6500,
        status: "in_stock",
        notes: "Pure sunflower cooking oil.",
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Maize Flour (Unga wa Sembe Safi)",
        swahiliName: "Unga wa Sembe",
        category: "food_kitchen",
        quantity: 220,
        unit: "kg",
        minThreshold: 60,
        location: "Main Kitchen Pantry - Bin B",
        lastRestockedDate: "2026-08-02",
        unitPrice: 2000,
        status: "in_stock",
        notes: "Staple maize flour for ugali and breakfast porridge.",
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Dry Yellow Beans (Maharage ya Njano)",
        swahiliName: "Maharage ya Njano",
        category: "food_kitchen",
        quantity: 95,
        unit: "kg",
        minThreshold: 30,
        location: "Main Kitchen Pantry - Bin C",
        lastRestockedDate: "2026-08-04",
        unitPrice: 3200,
        status: "in_stock",
        notes: "Nutritious protein staple for daily meals.",
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Infant Formula Milk (Maziwa ya Watoto Wachanga)",
        swahiliName: "Maziwa ya Kopo (Stage 1 & 2)",
        category: "food_kitchen",
        quantity: 18,
        unit: "tins",
        minThreshold: 8,
        location: "Nursery Dispensary Cabinet",
        lastRestockedDate: "2026-08-06",
        unitPrice: 28000,
        status: "in_stock",
        notes: "Nutritional formula for Baby Zawadi and toddler weaning.",
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Baby Diapers (Nepesi za Watoto - Size 2 & 3)",
        swahiliName: "Nepesi za Watoto",
        category: "hygiene_cleaning",
        quantity: 140,
        unit: "pieces",
        minThreshold: 40,
        location: "Nursery Storage Shelf",
        lastRestockedDate: "2026-08-05",
        unitPrice: 800,
        status: "in_stock",
        notes: "Ultra-absorbent diapers for nursery cribs.",
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Bar Soap & Laundry Detergents (Sabuni ya Mche & Unga)",
        swahiliName: "Sabuni ya Kufulia na Kuogea",
        category: "hygiene_cleaning",
        quantity: 65,
        unit: "pieces",
        minThreshold: 25,
        location: "Hygiene & Laundry Depot",
        lastRestockedDate: "2026-08-08",
        unitPrice: 1500,
        status: "in_stock",
        notes: "Antiseptic bathing soap and laundry bars for resident dormitories.",
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Toothpaste & Dental Kits (Dawa ya Meno & Mswaki)",
        swahiliName: "Dawa ya Meno & Miswaki",
        category: "hygiene_cleaning",
        quantity: 42,
        unit: "sets",
        minThreshold: 20,
        location: "Hygiene & Laundry Depot",
        lastRestockedDate: "2026-08-03",
        unitPrice: 3500,
        status: "in_stock",
        notes: "Children fluoride toothpaste and soft bristles.",
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Sunray School Exercise Books (Daftari za Mistari & Hesabu)",
        swahiliName: "Daftari za Shule",
        category: "school_stationery",
        quantity: 160,
        unit: "pieces",
        minThreshold: 40,
        location: "Educational Supplies Store",
        lastRestockedDate: "2026-07-28",
        unitPrice: 1200,
        status: "in_stock",
        notes: "200-page lined exercise books for primary school students.",
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Paracetamol & Multivitamin Syrups (Dawa za Watoto)",
        swahiliName: "Dawa ya Kushusha Homa na Vitamini",
        category: "medical_supplies",
        quantity: 28,
        unit: "bottles",
        minThreshold: 10,
        location: "Resident Health Clinic - Shelf 1",
        lastRestockedDate: "2026-08-07",
        unitPrice: 4500,
        status: "in_stock",
        notes: "Essential pediatric syrups for first aid and wellness.",
        createdAt: now,
        updatedAt: now,
      },
    ];

    const inventoryIds: string[] = [];
    for (const item of sampleInventory) {
      const ref = await addDoc(inventoryRef, item);
      inventoryIds.push(ref.id);
    }

    // Seed Stock Transactions
    const stockTransactionsRef = collection(
      db,
      COLLECTIONS.INVENTORY_TRANSACTIONS
    );
    const sampleTransactions = [
      {
        itemId: inventoryIds[0],
        itemName: "Rice (Mchele Safi wa Mbeya - Grade 1)",
        type: "stock_out",
        quantity: 15,
        unit: "kg",
        reason: "Daily Lunch & Dinner Meal Preparation",
        purpose: "Kitchen Daily Distribution",
        recipientOrSource: "Main Kitchen Matron (Mama Hadija)",
        performedBy: userId,
        performedByName: "Rashid Ally (Storekeeper)",
        date: now,
      },
      {
        itemId: inventoryIds[5],
        itemName: "Infant Formula Milk (Maziwa ya Watoto Wachanga)",
        type: "stock_out",
        quantity: 2,
        unit: "tins",
        reason: "Weekly Nursery Crib Allotment",
        purpose: "Infant Feeding Nursery",
        recipientOrSource: "Mama Beatrice Mushi",
        performedBy: userId,
        performedByName: "Rashid Ally (Storekeeper)",
        date: now,
      },
      {
        itemId: inventoryIds[7],
        itemName: "Bar Soap & Laundry Detergents (Sabuni ya Mche & Unga)",
        type: "stock_out",
        quantity: 10,
        unit: "pieces",
        reason: "Weekly Dormitory Hygiene & Laundry Distribution",
        purpose: "Dormitory Block 15",
        recipientOrSource: "Dormitory Supervisors",
        performedBy: userId,
        performedByName: "Rashid Ally (Storekeeper)",
        date: now,
      },
    ];

    for (const tx of sampleTransactions) {
      await addDoc(stockTransactionsRef, tx);
    }

    // ── 5. Seed Care Plans, Health Records, Timeline & Education for Children ──
    if (childIds.length > 0) {
      // ── Care Plans ──
      const carePlansRef = collection(db, COLLECTIONS.CARE_PLANS);
      const sampleCarePlans = [
        {
          childId: childIds[3], // Baraka Juma
          childName: "Baraka Juma",
          title: "Comprehensive Grade 3 Academic & Football Growth Plan",
          status: "active",
          startDate: "2026-01-15",
          targetDate: "2026-12-15",
          reviewDate: "2026-09-30",
          socialWorkerId: "sw-01",
          socialWorkerName: "David Mwijay",
          educationLevel: "Grade 3 (Sunray Primary)",
          educationGoals:
            "Improve English reading fluency and maintain top scores in Mathematics term examinations.",
          healthGoals:
            "Maintain balanced nutrition, dental hygiene checkups, and sports conditioning.",
          emotionalGoals:
            "Continue building peer leadership through the center sports mentorship circle.",
          lifeSkillsGoals:
            "Master daily personal laundry and bedroom tidying routines.",
          interventions: [
            {
              id: "int-1",
              title: "Weekend English reading club with volunteer tutor",
              targetDate: "2026-03-01",
              status: "completed",
              assignedTo: "Zawadi Bakari",
              notes: "Attending 2 hours every Saturday morning.",
            },
            {
              id: "int-2",
              title: "Term 2 academic review and teacher consultation meeting at Sunray School",
              targetDate: "2026-09-15",
              status: "in_progress",
              assignedTo: "David Mwijay",
            },
          ],
          progressNotes:
            "Baraka is thriving academically and demonstrating outstanding sportsmanship on the pitch.",
          createdAt: now,
          updatedAt: now,
          createdBy: userId,
        },
        {
          childId: childIds[4], // Neema Ally
          childName: "Neema Ally",
          title: "Grade 5 STEM, Choir Arts & Asthma Management Plan",
          status: "active",
          startDate: "2026-01-10",
          targetDate: "2026-11-30",
          reviewDate: "2026-08-30",
          socialWorkerId: "sw-01",
          socialWorkerName: "David Mwijay",
          educationLevel: "Grade 5 (Sunray Primary)",
          educationGoals:
            "Prepare for Grade 6 entrance exams with focus on Science and Social Studies.",
          healthGoals:
            "Asthma monitoring: Ensure warm night clothing and prompt inhaler availability during cold mornings.",
          emotionalGoals:
            "Encourage public speaking confidence during community morning assemblies.",
          lifeSkillsGoals:
            "Learn basic baking and nutritious meal preparation in the center kitchen club.",
          interventions: [
            {
              id: "int-1",
              title: "Bi-monthly asthma respiratory review with visiting clinician",
              targetDate: "2026-04-15",
              status: "completed",
              assignedTo: "Dr. Grace Mrema",
            },
            {
              id: "int-2",
              title: "Lead junior girls choir rehearsal for annual center festival",
              targetDate: "2026-09-01",
              status: "in_progress",
              assignedTo: "Mama Hadija Omari",
            },
          ],
          progressNotes:
            "Neema continues to excel in arts and science subjects with stable respiratory health.",
          createdAt: now,
          updatedAt: now,
          createdBy: userId,
        },
      ];

      for (const plan of sampleCarePlans) {
        await addDoc(carePlansRef, plan);
      }

      // ── Health Records & Profiles ──
      const healthRecordsRef = collection(db, COLLECTIONS.HEALTH_RECORDS);
      const sampleHealthRecords = [
        {
          childId: childIds[0], // Baby Zawadi
          childName: "Baby Zawadi Mussa",
          visitDate: "2026-07-20",
          facilityName: "CareTrack Resident Pediatric Clinic - Kibada",
          attendingDoctor: "Dr. Grace Mrema",
          reason: "6-Month Infant Well-Child Checkup & 3rd Pentavalent Booster",
          diagnosis: "Thriving infant, excellent motor muscle tone, normal weight gain",
          temperature: 36.8,
          weight: 7.8,
          height: 67,
          bloodPressure: "Normal infant",
          prescriptions: [
            {
              medication: "Vitamin A Drops & Zinc",
              dosage: "Standard pediatric dose",
              duration: "Single administration",
              instructions: "Administered in clinic",
            },
          ],
          followUpDate: "2026-10-20",
          status: "recovered",
          notes: "Child is meeting all early physical milestones gracefully.",
          createdAt: now,
          createdBy: userId,
        },
        {
          childId: childIds[3], // Baraka Juma
          childName: "Baraka Juma",
          visitDate: "2026-07-15",
          facilityName: "Kigamboni Health Centre & Hospital",
          attendingDoctor: "Dr. Grace Mrema",
          reason: "Routine bi-annual physical examination and eye checkup",
          diagnosis: "Good general physical health, clear vision 20/20",
          temperature: 36.6,
          weight: 29.5,
          height: 132,
          bloodPressure: "105/70",
          prescriptions: [
            {
              medication: "Multivitamin Syrup (Zinc + Vit C)",
              dosage: "5ml once daily",
              duration: "30 days",
              instructions: "Take after breakfast",
            },
          ],
          followUpDate: "2026-12-15",
          status: "recovered",
          notes: "Child is developing well within normal percentiles.",
          createdAt: now,
          createdBy: userId,
        },
        {
          childId: childIds[4], // Neema Ally
          childName: "Neema Ally",
          visitDate: "2026-08-02",
          facilityName: "CareTrack Resident Clinic & Mwananyamala Hospital",
          attendingDoctor: "Dr. Grace Mrema",
          reason: "Mild asthma wheezing after cold morning run",
          diagnosis: "Mild bronchial spasm precipitated by cold weather",
          temperature: 37.1,
          weight: 34.0,
          height: 140,
          bloodPressure: "110/72",
          prescriptions: [
            {
              medication: "Salbutamol Inhaler (100mcg)",
              dosage: "2 puffs as needed",
              duration: "Ongoing",
              instructions: "Inhale via spacer before physical activities",
            },
          ],
          followUpDate: "2026-09-02",
          status: "scheduled_followup",
          notes: "Inhaler renewed. Advised warm morning jacket.",
          createdAt: now,
          createdBy: userId,
        },
      ];

      for (const record of sampleHealthRecords) {
        await addDoc(healthRecordsRef, record);
      }

      // Health Profiles
      await setDoc(doc(db, COLLECTIONS.HEALTH_PROFILES, childIds[0]), {
        bloodGroup: "O+",
        allergies: ["None reported"],
        chronicConditions: ["None"],
        insuranceNumber: "NHIF-TZ-9928101",
        primaryFacility: "Kigamboni Health Centre",
        specialDiet: "Infant formula & pureed fruits",
        updatedAt: now,
      });

      await setDoc(doc(db, COLLECTIONS.HEALTH_PROFILES, childIds[3]), {
        bloodGroup: "O+",
        allergies: ["None reported"],
        chronicConditions: ["None"],
        insuranceNumber: "NHIF-TZ-8849201",
        primaryFacility: "Kigamboni Health Centre",
        specialDiet: "Standard balanced diet",
        updatedAt: now,
      });

      await setDoc(doc(db, COLLECTIONS.HEALTH_PROFILES, childIds[4]), {
        bloodGroup: "B+",
        allergies: ["Dust", "Cold air triggers"],
        chronicConditions: ["Mild Asthma"],
        insuranceNumber: "NHIF-TZ-7729104",
        primaryFacility: "Kigamboni Health Centre",
        specialDiet: "Avoid chilled iced drinks",
        updatedAt: now,
      });

      // ── Social Work Visitors & Safeguarding ──
      const visitorsRef = collection(db, COLLECTIONS.SOCIAL_VISITORS);
      const sampleVisitors = [
        {
          childId: childIds[3],
          childName: "Baraka Juma",
          visitorName: "Bibi Fatuma Juma",
          relationship: "Grandparent / Bibi",
          visitorPhone: "+255 712 345 678",
          visitorNationalId: "19540812-11105-00001-20",
          visitDate: "2026-08-10T14:30:00.000Z",
          durationMinutes: 60,
          isSupervised: true,
          supervisedByStaffName: "David Mwijay (Senior Social Worker)",
          purpose: "Monthly family contact and grandmother bonding",
          itemsBrought: "Fried cassava chips (mihogo) and seasonal oranges",
          socialWorkerObservations:
            "Warm and encouraging visit. Baraka proudly showed his grandmother his Grade 3 Sunray math test results. Grandmother expressed deep gratitude for his care.",
          loggedBy: userId,
          loggedByName: "David Mwijay",
          createdAt: now,
        },
        {
          childId: childIds[4],
          childName: "Neema Ally",
          visitorName: "Amina Mwajuma",
          relationship: "Aunt / Shangazi",
          visitorPhone: "+255 784 987 654",
          visitDate: "2026-08-05T11:00:00.000Z",
          durationMinutes: 45,
          isSupervised: true,
          supervisedByStaffName: "David Mwijay",
          purpose: "Welfare check and delivering new school shoes",
          itemsBrought: "1 pair of black leather school shoes and hair ribbons",
          socialWorkerObservations:
            "Positive engagement. Discussed upcoming holiday visit schedule with caseworker.",
          loggedBy: userId,
          loggedByName: "David Mwijay",
          createdAt: now,
        },
        {
          childId: childIds[2],
          childName: "Asha Said",
          visitorName: "Afisa Ustawi wa Jamii Kigamboni",
          relationship: "Social Welfare Officer",
          visitorPhone: "+255 754 001 122",
          visitDate: "2026-08-12T09:30:00.000Z",
          durationMinutes: 40,
          isSupervised: true,
          supervisedByStaffName: "David Mwijay",
          purpose: "Quarterly statutory child welfare inspection and family tracing review",
          socialWorkerObservations:
            "Verified child's Sunray preschool enrollment and nutritional health. Family tracing remains active.",
          loggedBy: userId,
          loggedByName: "David Mwijay",
          createdAt: now,
        },
      ];

      for (const v of sampleVisitors) {
        await addDoc(visitorsRef, v);
      }

      // Social Safeguarding Profile
      await setDoc(doc(db, COLLECTIONS.SOCIAL_AFFAIRS, childIds[3]), {
        childId: childIds[3],
        assignedSocialWorkerName: "David Mwijay (Senior Caseworker)",
        mediaConsentLevel: "donor_reports_only",
        mediaConsentNotes:
          "Grandmother consented to progress updates in private donor newsletter.",
        consentSignedBy: "Bibi Fatuma Juma (Grandmother)",
        familyTracingStatus: "reintegration_planned",
        nextHomeVisitDate: "2026-09-15",
        psychosocialNotes:
          "Well adjusted, emotionally stable, excellent peer interactions.",
        communityReintegrationPlan:
          "Gradual weekend home stays planned once housing renovations complete.",
        updatedAt: now,
      });

      // ── Infant & Toddler Development Tracker Profiles ──
      // Baby Zawadi
      await setDoc(doc(db, COLLECTIONS.INFANT_DEVELOPMENT, childIds[0]), {
        childId: childIds[0],
        ageGroup: "infant_0_12m",
        weaningStatus: "Transitioning smoothly to pureed fruits and baby formula",
        sleepRoutine: "2 morning/afternoon naps, sleeps 11 hours overnight",
        pottyTrainingStatus: "not_started",
        sensoryPlayActivities: [
          "Soft musical toys",
          "Tummy time on padded mat",
          "Mirror play",
        ],
        favoriteToysOrActivities: "Bright colored rattle and soft lullabies",
        caregiverNotes:
          "Mama Beatrice reports baby is sitting upright without support, responds happily to her name, and has active feeding appetite.",
        milestones: [
          {
            id: "m_1",
            category: "motor_physical",
            title: "Holds head steady and sits upright without support",
            swahiliTitle: "Anashikilia kichwa imara na kukaa mwenyewe",
            expectedAgeMonths: 6,
            status: "achieved",
            observedDate: "2026-07-10",
          },
          {
            id: "m_2",
            category: "speech_communication",
            title: "Babbles consonant sounds ('ba-ba', 'ma-ma', 'da-da')",
            swahiliTitle: "Anatoa sauti za herufi na kubwabwaja",
            expectedAgeMonths: 7,
            status: "achieved",
            observedDate: "2026-07-28",
          },
          {
            id: "m_3",
            category: "feeding_hygiene",
            title: "Accepts spoon feeding of pureed fruits & vegetables",
            swahiliTitle: "Anakula chakula laini kwa kijiko vizuri",
            expectedAgeMonths: 6,
            status: "achieved",
            observedDate: "2026-07-15",
          },
          {
            id: "m_4",
            category: "motor_physical",
            title: "Crawls forward on hands and knees",
            swahiliTitle: "Kutambaa kwa mikono na magoti",
            expectedAgeMonths: 9,
            status: "in_progress",
            notes: "Practicing during daily supervised tummy time sessions.",
          },
        ],
        updatedAt: now,
      });

      // Ethan Emmanuel (Toddler)
      await setDoc(doc(db, COLLECTIONS.INFANT_DEVELOPMENT, childIds[1]), {
        childId: childIds[1],
        ageGroup: "toddler_1_3y",
        weaningStatus: "Fully transitioned to solid healthy family meals",
        sleepRoutine: "1 afternoon nap (1:00 PM - 3:00 PM), sleeps 10 hours overnight",
        pottyTrainingStatus: "in_progress",
        sensoryPlayActivities: [
          "Building blocks",
          "Kicking soft balls",
          "Play dough & crayons",
        ],
        favoriteToysOrActivities: "Toy cars and building tall block towers",
        caregiverNotes: "Very energetic and communicative. Speaks 30+ Swahili words.",
        milestones: [
          {
            id: "m_t1",
            category: "motor_physical",
            title: "Walks independently and kicks small ball forward",
            swahiliTitle: "Anatembea vizuri na kupiga mpira",
            expectedAgeMonths: 24,
            status: "achieved",
            observedDate: "2026-06-12",
          },
          {
            id: "m_t2",
            category: "speech_communication",
            title: "Uses 2-word phrases ('Mama njoo', 'Maji tafadhali')",
            swahiliTitle: "Anatumia maneno mawili pamoja",
            expectedAgeMonths: 24,
            status: "achieved",
            observedDate: "2026-07-05",
          },
          {
            id: "m_t3",
            category: "feeding_hygiene",
            title: "Drinks from an open cup without major spills",
            swahiliTitle: "Kunywa kwenye kikombe bila kumwaga",
            expectedAgeMonths: 24,
            status: "achieved",
            observedDate: "2026-05-20",
          },
        ],
        updatedAt: now,
      });

      // ── Child Timeline Events ──
      for (let i = 0; i < childIds.length; i++) {
        const cId = childIds[i];
        const childData = sampleChildren[i];
        const timelineCollectionRef = collection(
          db,
          COLLECTIONS.CHILDREN,
          cId,
          COLLECTIONS.CHILD_TIMELINE
        );

        // Admission event
        await addDoc(timelineCollectionRef, {
          type: "admission",
          title: `Admission to Jerusalem Children's Home Foundation`,
          description: `${childData.name} was admitted under center care from ${childData.birthPlace}. Initial baseline assessments completed.`,
          eventDate: childData.admissionDate,
          createdAt: now,
          createdBy: userId,
          createdByName: "David Mwijay",
        });

        // Medical assessment event
        await addDoc(timelineCollectionRef, {
          type: "medical",
          title: "Comprehensive Health & Vaccination Audit",
          description: `Complete clinical examination performed by Dr. Grace Mrema. Vitals recorded within normal developmental percentiles.`,
          eventDate: "2026-07-15",
          createdAt: now,
          createdBy: userId,
          createdByName: "Dr. Grace Mrema",
        });

        // Education / Milestone event
        if (i >= 3) {
          await addDoc(timelineCollectionRef, {
            type: "education",
            title: "Sunray School Academic & Extra-Curricular Review",
            description: `Evaluated for Term 2 performance at Sunray School. Commended for excellence and sports leadership.`,
            eventDate: "2026-08-01",
            createdAt: now,
            createdBy: userId,
            createdByName: "David Mwijay",
          });
        }
      }

      // ── Child Education Profiles & Scorecards ──
      for (let i = 3; i < childIds.length; i++) {
        const cId = childIds[i];
        const childData = sampleChildren[i];

        const eduProfileDoc = doc(
          db,
          COLLECTIONS.CHILDREN,
          cId,
          COLLECTIONS.CHILD_EDUCATION,
          "profile"
        );
        await setDoc(eduProfileDoc, {
          schoolName: "Sunray Primary & Preparatory Academy (Kigamboni)",
          currentGrade: childData.educationLevel,
          academicYear: "2026",
          status: "enrolled",
          teacherContact: "+255 754 333 222 (Head Teacher)",
          notes: "Consistent attendance, good conduct, highly motivated.",
          updatedAt: now,
          updatedBy: userId,
        });

        const termsCollectionRef = collection(
          db,
          COLLECTIONS.CHILDREN,
          cId,
          COLLECTIONS.CHILD_EDUCATION,
          "profile",
          "terms"
        );

        await addDoc(termsCollectionRef, {
          term: "Term 1",
          year: 2026,
          mathScore: 88,
          englishScore: 84,
          scienceScore: 92,
          socialStudiesScore: 86,
          overallScore: 87.5,
          overallGrade: "A",
          teacherComments:
            "Outstanding performance at Sunray School. High curiosity in science and excellent peer cooperation.",
          createdAt: now,
          createdBy: userId,
        });

        await addDoc(termsCollectionRef, {
          term: "Term 2",
          year: 2026,
          mathScore: 91,
          englishScore: 88,
          scienceScore: 95,
          socialStudiesScore: 89,
          overallScore: 90.7,
          overallGrade: "A",
          teacherComments:
            "Continues to lead the top echelon of the class. Active in sports and music.",
          createdAt: now,
          createdBy: userId,
        });
      }
    }

    // ── 6. Seed Community Home Visits for Field Workers ───────────────────────
    const homeVisitsRef = collection(db, COLLECTIONS.HOME_VISITS);
    const sampleHomeVisits = [
      {
        childId: childIds[3],
        childName: "Baraka Juma",
        visitDate: "2026-08-08",
        fieldWorkerId: userId,
        fieldWorkerName: "David Mwijay (Senior Social Worker)",
        householdHeadName: "Fatuma Juma",
        relationshipToChild: "Grandparent / Bibi",
        contactPhone: "+255 712 345 678",
        villageStreet: "Kibada, Kigamboni, Dar es Salaam",
        livingConditionRating: "adequate",
        householdIncomeSource: "Small vegetable vending stall",
        schoolingEnvironmentRating: "conducive",
        supportNeedsIdentified: [
          "Sunray School Uniform & Supplies",
          "Food Assistance (Maize Flour, Beans)",
        ],
        reintegrationViability: "high",
        keyObservations:
          "Grandmother's homestead in Kibada is peaceful and clean. Household has reliable water access. Grandmother is dedicated to Baraka's education and looks forward to holiday visit stays.",
        actionPlan:
          "Coordinate with social welfare for minor home repair grant; plan first weekend visit in December holidays.",
        nextRecommendedVisitDate: "2026-11-15",
        isSyncedOffline: false,
        createdAt: now,
      },
      {
        childId: childIds[4],
        childName: "Neema Ally",
        visitDate: "2026-07-28",
        fieldWorkerId: userId,
        fieldWorkerName: "David Mwijay (Senior Social Worker)",
        householdHeadName: "Amina Mwajuma",
        relationshipToChild: "Aunt / Shangazi",
        contactPhone: "+255 784 987 654",
        villageStreet: "Kiziza Street, Kigamboni, Dar es Salaam",
        livingConditionRating: "good",
        householdIncomeSource: "Tailoring workshop",
        schoolingEnvironmentRating: "conducive",
        supportNeedsIdentified: [
          "Health Insurance (NHIF)",
          "School Uniform & Supplies",
        ],
        reintegrationViability: "high",
        keyObservations:
          "Aunt runs an established tailoring shop near Kiziza street. The home has a dedicated quiet room suitable for study. Family is emotionally supportive.",
        actionPlan:
          "Complete statutory home clearance report for holiday foster placement.",
        nextRecommendedVisitDate: "2026-10-20",
        isSyncedOffline: false,
        createdAt: now,
      },
      {
        childId: childIds[2],
        childName: "Asha Said",
        visitDate: "2026-08-01",
        fieldWorkerId: userId,
        fieldWorkerName: "David Mwijay (Senior Social Worker)",
        householdHeadName: "Zena Said",
        relationshipToChild: "Aunt",
        contactPhone: "+255 754 990 011",
        villageStreet: "Chamazi, Temeke, Dar es Salaam",
        livingConditionRating: "adequate",
        householdIncomeSource: "Food catering vendor",
        schoolingEnvironmentRating: "conducive",
        supportNeedsIdentified: ["Nutrition Support", "Early Childhood Tuition"],
        reintegrationViability: "medium",
        keyObservations:
          "Aunt is willing to offer kinship care once housing conditions stabilize.",
        actionPlan:
          "Follow up after 3 months with kinship foster support assessment.",
        nextRecommendedVisitDate: "2026-11-01",
        isSyncedOffline: false,
        createdAt: now,
      },
    ];

    for (const hv of sampleHomeVisits) {
      await addDoc(homeVisitsRef, hv);
    }

    // ── 7. Seed Pantry Donation Pledges ───────────────────────────────────────
    const pledgesRef = collection(db, COLLECTIONS.DONATION_PLEDGES);
    const samplePledges = [
      {
        donorName: "Friends of Jerusalem & Rotary Club",
        donorPhone: "+255 754 889 900",
        donorEmail: "friends@jerusalem.or.tz",
        donorOrganization: "Friends of Jerusalem & Rotary",
        status: "pledged",
        expectedDeliveryDate: "2026-08-25",
        notes: "Will deliver supplies following Jerusalem Marathon Season 5 community pledge.",
        pledgedItems: [
          {
            itemId: inventoryIds[0],
            itemName: "Rice (Mchele Safi wa Mbeya - Grade 1)",
            category: "food_kitchen",
            pledgedQuantity: 100,
            unit: "kg",
          },
          {
            itemId: inventoryIds[1],
            itemName: "Table Salt (Chumvi ya Mawe na Meza)",
            category: "food_kitchen",
            pledgedQuantity: 25,
            unit: "kg",
          },
        ],
        createdAt: now,
      },
      {
        donorName: "Mama Fatuma Wholesale & Logistics",
        donorPhone: "+255 713 112 233",
        donorEmail: "fatuma.enterprises@tzmail.com",
        donorOrganization: "Kariakoo Wholesalers Association",
        status: "fulfilled",
        expectedDeliveryDate: "2026-08-01",
        fulfilledDate: "2026-08-02T10:00:00.000Z",
        fulfilledByStaffName: "Rashid Ally (Storekeeper)",
        notes: "Delivered directly to central supplies kitchen store in Kigamboni.",
        pledgedItems: [
          {
            itemId: inventoryIds[2],
            itemName: "Cooking Oil (Mafuta ya Kupikia ya Alizeti)",
            category: "food_kitchen",
            pledgedQuantity: 40,
            unit: "litres",
          },
        ],
        createdAt: now,
      },
    ];

    for (const p of samplePledges) {
      await addDoc(pledgesRef, p);
    }

    // ── 8. Seed Audit Logs ────────────────────────────────────────────────────
    const auditLogsRef = collection(db, COLLECTIONS.AUDIT_LOGS);
    const sampleAuditLogs = [
      {
        action: "children.create",
        category: "children",
        actorId: "sw-david",
        actorName: "David Mwijay",
        actorRole: "social_worker",
        targetId: childIds[0],
        targetName: "Baby Zawadi Mussa",
        targetType: "child",
        description: "Admitted Baby Zawadi Mussa under statutory infant protection in Kigamboni.",
        timestamp: now,
      },
      {
        action: "healthcare.log_visit",
        category: "healthcare",
        actorId: "dr-grace",
        actorName: "Dr. Grace Mrema",
        actorRole: "manager",
        targetId: childIds[0],
        targetName: "Baby Zawadi Mussa",
        targetType: "medicalRecord",
        description: "Completed 6-Month Infant Well-Child Checkup & 3rd Pentavalent Booster.",
        timestamp: now,
      },
      {
        action: "careplan.create",
        category: "careplans",
        actorId: "sw-david",
        actorName: "David Mwijay",
        actorRole: "social_worker",
        targetId: childIds[3],
        targetName: "Baraka Juma",
        targetType: "carePlan",
        description: "Formulated Grade 3 Academic & Football Development Plan.",
        timestamp: now,
      },
      {
        action: "stock.transaction",
        category: "stock",
        actorId: "stk-rashid",
        actorName: "Rashid Ally",
        actorRole: "assistant",
        targetId: inventoryIds[0],
        targetName: "Rice (Mchele Safi wa Mbeya - Grade 1)",
        targetType: "inventory",
        description: "Disbursed 15kg Rice for Daily Lunch & Dinner cooking.",
        timestamp: now,
      },
    ];

    for (const log of sampleAuditLogs) {
      await addDoc(auditLogsRef, log);
    }

    return {
      success: true,
      message:
        "Database successfully populated with Jerusalem Children's Home Foundation (Plot 232, Block 15, Kiziza St, Kigamboni Kibada), Founder Madam Upendo Nelson Ngoda, Managers Emmanuel, Julieth, Anitha, Social Worker David Mwijay (mwijaydavie@gmail.com), 10 Children & Babies, Sunray School records, Healthcare logs, Care plans, and Pantry stock!",
      countSummary: {
        children: sampleChildren.length,
        staff: sampleStaff.length,
        stockItems: sampleInventory.length,
        carePlans: 2,
        healthRecords: 3,
        homeVisits: sampleHomeVisits.length,
        donationPledges: samplePledges.length,
      },
    };
  } catch (error) {
    const err = error as Error;
    console.error("Failed to seed database:", err);
    return {
      success: false,
      message: err.message || "Failed to seed database.",
    };
  }
}
