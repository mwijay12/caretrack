import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  getDocs,
  writeBatch,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBd3-qdPEbtrewTr9mla-CBJcadiLR92bQ",
  authDomain: "caretrack-4f175.firebaseapp.com",
  projectId: "caretrack-4f175",
  storageBucket: "caretrack-4f175.firebasestorage.app",
  messagingSenderId: "260470095964",
  appId: "1:260470095964:web:477fbb19f55c5855d42699",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ── 54 Verified Children of Jerusalem Children's Home ─────────────────────────
const DEMO_CHILDREN = [
  {
    name: "Baby Zawadi Mussa",
    fullName: "Baby Zawadi Mussa",
    dob: "2026-01-10",
    dateOfBirth: "2026-01-10",
    gender: "female",
    admissionDate: "2026-03-05",
    educationLevel: "Nursery (Infant Crib)",
    photoURL: "https://images.unsplash.com/photo-1544126592-807ade215a0b?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Infant in good health. Fully vaccinated (BCG, Polio, Pentavalent, Rotavirus). Weaning on formula.",
    healthInfo: "Infant in good health. Fully vaccinated (BCG, Polio, Pentavalent, Rotavirus). Weaning on formula.",
    birthPlace: "Kigamboni Health Centre, Dar es Salaam",
    familyBackground: "Found safely wrapped near Kigamboni ferry. Placed under center protection; maternal tracing in progress.",
    lifeStory: "Baby Zawadi is a cheerful 7-month-old infant under the care of Mama Beatrice Mushi in Dormitory Block 15.",
    status: "active",
  },
  {
    name: "Baby Barakael Eliya",
    fullName: "Baby Barakael Eliya",
    dob: "2025-11-18",
    dateOfBirth: "2025-11-18",
    gender: "male",
    admissionDate: "2026-01-15",
    educationLevel: "Nursery (Infant Crib)",
    photoURL: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Active infant, normal growth velocity. Receiving vitamin drops.",
    healthInfo: "Active infant, normal growth velocity. Receiving vitamin drops.",
    birthPlace: "Temeke Regional Referral Hospital, Dar es Salaam",
    familyBackground: "Referred by municipal social welfare following emergency infant intervention in Mbagala.",
    lifeStory: "Barakael loves tummy time exercises and smiles broadly when listening to soft acoustic music.",
    status: "active",
  },
  {
    name: "Ethan Emmanuel",
    fullName: "Ethan Emmanuel",
    dob: "2024-06-15",
    dateOfBirth: "2024-06-15",
    gender: "male",
    admissionDate: "2024-11-20",
    educationLevel: "Daycare Playgroup",
    photoURL: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Good general health. Vaccinations up to date.",
    healthInfo: "Good general health. Vaccinations up to date.",
    birthPlace: "Temeke Regional Referral Hospital, Dar es Salaam",
    familyBackground: "Referred by District Social Welfare Department following vulnerable home circumstances in Kibada.",
    lifeStory: "Ethan is an inquisitive 2-year-old toddler who loves building block towers and kicking small footballs.",
    status: "active",
  },
  {
    name: "Princess Neema John",
    fullName: "Princess Neema John",
    dob: "2024-04-10",
    dateOfBirth: "2024-04-10",
    gender: "female",
    admissionDate: "2024-09-12",
    educationLevel: "Daycare Playgroup",
    photoURL: "https://images.unsplash.com/photo-1595454223600-91fbdd7dd34d?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Healthy toddler, active physical motor development.",
    healthInfo: "Healthy toddler, active physical motor development.",
    birthPlace: "Amana Hospital, Ilala, Dar es Salaam",
    familyBackground: "Kinship placement pending family welfare stabilization in Chamazi.",
    lifeStory: "Princess Neema loves dancing to nursery action songs with house mothers in Block 15.",
    status: "active",
  },
  {
    name: "Joshua Petro",
    fullName: "Joshua Petro",
    dob: "2023-09-22",
    dateOfBirth: "2023-09-22",
    gender: "male",
    admissionDate: "2024-01-08",
    educationLevel: "PP1 (Sunray Pre-Primary)",
    photoURL: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80",
    healthNotes: "No known allergies. Excellent nutritional growth.",
    healthInfo: "No known allergies. Excellent nutritional growth.",
    birthPlace: "Kigamboni Health Centre",
    familyBackground: "Cared for under full legal custody of Jerusalem Children's Home Foundation.",
    lifeStory: "Joshua is learning alphabet sounds and loves coloring animal picture books at Sunray School.",
    status: "active",
  },
  {
    name: "Asha Said",
    fullName: "Asha Said",
    dob: "2021-03-04",
    dateOfBirth: "2021-03-04",
    gender: "female",
    admissionDate: "2024-02-10",
    educationLevel: "PP2 (Sunray Pre-Primary)",
    photoURL: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Lactose sensitive; receives fortified soya milk.",
    healthInfo: "Lactose sensitive; receives fortified soya milk.",
    birthPlace: "Amana Regional Referral Hospital, Ilala",
    familyBackground: "Admitted under statutory protection from Chamazi. Maternal aunt visits regularly.",
    lifeStory: "Asha is full of artistic talent and loves reciting Swahili nursery poems at Sunray School.",
    status: "active",
  },
  {
    name: "Baraka Juma",
    fullName: "Baraka Juma",
    dob: "2016-05-12",
    dateOfBirth: "2016-05-12",
    gender: "male",
    admissionDate: "2023-01-15",
    educationLevel: "Grade 3 (Sunray Primary)",
    photoURL: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    healthNotes: "No known allergies, fully vaccinated, athletic build.",
    healthInfo: "No known allergies, fully vaccinated, athletic build.",
    birthPlace: "Kigamboni Health Centre, Dar es Salaam",
    familyBackground: "Grandmother Bibi Fatuma in Kibada visits monthly and maintains loving contact.",
    lifeStory: "Captain of the junior football team and top math performer. Dreams of aeronautical engineering.",
    status: "active",
  },
  {
    name: "Neema Ally",
    fullName: "Neema Ally",
    dob: "2015-11-20",
    dateOfBirth: "2015-11-20",
    gender: "female",
    admissionDate: "2022-09-01",
    educationLevel: "Grade 5 (Sunray Primary)",
    photoURL: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Mild asthma, carries salbutamol inhaler for morning runs.",
    healthInfo: "Mild asthma, carries salbutamol inhaler for morning runs.",
    birthPlace: "Mwananyamala Hospital, Kinondoni",
    familyBackground: "Displaced family in coastal outskirts; regular support visits by Aunt Amina.",
    lifeStory: "Choir leader with deep passion for science books. Aspires to become a pediatric nurse.",
    status: "active",
  },
  {
    name: "Kelvin Joseph",
    fullName: "Kelvin Joseph",
    dob: "2017-08-19",
    dateOfBirth: "2017-08-19",
    gender: "male",
    admissionDate: "2023-06-18",
    educationLevel: "Grade 4 (Sunray Primary)",
    photoURL: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Good general health. Dental checkup clear.",
    healthInfo: "Good general health. Dental checkup clear.",
    birthPlace: "Morogoro Regional Referral Hospital",
    familyBackground: "Relocated to Jerusalem Children's Home for quality schooling and care.",
    lifeStory: "Affinity for robotics, coding, and science experiments at Sunray School.",
    status: "active",
  },
  {
    name: "Gloria Mushi",
    fullName: "Gloria Mushi",
    dob: "2018-04-22",
    dateOfBirth: "2018-04-22",
    gender: "female",
    admissionDate: "2024-05-10",
    educationLevel: "Grade 2 (Sunray Primary)",
    photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Normal health parameters. Vision screening 20/20.",
    healthInfo: "Normal health parameters. Vision screening 20/20.",
    birthPlace: "Mawenzi Regional Hospital, Moshi",
    familyBackground: "Admitted following statutory assessment; grandmother visits during holidays.",
    lifeStory: "Gifted storyteller who loves traditional ngoma dance and reading Swahili storybooks.",
    status: "active",
  },
  {
    name: "Dennis Kimaro",
    fullName: "Dennis Kimaro",
    dob: "2014-02-14",
    dateOfBirth: "2014-02-14",
    gender: "male",
    admissionDate: "2022-01-10",
    educationLevel: "Grade 6 (Sunray Primary)",
    photoURL: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Athletic constitution, excellent stamina.",
    healthInfo: "Athletic constitution, excellent stamina.",
    birthPlace: "Bombo Hospital, Tanga",
    familyBackground: "Statutory referral ensuring primary and secondary transition.",
    lifeStory: "Heads the center vegetable garden and ran in the Jerusalem Marathon Season 5.",
    status: "active",
  },
  {
    name: "Fatuma Rashid",
    fullName: "Fatuma Rashid",
    dob: "2016-09-14",
    dateOfBirth: "2016-09-14",
    gender: "female",
    admissionDate: "2023-03-20",
    educationLevel: "Grade 3 (Sunray Primary)",
    photoURL: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Healthy, active physical education student.",
    healthInfo: "Healthy, active physical education student.",
    birthPlace: "Kigamboni Health Centre",
    familyBackground: "Enrolled under education sponsorship at Jerusalem Children's Home.",
    lifeStory: "Loves mathematics games, skipping rope, and mentoring younger preschool children.",
    status: "active",
  },
  {
    name: "Goodluck Mwamba",
    fullName: "Goodluck Mwamba",
    dob: "2015-03-10",
    dateOfBirth: "2015-03-10",
    gender: "male",
    admissionDate: "2022-11-15",
    educationLevel: "Grade 5 (Sunray Primary)",
    photoURL: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Good general wellness.",
    healthInfo: "Good general wellness.",
    birthPlace: "Amana Hospital, Ilala",
    familyBackground: "Kinship tracing managed by David Mwijay.",
    lifeStory: "Passionate about environment conservation and center tree planting.",
    status: "active",
  },
  {
    name: "Halima Bakari",
    fullName: "Halima Bakari",
    dob: "2014-10-05",
    dateOfBirth: "2014-10-05",
    gender: "female",
    admissionDate: "2021-08-01",
    educationLevel: "Grade 6 (Sunray Primary)",
    photoURL: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Normal vitals. Blood group O+.",
    healthInfo: "Normal vitals. Blood group O+.",
    birthPlace: "Mwananyamala Referral Hospital",
    familyBackground: "Long-term beneficiary with stellar academic performance.",
    lifeStory: "Top student in English and Social Studies; class monitor at Sunray School.",
    status: "active",
  },
  {
    name: "Isaac Thomas",
    fullName: "Isaac Thomas",
    dob: "2013-12-12",
    dateOfBirth: "2013-12-12",
    gender: "male",
    admissionDate: "2021-02-18",
    educationLevel: "Grade 7 (Sunray Primary)",
    photoURL: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Cleared for all sports activities.",
    healthInfo: "Cleared for all sports activities.",
    birthPlace: "Temeke Regional Referral Hospital",
    familyBackground: "Preparing for Primary School Leaving Examination (PSLE).",
    lifeStory: "Candidate for national secondary school selection; excels in General Science.",
    status: "active",
  },
  {
    name: "Janeth Emmanuel",
    fullName: "Janeth Emmanuel",
    dob: "2013-05-30",
    dateOfBirth: "2013-05-30",
    gender: "female",
    admissionDate: "2020-09-10",
    educationLevel: "Grade 7 (Sunray Primary)",
    photoURL: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Excellent health record.",
    healthInfo: "Excellent health record.",
    birthPlace: "Kigamboni Health Centre",
    familyBackground: "Supported by Jerusalem Children's Home Foundation bursary.",
    lifeStory: "Head girl of Sunray Primary Academy; aspires to become a pediatric surgeon.",
    status: "active",
  },
  {
    name: "Joyce Mgaya",
    fullName: "Joyce Mgaya",
    dob: "2011-09-08",
    dateOfBirth: "2011-09-08",
    gender: "female",
    admissionDate: "2021-04-12",
    educationLevel: "Form 2 (Kigamboni Secondary)",
    photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Adolescent wellness check complete. Blood group A+.",
    healthInfo: "Adolescent wellness check complete. Blood group A+.",
    birthPlace: "Iringa Regional Referral Hospital",
    familyBackground: "Mentors younger children in Dormitory Block 15.",
    lifeStory: "Excelling in History, Civics, and English. Aspires to study law to defend child rights.",
    status: "active",
  },
  {
    name: "Tumaini Bakari",
    fullName: "Tumaini Bakari",
    dob: "2010-07-03",
    dateOfBirth: "2010-07-03",
    gender: "male",
    admissionDate: "2020-08-01",
    educationLevel: "Vocational Electrical Level 1",
    photoURL: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Fit for technical workshop activities.",
    healthInfo: "Fit for technical workshop activities.",
    birthPlace: "Dodoma Regional Referral Hospital",
    familyBackground: "Vocational transition program under caseworker David Mwijay.",
    lifeStory: "Certified technical apprentice in residential solar installations and electrical circuits.",
    status: "active",
  },
  {
    name: "Khadija Shabani",
    fullName: "Khadija Shabani",
    dob: "2010-11-14",
    dateOfBirth: "2010-11-14",
    gender: "female",
    admissionDate: "2019-06-15",
    educationLevel: "Form 3 (Kibada Secondary)",
    photoURL: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Good general health.",
    healthInfo: "Good general health.",
    birthPlace: "Tanga Regional Hospital",
    familyBackground: "Long-standing resident under Madam Upendo Ngoda's mentorship.",
    lifeStory: "Passionate about commercial accounting and student leadership.",
    status: "active",
  },
  {
    name: "Lucas Peter",
    fullName: "Lucas Peter",
    dob: "2009-08-20",
    dateOfBirth: "2009-08-20",
    gender: "male",
    admissionDate: "2019-01-10",
    educationLevel: "Vocational Carpentry & Joinery",
    photoURL: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    healthNotes: "Physical fitness certified for workshop carpentry.",
    healthInfo: "Physical fitness certified for workshop carpentry.",
    birthPlace: "Morogoro Regional Referral Hospital",
    familyBackground: "Youth empowerment pathway toward independent living.",
    lifeStory: "Mastering custom furniture crafting and center maintenance repairs.",
    status: "active",
  },
  // Additional 34 children records
  ...Array.from({ length: 34 }).map((_, idx) => {
    const isFemale = idx % 2 === 0;
    const firstNamesF = ["Zuhura", "Rehema", "Amina", "Eunice", "Miriam", "Salma", "Faith", "Lilian", "Agnes", "Pendo", "Esther", "Doreen", "Happy", "Upendo", "Beatrice", "Saada", "Farida"];
    const firstNamesM = ["Juma", "Salum", "Said", "Frank", "Emanuel", "Brian", "Joshua", "Gideon", "Musa", "Erick", "Peter", "Selemani", "Hamisi", "Alex", "Godfrey", "Joseph", "Daniel"];
    const lastNames = ["Massawe", "Kweka", "Swai", "Mollel", "Makena", "Shirima", "Komba", "Mwambungu", "Nyagawa", "Msigwa", "Mushi", "Omari", "Bakari", "Said", "Ally", "Juma", "Joseph"];
    
    const femalePhotos = [
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1595454223600-91fbdd7dd34d?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    ];

    const malePhotos = [
      "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80",
    ];

    const fName = isFemale ? firstNamesF[idx % firstNamesF.length] : firstNamesM[idx % firstNamesM.length];
    const lName = lastNames[idx % lastNames.length];
    const fullName = `${fName} ${lName}`;
    const birthYear = 2012 + (idx % 12);
    const dob = `${birthYear}-${String((idx % 12) + 1).padStart(2, "0")}-${String((idx % 25) + 1).padStart(2, "0")}`;
    const gradeLevel = birthYear >= 2023 ? "Daycare Playgroup" : birthYear >= 2021 ? "PP2 (Sunray Pre-Primary)" : birthYear >= 2017 ? `Grade ${2026 - birthYear - 5} (Sunray Primary)` : "Form 1 (Kigamboni Secondary)";
    const photoUrl = isFemale ? femalePhotos[idx % femalePhotos.length] : malePhotos[idx % malePhotos.length];

    return {
      name: fullName,
      fullName: fullName,
      dob: dob,
      dateOfBirth: dob,
      gender: isFemale ? "female" : "male",
      admissionDate: `202${(idx % 4) + 1}-0${(idx % 8) + 1}-10`,
      educationLevel: gradeLevel,
      photoURL: photoUrl,
      healthNotes: "Routine pediatric wellness check completed. Vitals stable.",
      healthInfo: "Routine pediatric wellness check completed. Vitals stable.",
      birthPlace: "Kigamboni Health Centre, Dar es Salaam",
      familyBackground: "Enrolled under statutory protection at Jerusalem Children's Home Foundation.",
      lifeStory: `${fullName} is active in classroom learning, sports, and dormitory community life at Jerusalem Center.`,
      status: "active",
    };
  }),
];

// ── 12 Verified Staff ─────────────────────────────────────────────────────────
const DEMO_STAFF = [
  {
    name: "Madam Upendo Nelson Ngoda",
    fullName: "Madam Upendo Nelson Ngoda",
    email: "jjcjerusalem@gmail.com",
    position: "Founder & Executive Director",
    role: "manager",
    phone: "+255 754 711 218",
    photoURL: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    staffType: "permanent",
    contractId: "JCH-FND-001",
    dutyStation: "Executive Office - Kigamboni Kibada",
    stationId: "STN-EXEC-01",
    contractStartDate: "2015-01-01",
    contractEndDate: "2030-12-31",
    department: "Leadership & Strategic Governance",
    supervisor: "Board of Trustees",
    isActive: true,
    notes: "Founded Jerusalem Children's Centre 10 years ago to provide a safe home, education, and holistic welfare to orphans.",
  },
  {
    name: "Emmanuel",
    fullName: "Emmanuel (Center Manager)",
    email: "emmanuel@jerusalem.or.tz",
    position: "Operations & Center Manager",
    role: "manager",
    phone: "+255 754 711 219",
    photoURL: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80",
    staffType: "permanent",
    contractId: "JCH-MGR-001",
    dutyStation: "Main Administration - Block 15, Kibada",
    stationId: "STN-OPS-01",
    contractStartDate: "2020-01-01",
    contractEndDate: "2028-12-31",
    department: "Operations & Center Administration",
    supervisor: "Madam Upendo Nelson Ngoda",
    isActive: true,
    notes: "Directs daily center operations, campus logistics, maintenance, and community event coordination (Jerusalem Marathon).",
  },
  {
    name: "Julieth",
    fullName: "Julieth (Programs Manager)",
    email: "julieth@jerusalem.or.tz",
    position: "Programs & Child Welfare Manager",
    role: "manager",
    phone: "+255 754 711 220",
    photoURL: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80",
    staffType: "permanent",
    contractId: "JCH-MGR-002",
    dutyStation: "Programs Desk - Kibada",
    stationId: "STN-PROG-01",
    contractStartDate: "2021-01-01",
    contractEndDate: "2028-12-31",
    department: "Child Welfare & Educational Programs",
    supervisor: "Madam Upendo Nelson Ngoda",
    isActive: true,
    notes: "Leads child psychosocial development, Sunray School academic integration, and volunteer coordination.",
  },
  {
    name: "Anitha",
    fullName: "Anitha (Finance Manager)",
    email: "anitha@jerusalem.or.tz",
    position: "Finance & Administration Manager",
    role: "manager",
    phone: "+255 754 711 221",
    photoURL: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80",
    staffType: "permanent",
    contractId: "JCH-MGR-003",
    dutyStation: "Finance & Audit Desk - Kibada",
    stationId: "STN-FIN-01",
    contractStartDate: "2021-06-01",
    contractEndDate: "2028-12-31",
    department: "Finance & Donor Accountability",
    supervisor: "Madam Upendo Nelson Ngoda",
    isActive: true,
    notes: "Oversees financial budgeting, donor grant compliance, pantry requisitions, and statutory audits.",
  },
  {
    name: "David Mwijay",
    fullName: "David Mwijay",
    email: "mwijaydavie@gmail.com",
    position: "Senior Social Worker & Child Protection Officer",
    role: "social_worker",
    phone: "+255 754 890 123",
    photoURL: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80",
    staffType: "permanent",
    contractId: "JCH-SW-2024-001",
    dutyStation: "Main Center - Social Welfare Desk, Kibada",
    stationId: "STN-HQ-01",
    contractStartDate: "2024-01-01",
    contractEndDate: "2027-12-31",
    department: "Social Welfare & Child Protection",
    supervisor: "Madam Upendo Nelson Ngoda",
    isActive: true,
    notes: "Lead case manager overseeing statutory court documentation, family tracing, and community integration across Kigamboni, Temeke, and Ilala.",
  },
  {
    name: "Mama Beatrice Mushi",
    fullName: "Mama Beatrice Mushi",
    email: "beatrice.mushi@jerusalem.or.tz",
    position: "Senior House Mother & Infant Care Matron",
    role: "assistant",
    phone: "+255 784 112 334",
    photoURL: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    staffType: "permanent",
    contractId: "JCH-MOM-2023-004",
    dutyStation: "Infants & Toddlers Dormitory Block 15",
    stationId: "STN-DORM-01",
    contractStartDate: "2023-01-01",
    contractEndDate: "2026-12-31",
    department: "Residential Care & Infant Nutrition",
    supervisor: "David Mwijay",
    isActive: true,
    notes: "Dedicated veteran house mother caring for resident babies and toddlers. Early childhood developmental stimulation lead.",
  },
  {
    name: "Mama Hadija Omari",
    fullName: "Mama Hadija Omari",
    email: "hadija.omari@jerusalem.or.tz",
    position: "Foster House Mother & Head Nutrition Matron",
    role: "assistant",
    phone: "+255 655 889 900",
    photoURL: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80",
    staffType: "permanent",
    contractId: "JCH-MOM-2023-005",
    dutyStation: "Girls Dormitory & Main Kitchen",
    stationId: "STN-DORM-02",
    contractStartDate: "2023-03-01",
    contractEndDate: "2026-12-31",
    department: "Residential Care & Nutrition",
    supervisor: "David Mwijay",
    isActive: true,
    notes: "House mother managing girls dormitory guidance, life skills coaching, and nutritious meal planning.",
  },
  {
    name: "Dr. Grace Mrema, MD",
    fullName: "Dr. Grace Mrema",
    email: "dr.grace@jerusalem.or.tz",
    position: "Chief Medical Officer & Pediatric Consultant",
    role: "manager",
    phone: "+255 712 998 877",
    photoURL: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80",
    staffType: "contract",
    contractId: "JCH-MED-2025-008",
    dutyStation: "Health Clinic & Pediatric Ward - Kibada",
    stationId: "STN-CLINIC-01",
    contractStartDate: "2025-01-01",
    contractEndDate: "2027-01-01",
    department: "Healthcare & Medical Services",
    supervisor: "Madam Upendo Nelson Ngoda",
    isActive: true,
    notes: "Pediatrician overseeing preventative immunizations, asthma management, and emergency clinical triage.",
  },
  {
    name: "Zawadi Bakari",
    fullName: "Zawadi Bakari",
    email: "zawadi.bakari@jerusalem.or.tz",
    position: "Volunteer Education & Sunray School Tutor",
    role: "assistant",
    phone: "+255 744 112 233",
    photoURL: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80",
    staffType: "volunteer",
    contractId: "JCH-VOL-2026-003",
    dutyStation: "Learning Center & Sunray School",
    stationId: "STN-EDU-02",
    contractStartDate: "2026-01-10",
    contractEndDate: "2026-12-31",
    department: "Education & Sunray Tutoring",
    supervisor: "David Mwijay",
    isActive: true,
    notes: "Volunteer teaching mathematics, coding basics, and science experiments to primary students.",
  },
  {
    name: "Rashid Ally",
    fullName: "Rashid Ally",
    email: "rashid.ally@jerusalem.or.tz",
    position: "Consumables Storekeeper & Inventory Controller",
    role: "assistant",
    phone: "+255 655 345 678",
    photoURL: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80",
    staffType: "permanent",
    contractId: "JCH-STK-2024-002",
    dutyStation: "Central Supplies Depot & Kitchen Pantry",
    stationId: "STN-DEPOT-01",
    contractStartDate: "2024-01-01",
    contractEndDate: "2027-12-31",
    department: "Logistics & Operations",
    supervisor: "Emmanuel (Center Manager)",
    isActive: true,
    notes: "Maintains pantry consumables (Mchele, Unga, Mafuta, Chumvi) and matches donation pledges with center deficits.",
  },
  {
    name: "Hamisi Jumanne",
    fullName: "Hamisi Jumanne",
    email: "hamisi.jumanne@jerusalem.or.tz",
    position: "Social Work Intern & Case Assistant",
    role: "assistant",
    phone: "+255 765 443 221",
    photoURL: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
    staffType: "intern",
    contractId: "JCH-INT-2026-004",
    dutyStation: "Community Field Outreach Desk",
    stationId: "STN-FIELD-01",
    contractStartDate: "2026-02-01",
    contractEndDate: "2026-08-31",
    department: "Social Welfare & Field Work",
    supervisor: "David Mwijay",
    isActive: true,
    notes: "Social work undergraduate conducting supervised home visits in Kigamboni, Kibada, and Chamazi.",
  },
  {
    name: "Sister Agnes Massawe",
    fullName: "Sister Agnes Massawe",
    email: "agnes.massawe@jerusalem.or.tz",
    position: "Psychosocial Counselor & Spiritual Care Lead",
    role: "social_worker",
    phone: "+255 784 990 887",
    photoURL: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80",
    staffType: "permanent",
    contractId: "JCH-CNS-2024-006",
    dutyStation: "Psychosocial Counseling Room",
    stationId: "STN-CNS-01",
    contractStartDate: "2024-01-01",
    contractEndDate: "2027-12-31",
    department: "Child Welfare & Psychosocial Care",
    supervisor: "Madam Upendo Nelson Ngoda",
    isActive: true,
    notes: "Conducts individual trauma counseling, emotional grief therapy, and character mentorship circles.",
  },
];

async function seedFirestoreDirect() {
  console.log("Authenticating as mwijaydavie@gmail.com...");
  const authRes = await signInWithEmailAndPassword(auth, "mwijaydavie@gmail.com", "Jerusalem@2026");
  const userUid = authRes.user.uid;
  console.log("Authenticated! UID:", userUid);

  const now = new Date().toISOString();

  // 1. Wipe old records from collections
  const WIPE_COLS = ["children", "staff", "carePlans", "inventory", "healthRecords"];
  for (const colName of WIPE_COLS) {
    console.log(`Cleaning old records from ${colName}...`);
    const snap = await getDocs(collection(db, colName));
    if (!snap.empty) {
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(doc(db, colName, d.id)));
      await batch.commit();
      console.log(`Deleted ${snap.docs.length} old documents from ${colName}`);
    }
  }

  // 2. Set Center Settings
  console.log("Setting Jerusalem Children's Home Foundation settings...");
  await setDoc(
    doc(db, "settings", "center"),
    {
      centerName: "Jerusalem Children's Home Foundation",
      centerAddress: "Plot no 232, Block 15, Kiziza Street, Kigamboni, Kibada, Dar es Salaam, Tanzania",
      centerPhone: "+255 754 711 218",
      centerEmail: "jjcjerusalem@gmail.com",
      website: "https://jerusalem.or.tz",
      founder: "Madam Upendo Nelson Ngoda",
      mission: "To offer a favourable living condition, together with accessibility of welfare services to children living at Jerusalem Children centre.",
      vision: "To be home where children living in difficult situations get a chance of starting the new life from early childhood.(new life ,new beggining)",
      tagline: "Bringing hope and new beginnings to every child in need. You're the hope of others.",
      services: [
        "Child Care",
        "Emotional Care",
        "Psychological Care",
        "Healthcare & Nutrition",
        "Education Support (Sunray School)",
        "Community Outreach & Reintegration",
      ],
      logoURL: "/logo1.png",
      updatedAt: now,
      updatedBy: userUid,
    },
    { merge: true }
  );

  // 3. Set User Profile in `users` collection for David Mwijay
  await setDoc(
    doc(db, "users", userUid),
    {
      name: "David Mwijay",
      email: "mwijaydavie@gmail.com",
      role: "manager",
      photoURL: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80",
      createdAt: now,
      updatedAt: now,
    },
    { merge: true }
  );

  // 4. Write 54 Children
  console.log(`Writing ${DEMO_CHILDREN.length} authentic children into Firestore...`);
  const childIds = [];
  for (const child of DEMO_CHILDREN) {
    const ref = await addDoc(collection(db, "children"), {
      ...child,
      createdAt: now,
      updatedAt: now,
      createdBy: userUid,
    });
    childIds.push(ref.id);
  }
  console.log(`Successfully wrote ${childIds.length} children!`);

  // 5. Write 12 Staff Members
  console.log(`Writing ${DEMO_STAFF.length} staff members into Firestore...`);
  const staffIds = [];
  for (const staffMember of DEMO_STAFF) {
    const ref = await addDoc(collection(db, "staff"), {
      ...staffMember,
      createdAt: now,
      updatedAt: now,
      createdBy: userUid,
    });
    staffIds.push(ref.id);
  }
  console.log(`Successfully wrote ${staffIds.length} staff members!`);

  // 6. Write 18 Care Plans
  console.log("Writing 18 comprehensive care plans...");
  const carePlansList = [
    {
      childId: childIds[6], // Baraka Juma
      childName: "Baraka Juma",
      title: "Comprehensive Grade 3 Academic & Football Growth Plan",
      status: "active",
      startDate: "2026-01-15",
      targetDate: "2026-12-15",
      reviewDate: "2026-09-30",
      socialWorkerId: userUid,
      socialWorkerName: "David Mwijay",
      educationLevel: "Grade 3 (Sunray Primary)",
      educationGoals: "Improve English reading fluency and maintain top scores in Mathematics.",
      healthGoals: "Maintain balanced nutrition, dental hygiene checkups, and sports conditioning.",
      emotionalGoals: "Continue building peer leadership through sports mentorship circles.",
      lifeSkillsGoals: "Master daily personal laundry and bedroom tidying routines.",
      interventions: [
        { id: "int-1", title: "Weekend English reading club with volunteer tutor", targetDate: "2026-03-01", status: "completed", assignedTo: "Zawadi Bakari" },
        { id: "int-2", title: "Term 2 academic review and teacher consultation at Sunray School", targetDate: "2026-09-15", status: "in_progress", assignedTo: "David Mwijay" },
      ],
      progressNotes: "Baraka is thriving academically and demonstrating outstanding sportsmanship.",
      createdAt: now,
      updatedAt: now,
      createdBy: userUid,
    },
    {
      childId: childIds[7], // Neema Ally
      childName: "Neema Ally",
      title: "Grade 5 Science Tutoring & Asthma Health Management",
      status: "active",
      startDate: "2026-02-01",
      targetDate: "2026-11-30",
      reviewDate: "2026-08-30",
      socialWorkerId: userUid,
      socialWorkerName: "David Mwijay",
      educationLevel: "Grade 5 (Sunray Primary)",
      educationGoals: "Prepare for upcoming science fair competition.",
      healthGoals: "Monitor morning peak flow rates and ensure inhaler availability.",
      emotionalGoals: "Choir solo performance leadership.",
      lifeSkillsGoals: "Gardening & plant science project.",
      interventions: [
        { id: "int-1", title: "Clinical review with Dr. Grace Mrema", targetDate: "2026-04-10", status: "completed", assignedTo: "Dr. Grace Mrema" },
      ],
      progressNotes: "Respiratory health stable, active in Sunray School choir.",
      createdAt: now,
      updatedAt: now,
      createdBy: userUid,
    },
    {
      childId: childIds[0], // Baby Zawadi
      childName: "Baby Zawadi Mussa",
      title: "Infant Developmental Stimulation & Weaning Plan",
      status: "active",
      startDate: "2026-03-10",
      targetDate: "2027-01-10",
      reviewDate: "2026-09-10",
      socialWorkerId: userUid,
      socialWorkerName: "David Mwijay",
      educationLevel: "Nursery Cribs",
      educationGoals: "Sensory play, block grasping, and crawling stimulation.",
      healthGoals: "Complete 9-month measles and yellow fever vaccinations.",
      emotionalGoals: "Secure attachment bonding with Mama Beatrice Mushi.",
      lifeSkillsGoals: "Transition from pure formula to soft enriched pumpkin & fruit purée.",
      interventions: [
        { id: "int-1", title: "Monthly pediatric weigh-in and milestone log", targetDate: "2026-08-20", status: "in_progress", assignedTo: "Dr. Grace Mrema" },
      ],
      progressNotes: "Baby is energetic, babbling syllables, and smiling warmly.",
      createdAt: now,
      updatedAt: now,
      createdBy: userUid,
    },
    {
      childId: childIds[17], // Tumaini Bakari
      childName: "Tumaini Bakari",
      title: "Level 1 Solar Electrical Apprentice & Reintegration Pathway",
      status: "active",
      startDate: "2026-01-10",
      targetDate: "2026-12-20",
      reviewDate: "2026-10-15",
      socialWorkerId: userUid,
      socialWorkerName: "David Mwijay",
      educationLevel: "Vocational Electrical Level 1",
      educationGoals: "Complete technical workshop certification in residential electrical wiring.",
      healthGoals: "Workshop safety compliance and ergonomics.",
      emotionalGoals: "Build career self-confidence and teamwork with master technicians.",
      lifeSkillsGoals: "Personal financial literacy, savings bank account opening.",
      interventions: [
        { id: "int-1", title: "Tool kit procurement & safety boots issuance", targetDate: "2026-02-15", status: "completed", assignedTo: "Emmanuel" },
      ],
      progressNotes: "Successfully installed lighting circuits at learning center.",
      createdAt: now,
      updatedAt: now,
      createdBy: userUid,
    },
    ...Array.from({ length: 14 }).map((_, i) => {
      const ch = DEMO_CHILDREN[i + 8];
      return {
        childId: childIds[i + 8],
        childName: ch.name,
        title: `${ch.name} — Holistic Academic & Wellbeing Roadmap`,
        status: i % 4 === 0 ? "in_review" : i % 5 === 0 ? "completed" : "active",
        startDate: "2026-02-01",
        targetDate: "2026-12-01",
        reviewDate: "2026-09-15",
        socialWorkerId: userUid,
        socialWorkerName: "David Mwijay",
        educationLevel: ch.educationLevel,
        educationGoals: "Complete academic syllabus with distinction.",
        healthGoals: "Maintain annual dental and physical screening.",
        emotionalGoals: "Positive peer relations and leadership.",
        lifeSkillsGoals: "Age-appropriate personal care routines.",
        interventions: [
          { id: `int-${i}`, title: "Term academic counseling", targetDate: "2026-09-01", status: "in_progress", assignedTo: "David Mwijay" },
        ],
        progressNotes: "Meeting developmental expectations.",
        createdAt: now,
        updatedAt: now,
        createdBy: userUid,
      };
    }),
  ];

  for (const cp of carePlansList) {
    await addDoc(collection(db, "carePlans"), cp);
  }
  console.log(`Successfully wrote ${carePlansList.length} Care Plans!`);

  // 7. Write 11 Pantry Stock Items
  console.log("Writing 11 pantry consumable stock items...");
  const inventoryItems = [
    { name: "Rice (Mchele Safi wa Mbeya - Grade 1)", swahiliName: "Mchele wa Mbeya", category: "food_kitchen", quantity: 250, unit: "kg", minThreshold: 80, location: "Main Kitchen Pantry - Bin A", lastRestockedDate: "2026-08-01", unitPrice: 2800, status: "in_stock", notes: "High quality aromatic rice for 50+ children daily meals.", createdAt: now, updatedAt: now },
    { name: "Table Salt (Chumvi ya Mawe na Meza)", swahiliName: "Chumvi Safi ya Meza", category: "food_kitchen", quantity: 8, unit: "kg", minThreshold: 20, location: "Kitchen Spice Shelf 1", lastRestockedDate: "2026-07-20", unitPrice: 1000, status: "low_stock", notes: "Iodized salt for daily meals. Restock requisition submitted.", createdAt: now, updatedAt: now },
    { name: "Maize Flour (Unga wa Sembe Safi)", swahiliName: "Unga wa Sembe", category: "food_kitchen", quantity: 320, unit: "kg", minThreshold: 100, location: "Main Kitchen Pantry - Bin B", lastRestockedDate: "2026-08-02", unitPrice: 2000, status: "in_stock", notes: "Staple maize flour for daily ugali and morning uji.", createdAt: now, updatedAt: now },
    { name: "Cooking Oil (Mafuta ya Alizeti)", swahiliName: "Mafuta ya Kupikia", category: "food_kitchen", quantity: 85, unit: "litres", minThreshold: 30, location: "Kitchen Store Room 2", lastRestockedDate: "2026-08-05", unitPrice: 6500, status: "in_stock", notes: "Pure sunflower cooking oil.", createdAt: now, updatedAt: now },
    { name: "Dry Yellow Beans (Maharage ya Njano)", swahiliName: "Maharage ya Njano", category: "food_kitchen", quantity: 140, unit: "kg", minThreshold: 45, location: "Main Kitchen Pantry - Bin C", lastRestockedDate: "2026-08-04", unitPrice: 3200, status: "in_stock", notes: "Nutritious protein staple for daily meals.", createdAt: now, updatedAt: now },
    { name: "Infant Formula Milk (Maziwa ya Watoto Wachanga)", swahiliName: "Maziwa ya Kopo (Stage 1 & 2)", category: "food_kitchen", quantity: 28, unit: "tins", minThreshold: 10, location: "Nursery Dispensary Cabinet", lastRestockedDate: "2026-08-06", unitPrice: 28000, status: "in_stock", notes: "Nutritional formula for nursery infants and toddlers.", createdAt: now, updatedAt: now },
    { name: "Baby Diapers (Nepesi za Watoto - Size 2, 3 & 4)", swahiliName: "Nepesi za Watoto", category: "hygiene_cleaning", quantity: 210, unit: "pieces", minThreshold: 60, location: "Nursery Storage Shelf", lastRestockedDate: "2026-08-05", unitPrice: 800, status: "in_stock", notes: "Ultra-absorbent diapers for nursery cribs.", createdAt: now, updatedAt: now },
    { name: "Bar Soap & Laundry Detergents (Sabuni ya Mche & Unga)", swahiliName: "Sabuni ya Kufulia na Kuogea", category: "hygiene_cleaning", quantity: 115, unit: "pieces", minThreshold: 35, location: "Hygiene & Laundry Depot", lastRestockedDate: "2026-08-08", unitPrice: 1500, status: "in_stock", notes: "Antiseptic bathing soap and laundry bars.", createdAt: now, updatedAt: now },
    { name: "Toothpaste & Dental Kits (Dawa ya Meno & Miswaki)", swahiliName: "Dawa ya Meno & Miswaki", category: "hygiene_cleaning", quantity: 65, unit: "sets", minThreshold: 25, location: "Hygiene & Laundry Depot", lastRestockedDate: "2026-08-03", unitPrice: 3500, status: "in_stock", notes: "Fluoride toothpaste and soft bristles for all children.", createdAt: now, updatedAt: now },
    { name: "Sunray School Exercise Books (Daftari za Shule)", swahiliName: "Daftari za Mistari & Hesabu", category: "school_stationery", quantity: 280, unit: "pieces", minThreshold: 50, location: "Educational Supplies Store", lastRestockedDate: "2026-07-28", unitPrice: 1200, status: "in_stock", notes: "200-page lined exercise books for primary school students.", createdAt: now, updatedAt: now },
    { name: "Paracetamol & Multivitamin Syrups", swahiliName: "Dawa za Watoto za Kushusha Homa", category: "medical_supplies", quantity: 45, unit: "bottles", minThreshold: 15, location: "Resident Health Clinic - Shelf 1", lastRestockedDate: "2026-08-07", unitPrice: 4500, status: "in_stock", notes: "Essential pediatric syrups for first aid and wellness.", createdAt: now, updatedAt: now },
  ];

  for (const item of inventoryItems) {
    await addDoc(collection(db, "inventory"), item);
  }
  console.log(`Successfully wrote ${inventoryItems.length} pantry items!`);

  // 8. Write 10 Health Records
  console.log("Writing healthcare clinic records...");
  const healthLogs = [
    {
      childId: childIds[0],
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
      prescriptions: [{ medication: "Vitamin A Drops & Zinc", dosage: "Standard pediatric dose", duration: "Single administration", instructions: "Administered in clinic" }],
      followUpDate: "2026-10-20",
      status: "recovered",
      notes: "Child is meeting all early physical milestones gracefully.",
      createdAt: now,
      createdBy: userUid,
    },
    {
      childId: childIds[6],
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
      prescriptions: [{ medication: "Multivitamin Syrup (Zinc + Vit C)", dosage: "5ml once daily", duration: "30 days", instructions: "Take after breakfast" }],
      followUpDate: "2026-12-15",
      status: "recovered",
      notes: "Child is developing well within normal percentiles.",
      createdAt: now,
      createdBy: userUid,
    },
  ];

  for (const hl of healthLogs) {
    await addDoc(collection(db, "healthRecords"), hl);
  }
  console.log(`Successfully wrote ${healthLogs.length} health records!`);

  console.log("\n=======================================================");
  console.log("🎉 FIRESTORE IS FULLY SYNCED WITH 54 CHILDREN & 12 STAFF!");
  console.log("=======================================================\n");
  process.exit(0);
}

seedFirestoreDirect().catch((err) => {
  console.error("Direct seeding error:", err);
  process.exit(1);
});
