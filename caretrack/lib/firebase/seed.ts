import { collection, doc, setDoc, addDoc, getDocs } from "firebase/firestore";
import { db } from "./config";
import { COLLECTIONS, SETTINGS_DOC_ID } from "@/constants";

export async function checkDatabaseEmpty(): Promise<boolean> {
  try {
    const childrenSnap = await getDocs(collection(db, COLLECTIONS.CHILDREN));
    return childrenSnap.empty;
  } catch {
    return true;
  }
}

export async function seedInitialDatabase(userId: string = "system"): Promise<{ success: boolean; message: string }> {
  try {
    const now = new Date().toISOString();

    // 1. Seed Center Settings
    const settingsRef = doc(db, COLLECTIONS.SETTINGS, SETTINGS_DOC_ID);
    await setDoc(
      settingsRef,
      {
        centerName: "Jerusalem Children's Home",
        centerAddress: "Plot 45, Mikocheni B, P.O. Box 9876, Dar es Salaam, Tanzania",
        centerPhone: "+255 754 123 456",
        centerEmail: "info@jerusalem-home.or.tz",
        logoURL: "/logo1.png",
        logoStoragePath: "",
        dateFormat: "DD/MM/YYYY",
        updatedAt: now,
        updatedBy: userId,
      },
      { merge: true }
    );

    // 2. Seed Sample Children with Rich Child Stories
    const childrenRef = collection(db, COLLECTIONS.CHILDREN);
    const sampleChildren = [
      {
        name: "Baraka Juma",
        fullName: "Baraka Juma",
        dob: "2016-05-12",
        gender: "male",
        admissionDate: "2023-01-15",
        educationLevel: "Grade 3 (Primary)",
        healthNotes: "No known allergies, fully vaccinated, regular growth milestones.",
        healthInfo: "No known allergies, fully vaccinated, regular growth milestones.",
        birthPlace: "Amana Regional Referral Hospital, Ilala, Dar es Salaam",
        familyBackground: "Born into a vulnerable household in Buguruni. Following the loss of his biological parents in 2022, Baraka was cared for by an elderly grandmother who reached out to the District Social Welfare Department for center placement to secure his primary education.",
        lifeStory: "Baraka is a resilient and cheerful 10-year-old boy. Since arriving at CareTrack in early 2023, he has demonstrated a keen passion for mathematics and football. He serves as the captain of the center junior football team and dreams of becoming an aeronautical engineer.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Neema Ally",
        fullName: "Neema Ally",
        dob: "2014-11-20",
        gender: "female",
        admissionDate: "2022-09-01",
        educationLevel: "Grade 5 (Primary)",
        healthNotes: "Mild asthma, carries salbutamol inhaler, requires warm attire in rainy seasons.",
        healthInfo: "Mild asthma, carries salbutamol inhaler, requires warm attire in rainy seasons.",
        birthPlace: "Mwananyamala Hospital, Kinondoni, Dar es Salaam",
        familyBackground: "Neema's family was displaced due to economic hardship in the coastal outskirts of Bagamoyo. Local community leaders and social welfare officers facilitated her enrollment into CareTrack to safeguard her schooling and nutrition.",
        lifeStory: "Neema is a creative, empathetic student who loves choir singing, Swahili poetry, and reading storybooks. Her teachers praise her high emotional intelligence and leadership among the younger girls. She aspires to study medicine and become a pediatric nurse.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Asha Said",
        fullName: "Asha Said",
        dob: "2018-03-04",
        gender: "female",
        admissionDate: "2024-02-10",
        educationLevel: "PP2 (Pre-Primary)",
        healthNotes: "Lactose intolerant, receives soya milk alternative.",
        healthInfo: "Lactose intolerant, receives soya milk alternative.",
        birthPlace: "Temeke Regional Referral Hospital, Dar es Salaam",
        familyBackground: "Referred by the Social Welfare Unit in Chamazi after being found vulnerable following an abandonment incident. The center is currently tracking maternal relatives for potential family tracing.",
        lifeStory: "Asha is full of energy, loves drawing colorful landscapes with crayons, and enjoys nursery rhyme recitations. She is quickly learning her alphabet and Swahili phonics.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Kelvin Joseph",
        fullName: "Kelvin Joseph",
        dob: "2015-08-19",
        gender: "male",
        admissionDate: "2023-06-18",
        educationLevel: "Grade 4 (Primary)",
        healthNotes: "Good general health. Requires dental checkup for mild plaque.",
        healthInfo: "Good general health. Requires dental checkup for mild plaque.",
        birthPlace: "Morogoro Regional Referral Hospital, Morogoro",
        familyBackground: "Originally from Kilosa, Morogoro. After familial separation, he was relocated to Dar es Salaam by social services for specialized care and schooling support.",
        lifeStory: "Kelvin has a remarkable affinity for computers, robotics toys, and science experiments. He consistently ranks top 3 in his school class for Science & Technology and mentors his peers in homework clubs.",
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

    // 3. Seed Sample Staff (Volunteers, Interns, Field Workers & Permanent Staff with Contract IDs & Stations)
    const staffRef = collection(db, COLLECTIONS.STAFF);
    const sampleStaff = [
      {
        name: "Fatma Salum",
        fullName: "Fatma Salum",
        position: "Senior Social Worker & Case Manager",
        role: "social_worker",
        phone: "+255 788 234 567",
        staffType: "permanent",
        contractId: "CT-PERM-2024-001",
        dutyStation: "Main Center - Block A (Welfare Office)",
        stationId: "STN-HQ-01",
        contractStartDate: "2024-01-01",
        contractEndDate: "2027-12-31",
        department: "Social Welfare & Child Protection",
        supervisor: "Center Director",
        isActive: true,
        notes: "Oversees child welfare, case timelines, and integration in Kinondoni and Ilala districts.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Rashid Ally",
        fullName: "Rashid Ally",
        position: "Caregiver & Resident Supervisor",
        role: "assistant",
        phone: "+255 655 345 678",
        staffType: "permanent",
        contractId: "CT-PERM-2024-002",
        dutyStation: "Boys Dormitory & Residential Wing",
        stationId: "STN-DORM-01",
        contractStartDate: "2024-01-01",
        contractEndDate: "2026-12-31",
        department: "Residential Care & Daily Living",
        supervisor: "Fatma Salum",
        isActive: true,
        notes: "Lead residential caregiver for night shifts and daily recreation.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Dr. Grace Mrema",
        fullName: "Dr. Grace Mrema",
        position: "Visiting Medical Officer / Health Specialist",
        role: "manager",
        phone: "+255 712 998 877",
        staffType: "contract",
        contractId: "CT-MED-2025-008",
        dutyStation: "Health Clinic & Medical Ward",
        stationId: "STN-CLINIC-01",
        contractStartDate: "2025-01-01",
        contractEndDate: "2026-12-31",
        department: "Healthcare & Nutrition",
        supervisor: "Center Director",
        isActive: true,
        notes: "Conducts bi-weekly clinical examinations, vaccination audits, and emergency care.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Emmanuel Mwita",
        fullName: "Emmanuel Mwita",
        position: "Field Worker - Community Reintegration",
        role: "assistant",
        phone: "+255 765 432 109",
        staffType: "field_worker",
        contractId: "CT-FW-2025-014",
        dutyStation: "Outreach Unit - Zone 3 (Temeke & Mbagala)",
        stationId: "STN-FIELD-03",
        contractStartDate: "2025-02-01",
        contractEndDate: "2026-01-31",
        department: "Field Outreach & Family Tracing",
        supervisor: "Fatma Salum",
        isActive: true,
        notes: "Stationed in field territory for family assessments and home tracing visits.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Zawadi Bakari",
        fullName: "Zawadi Bakari",
        position: "Volunteer - Academic Tutor & Art Coach",
        role: "assistant",
        phone: "+255 744 112 233",
        staffType: "volunteer",
        contractId: "CT-VOL-2026-003",
        dutyStation: "Learning Center & Computer Lab",
        stationId: "STN-EDU-02",
        contractStartDate: "2026-01-10",
        contractEndDate: "2026-07-10",
        department: "Education & Extra-Curriculars",
        supervisor: "Fatma Salum",
        termsOrAllowance: "Transport & lunch allowance",
        isActive: true,
        notes: "Volunteer tutor teaching mathematics, English, and creative arts.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Hamisi Jumanne",
        fullName: "Hamisi Jumanne",
        position: "Social Work Intern (University of Dar es Salaam)",
        role: "assistant",
        phone: "+255 689 776 554",
        staffType: "intern",
        contractId: "CT-INT-2026-009",
        dutyStation: "Main Center - Block B (Records Desk)",
        stationId: "STN-HQ-02",
        contractStartDate: "2026-03-01",
        contractEndDate: "2026-09-30",
        department: "Social Welfare & Student Internship",
        supervisor: "Fatma Salum",
        termsOrAllowance: "Internship Field Stipend",
        isActive: true,
        notes: "Undergraduate student intern completing 6-month social work practical training.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
    ];

    for (const staffMember of sampleStaff) {
      await addDoc(staffRef, staffMember);
    }

    // 4. Seed Consumables Stock (Salt/Chumvi, Rice/Mchele, Cooking Oil, Maize, Beans, Soap, etc.)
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
        notes: "Staple maize flour for ugali and porridge.",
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
        name: "Bar Soap & Detergents (Sabuni ya Kufulia na Kuogea)",
        swahiliName: "Sabuni ya Mche & Unga",
        category: "hygiene_cleaning",
        quantity: 45,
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
        name: "School Exercise Books (Daftari za Mistari & Hesabu)",
        swahiliName: "Daftari za Shule",
        category: "school_stationery",
        quantity: 140,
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
    ];

    for (const item of sampleInventory) {
      await addDoc(inventoryRef, item);
    }

    // 5. Seed Care Plans
    if (childIds.length > 0) {
      const carePlansRef = collection(db, COLLECTIONS.CARE_PLANS);
      const sampleCarePlans = [
        {
          childId: childIds[0], // Baraka Juma
          childName: "Baraka Juma",
          title: "Comprehensive Grade 3 Academic & Football Growth Plan",
          status: "active",
          startDate: "2026-01-15",
          targetDate: "2026-12-15",
          reviewDate: "2026-09-30",
          socialWorkerId: "sw-01",
          socialWorkerName: "Fatma Salum",
          educationLevel: "Grade 3 (Primary)",
          educationGoals: "Improve English reading fluency and achieve top scores in Mathematics term examinations.",
          healthGoals: "Maintain balanced nutrition and regular dental hygiene checkups.",
          emotionalGoals: "Continue building peer leadership through the center sports mentorship circle.",
          lifeSkillsGoals: "Master daily personal laundry and bedroom tidying routines.",
          interventions: [
            {
              id: "int-1",
              title: "Enroll in weekend English reading club with volunteer tutor",
              targetDate: "2026-03-01",
              status: "completed",
              assignedTo: "Zawadi Bakari",
              notes: "Attending 2 hours every Saturday morning.",
            },
            {
              id: "int-2",
              title: "Term 2 academic review and teacher consultation meeting",
              targetDate: "2026-09-15",
              status: "in_progress",
              assignedTo: "Fatma Salum",
            },
          ],
          progressNotes: "Baraka is thriving academically and demonstrating great sportsmanship on the pitch.",
          createdAt: now,
          updatedAt: now,
          createdBy: userId,
        },
        {
          childId: childIds[1], // Neema Ally
          childName: "Neema Ally",
          title: "Grade 5 STEM, Arts & Asthma Management Plan",
          status: "active",
          startDate: "2026-01-10",
          targetDate: "2026-11-30",
          reviewDate: "2026-08-30",
          socialWorkerId: "sw-01",
          socialWorkerName: "Fatma Salum",
          educationLevel: "Grade 5 (Primary)",
          educationGoals: "Prepare for Grade 6 entrance exams with focus on Science and Social Studies.",
          healthGoals: "Asthma monitoring: Ensure warm night clothing and prompt inhaler availability during cold mornings.",
          emotionalGoals: "Encourage public speaking confidence during community morning assemblies.",
          lifeSkillsGoals: "Learn basic baking and nutritious meal preparation in the center kitchen club.",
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
              assignedTo: "Rashid Ally",
            },
          ],
          progressNotes: "Neema continues to excel in arts and science subjects with stable respiratory health.",
          createdAt: now,
          updatedAt: now,
          createdBy: userId,
        },
      ];

      for (const plan of sampleCarePlans) {
        await addDoc(carePlansRef, plan);
      }

      // 6. Seed Healthcare Records & Profiles
      const healthRecordsRef = collection(db, COLLECTIONS.HEALTH_RECORDS);
      const sampleHealthRecords = [
        {
          childId: childIds[0],
          childName: "Baraka Juma",
          visitDate: "2026-07-15",
          facilityName: "Amana Regional Referral Hospital",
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
          notes: "Child is developing well within normal weight and height percentiles.",
          createdAt: now,
          createdBy: userId,
        },
        {
          childId: childIds[1],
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

      // Seed Child Health Profiles
      const healthProfile1 = doc(db, COLLECTIONS.HEALTH_PROFILES, childIds[0]);
      await setDoc(healthProfile1, {
        bloodGroup: "O+",
        allergies: ["None reported"],
        chronicConditions: ["None"],
        insuranceNumber: "NHIF-TZ-8849201",
        primaryFacility: "Amana Regional Referral Hospital",
        specialDiet: "Standard balanced diet",
        updatedAt: now,
      });

      const healthProfile2 = doc(db, COLLECTIONS.HEALTH_PROFILES, childIds[1]);
      await setDoc(healthProfile2, {
        bloodGroup: "B+",
        allergies: ["Dust", "Cold air triggers"],
        chronicConditions: ["Mild Asthma"],
        insuranceNumber: "NHIF-TZ-7729104",
        primaryFacility: "Mwananyamala Regional Referral Hospital",
        specialDiet: "Avoid chilled iced drinks",
        updatedAt: now,
      });

      // 7. Seed Social Work Visitor Logs & Safeguarding Profiles
      const visitorsRef = collection(db, COLLECTIONS.SOCIAL_VISITORS);
      const sampleVisitors = [
        {
          childId: childIds[0],
          childName: "Baraka Juma",
          visitorName: "Bibi Fatuma Juma",
          relationship: "Grandparent / Bibi",
          visitorPhone: "+255 712 345 678",
          visitorNationalId: "19540812-11105-00001-20",
          visitDate: "2026-08-10T14:30:00.000Z",
          durationMinutes: 60,
          isSupervised: true,
          supervisedByStaffName: "Beatrice Mushi (Social Worker)",
          purpose: "Monthly family contact and grandmother bonding",
          itemsBrought: "Fried cassava chips (mihogo) and seasonal oranges",
          socialWorkerObservations: "Very affectionate visit. Baraka showed his grandmother his Grade 3 math test results with proud enthusiasm. Grandmother expressed gratitude for his care.",
          loggedBy: userId,
          loggedByName: "Beatrice Mushi",
          createdAt: now,
        },
        {
          childId: childIds[1],
          childName: "Neema Ally",
          visitorName: "Amina Mwajuma",
          relationship: "Aunt / Shangazi",
          visitorPhone: "+255 784 987 654",
          visitDate: "2026-08-05T11:00:00.000Z",
          durationMinutes: 45,
          isSupervised: true,
          supervisedByStaffName: "Beatrice Mushi",
          purpose: "Welfare check and delivering new school shoes",
          itemsBrought: "1 pair of black leather school shoes and hair ribbons",
          socialWorkerObservations: "Positive engagement. Discussed holiday visit schedule with caseworker.",
          loggedBy: userId,
          loggedByName: "Beatrice Mushi",
          createdAt: now,
        },
        {
          childId: childIds[2],
          childName: "Asha Said",
          visitorName: "Afisa Ustawi wa Jamii Temeke",
          relationship: "Social Welfare Officer",
          visitorPhone: "+255 754 001 122",
          visitDate: "2026-08-12T09:30:00.000Z",
          durationMinutes: 40,
          isSupervised: true,
          supervisedByStaffName: "Beatrice Mushi",
          purpose: "Quarterly statutory child welfare inspection and family tracing review",
          socialWorkerObservations: "Verified child's nursery enrollment and nutritional health. Family tracing in Chamazi remains ongoing.",
          loggedBy: userId,
          loggedByName: "Beatrice Mushi",
          createdAt: now,
        },
      ];

      for (const v of sampleVisitors) {
        await addDoc(visitorsRef, v);
      }

      // Seed Social Affair Safeguarding Profiles
      const socialAffair1 = doc(db, COLLECTIONS.SOCIAL_AFFAIRS, childIds[0]);
      await setDoc(socialAffair1, {
        childId: childIds[0],
        assignedSocialWorkerName: "Beatrice Mushi (Senior Caseworker)",
        mediaConsentLevel: "donor_reports_only",
        mediaConsentNotes: "Grandmother consented to progress updates in private donor newsletter.",
        consentSignedBy: "Bibi Fatuma Juma (Grandmother)",
        familyTracingStatus: "reintegration_planned",
        nextHomeVisitDate: "2026-09-15",
        psychosocialNotes: "Well adjusted, emotionally stable, excellent peer interactions.",
        communityReintegrationPlan: "Gradual weekend home stays planned once housing renovations complete.",
        updatedAt: now,
      });

      // 8. Seed Infant & Toddler Development Profile for youngest child (Asha Said)
      const infantProfile = doc(db, COLLECTIONS.INFANT_DEVELOPMENT, childIds[2]);
      await setDoc(infantProfile, {
        childId: childIds[2],
        ageGroup: "pre_unit_3_6y",
        weaningStatus: "Fully transitioned to solid healthy center diet with soya milk",
        sleepRoutine: "1 afternoon nap (1:00 PM - 2:30 PM), sleeps 10 hours overnight",
        pottyTrainingStatus: "fully_trained",
        sensoryPlayActivities: ["Crayon coloring", "Building blocks", "Water play"],
        favoriteToysOrActivities: "Picture storybooks and singing nursery songs",
        caregiverNotes: "Very inquisitive, shows early signs of artistic creativity.",
        milestones: [
          {
            id: "m_1",
            category: "motor_physical",
            title: "Runs smoothly and climbs nursery play equipment",
            swahiliTitle: "Anakimbia vizuri na kupanda vifaa vya kuchezea",
            expectedAgeMonths: 36,
            status: "achieved",
            observedDate: "2026-06-10",
          },
          {
            category: "speech_communication",
            title: "Speaks in full complete sentences in Swahili",
            swahiliTitle: "Anazungumza sentensi kamili za Kiswahili",
            expectedAgeMonths: 40,
            status: "achieved",
            observedDate: "2026-07-01",
          },
          {
            category: "cognitive_learning",
            title: "Identifies primary colors and counts up to 20",
            swahiliTitle: "Anatambua rangi na kuhesabu hadi 20",
            expectedAgeMonths: 48,
            status: "in_progress",
            notes: "Knows red, blue, green, yellow. Counts up to 15 accurately.",
          },
          {
            category: "feeding_hygiene",
            title: "Independent Handwashing & Bathroom Hygiene",
            swahiliTitle: "Kujinawa mikono na usafi wa choo mwenyewe",
            expectedAgeMonths: 42,
            status: "achieved",
            observedDate: "2026-05-15",
          },
        ],
        updatedAt: now,
      });

      // 9. Seed Community Home Visits for Field Workers
      const homeVisitsRef = collection(db, COLLECTIONS.HOME_VISITS);
      const sampleHomeVisits = [
        {
          childId: childIds[0],
          childName: "Baraka Juma",
          visitDate: "2026-08-08",
          fieldWorkerId: userId,
          fieldWorkerName: "John Mussa (Field Officer)",
          householdHeadName: "Fatuma Juma",
          relationshipToChild: "Grandparent",
          contactPhone: "+255 712 345 678",
          villageStreet: "Chamazi, Temeke, Dar es Salaam",
          livingConditionRating: "adequate",
          householdIncomeSource: "Small vegetable vending stall",
          schoolingEnvironmentRating: "conducive",
          supportNeedsIdentified: ["School Uniform & Supplies", "Food Assistance (Maize Flour, Beans)"],
          reintegrationViability: "high",
          keyObservations: "Grandmother's homestead is peaceful and clean. Household has reliable water access. Grandmother is dedicated to Baraka's education and looks forward to holiday visit stays.",
          actionPlan: "Coordinate with social welfare for minor home repair grant; plan first weekend visit in December holidays.",
          nextRecommendedVisitDate: "2026-11-15",
          isSyncedOffline: false,
          createdAt: now,
        },
        {
          childId: childIds[1],
          childName: "Neema Ally",
          visitDate: "2026-07-28",
          fieldWorkerId: userId,
          fieldWorkerName: "John Mussa (Field Officer)",
          householdHeadName: "Amina Mwajuma",
          relationshipToChild: "Aunt",
          contactPhone: "+255 784 987 654",
          villageStreet: "Mbweni, Kinondoni, Dar es Salaam",
          livingConditionRating: "good",
          householdIncomeSource: "Tailoring workshop",
          schoolingEnvironmentRating: "conducive",
          supportNeedsIdentified: ["Health Insurance (NHIF)", "School Uniform & Supplies"],
          reintegrationViability: "high",
          keyObservations: "Aunt runs an established tailoring shop. The home has a dedicated quiet room suitable for study. Family is emotionally supportive.",
          actionPlan: "Complete statutory home clearance report for holiday foster placement.",
          nextRecommendedVisitDate: "2026-10-20",
          isSyncedOffline: false,
          createdAt: now,
        },
      ];

      for (const hv of sampleHomeVisits) {
        await addDoc(homeVisitsRef, hv);
      }

      // 10. Seed Pantry Donation Pledges
      const pledgesRef = collection(db, COLLECTIONS.DONATION_PLEDGES);
      const samplePledges = [
        {
          donorName: "Mikocheni Community Church & Rotary",
          donorPhone: "+255 754 889 900",
          donorOrganization: "Rotary Club Mikocheni",
          status: "pledged",
          expectedDeliveryDate: "2026-08-20",
          notes: "Will deliver via donor truck on Saturday morning 10:00 AM.",
          pledgedItems: [
            {
              itemId: "sample_rice",
              itemName: "Rice (Mchele Safi wa Mbeya)",
              category: "food_grains",
              pledgedQuantity: 100,
              unit: "kg",
            },
            {
              itemId: "sample_salt",
              itemName: "Iodized Table Salt (Chumvi ya Mawe)",
              category: "food_grains",
              pledgedQuantity: 25,
              unit: "kg",
            },
          ],
          createdAt: now,
        },
        {
          donorName: "Mama Fatuma Enterprises",
          donorPhone: "+255 713 112 233",
          donorOrganization: "Kariakoo Wholesale",
          status: "fulfilled",
          expectedDeliveryDate: "2026-08-01",
          fulfilledDate: "2026-08-02T10:00:00.000Z",
          fulfilledByStaffName: "Pantry Storekeeper",
          notes: "Delivered directly to kitchen store.",
          pledgedItems: [
            {
              itemId: "sample_oil",
              itemName: "Sunflower Cooking Oil (Mafuta ya Alizeti)",
              category: "food_grains",
              pledgedQuantity: 40,
              unit: "liters",
            },
          ],
          createdAt: now,
        },
      ];

      for (const p of samplePledges) {
        await addDoc(pledgesRef, p);
      }
    }

    return {
      success: true,
      message: "Database successfully populated with comprehensive Tanzanian center settings, Child Stories, Care Plans, diverse Staff contracts, Consumables stock (Chumvi, Mchele, Mafuta), Healthcare records, Social Work Visitors log, Infant Milestones, Field Work Home Visits, and Pantry Donation Pledges!",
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
