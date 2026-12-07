export interface DocListItem {
  label?: string;
  text: string;
}

export type DocBlock =
  | {
      type: "paragraph";
      text: string;
    }
  | {
      type: "callout";
      variant: "info" | "tip" | "warning" | "important";
      title: string;
      body: string;
    }
  | {
      type: "list";
      ordered?: boolean;
      items: DocListItem[];
    }
  | {
      type: "table";
      headers: string[];
      rows: string[][];
    }
  | {
      type: "cards";
      cards: {
        tag?: string;
        title: string;
        description: string;
        href: string;
      }[];
    };

export interface DocSection {
  id: string;
  heading: string;
  blocks: DocBlock[];
}

export interface DocArticle {
  slug: string;
  chapterId: string;
  chapterTitle: string;
  title: string;
  shortTitle: string;
  summary: string;
  readTime: string;
  badge?: string;
  sections: DocSection[];
}

export interface DocChapter {
  id: string;
  title: string;
  description: string;
}

export const DOC_CHAPTERS: DocChapter[] = [
  {
    id: "governance",
    title: "1. Welcome & NSUE Governance",
    description: "How the Nigerian Students' Union in Egypt is structured and operated.",
  },
  {
    id: "admissions",
    title: "2. Applying to University",
    description: "Step-by-step admissions, Wafedeen portal, and document legalization.",
  },
  {
    id: "universities",
    title: "3. Universities in Egypt",
    description: "Detailed guides for Ain Shams, Cairo, Alexandria, Al-Azhar, and all Egyptian universities.",
  },
  {
    id: "embassy-residency",
    title: "4. Embassy & Legal Residency",
    description: "Nigerian Embassy in Cairo, consular services, student visas, and Iqama.",
  },
  {
    id: "housing-living",
    title: "5. Housing & Living in Egypt",
    description: "Where to rent a house, neighborhoods, contracts, SIM cards, and transport.",
  },
  {
    id: "safety",
    title: "6. Health, Safety & Emergencies",
    description: "Hospitals, emergency numbers, and NSUE welfare escalation.",
  },
];

export const DOC_ARTICLES: DocArticle[] = [
  // =========================================================================
  // CHAPTER 1: WELCOME & NSUE GOVERNANCE
  // =========================================================================
  {
    slug: "overview",
    chapterId: "governance",
    chapterTitle: "1. Welcome & NSUE Governance",
    title: "Welcome to the NSUE Handbook & Documentation",
    shortTitle: "Overview & Quick Start",
    summary:
      "The complete reference manual for Nigerian students in Egypt — covering university admissions, campus guides, the Nigerian Embassy, housing, residency, and NSUE administration.",
    readTime: "3 min read",
    badge: "START HERE",
    sections: [
      {
        id: "what-this-is",
        heading: "What this documentation covers",
        blocks: [
          {
            type: "paragraph",
            text: "This handbook is the official reference dictionary for the Nigerian Students' Union in Egypt (NSUE). Whether you are a prospective student preparing documents in Nigeria, a fresher landing in Cairo for the first time, or an executive officer running union operations, every core process is documented here in clear chapters.",
          },
          {
            type: "callout",
            variant: "tip",
            title: "Use the sidebar or search bar",
            body: "On desktop, browse chapters in the left sidebar or jump between headings on the right. On mobile, tap the Chapters menu at the top to search or switch guides.",
          },
        ],
      },
      {
        id: "quick-jump",
        heading: "Essential guides by topic",
        blocks: [
          {
            type: "cards",
            cards: [
              {
                tag: "ADMISSIONS",
                title: "How to Apply for University in Egypt",
                description:
                  "Wafedeen portal registration, WAEC/NECO attestation, Embassy legalization, and enrollment.",
                href: "/help/how-to-apply-for-university",
              },
              {
                tag: "CAMPUS GUIDE",
                title: "Ain Shams University (ASU)",
                description:
                  "Abbassia & medical campuses, faculties, metro stations, Wafedeen office, and nearby housing.",
                href: "/help/ain-shams-university",
              },
              {
                tag: "CONSULAR",
                title: "Nigerian Embassy in Cairo",
                description:
                  "Zamalek location, passport renewal, Emergency Travel Certificate, and student registration.",
                href: "/help/nigerian-embassy-cairo",
              },
              {
                tag: "HOUSING",
                title: "Where & How to Get a House",
                description:
                  "Best student neighborhoods, rental contracts (Aqd Igar), deposits, and avoiding scams.",
                href: "/help/finding-housing-in-egypt",
              },
              {
                tag: "DIRECTORY",
                title: "All Universities in Egypt",
                description:
                  "Public, national, and private universities across Cairo, Alexandria, and regional governorates.",
                href: "/help/all-universities-in-egypt",
              },
              {
                tag: "GOVERNANCE",
                title: "NSUE Executive Council & Operations",
                description:
                  "The 9 elected offices, Engine A & B workflows, and student welfare confidentiality.",
                href: "/help/about-nsue-governance",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "about-nsue-governance",
    chapterId: "governance",
    chapterTitle: "1. Welcome & NSUE Governance",
    title: "NSUE Governance & Executive Council",
    shortTitle: "Executive Council (9 Offices)",
    summary:
      "How the Nigerian Students' Union in Egypt is governed, the nine elected executive offices, and portfolio accountability.",
    readTime: "5 min read",
    badge: "GOVERNANCE",
    sections: [
      {
        id: "mandate",
        heading: "Our mandate and community",
        blocks: [
          {
            type: "paragraph",
            text: "The Nigerian Students' Union in Egypt (NSUE) represents Nigerian students across Egyptian universities. Our core philosophy is simple: build a union that works every day, not just on event days.",
          },
          {
            type: "paragraph",
            text: "While major programmes like orientation, sports cups, and summits bring the community together, the union's primary strength is reliable daily student support, accurate information, institutional liaison, and documented continuity.",
          },
        ],
      },
      {
        id: "nine-offices",
        heading: "The 9 elected executive offices",
        blocks: [
          {
            type: "table",
            headers: ["Office", "Core Portfolio & Responsibilities"],
            rows: [
              [
                "President",
                "Overall leadership, external representation, presiding over Executive Council meetings, and constitutional oversight.",
              ],
              [
                "Vice President",
                "Supports the President, oversees special committees, and steps in when the President is unavailable.",
              ],
              [
                "General Secretary",
                "Secretariat administration, official correspondence, records, minutes, task coordination, and digital workspace administration.",
              ],
              [
                "Education Secretary",
                "Academic guidance, university admissions support, faculty liaison, tutorials, and educational resources.",
              ],
              [
                "Financial Secretary",
                "Union financial ledgers, dues/donations tracking, budgets, receipts, and financial transparency reporting.",
              ],
              [
                "International Affairs Secretary",
                "Liaison with the Nigerian Embassy in Cairo, Egyptian institutions, and international student bodies.",
              ],
              [
                "Women Affairs Secretary",
                "Female student welfare, dedicated support channels, safety advocacy, and community programmes.",
              ],
              [
                "Social Secretary",
                "Cultural events, student integration, freshers' welcome, and social engagement activities.",
              ],
              [
                "Public Relations Officer (PRO)",
                "Official communications, announcements, public portal updates, news, and media management.",
              ],
            ],
          },
        ],
      },
      {
        id: "chapter-coordinators",
        heading: "University chapters & coordinators",
        blocks: [
          {
            type: "paragraph",
            text: "Because Nigerian students are spread across Cairo, Giza, Alexandria, Mansoura, Assiut, Zagazig, Tanta, and other governorates, NSUE works alongside campus-level coordinators and university representatives to resolve local housing, registration, and welfare issues quickly.",
          },
        ],
      },
    ],
  },
  {
    slug: "how-nsue-operates",
    chapterId: "governance",
    chapterTitle: "1. Welcome & NSUE Governance",
    title: "Two Engines of the Union & Handover",
    shortTitle: "Operations & Handover",
    summary:
      "How NSUE balances continuous daily student support (Engine A) with periodic programmes (Engine B), while protecting student confidentiality.",
    readTime: "4 min read",
    badge: "OPERATIONS",
    sections: [
      {
        id: "two-engines",
        heading: "Engine A vs. Engine B",
        blocks: [
          {
            type: "list",
            items: [
              {
                label: "Engine A — Continuous Daily Operations",
                text: "Receiving student enquiries and complaints, directing students to the right offices, following up unresolved issues, maintaining financial and administrative records, and updating university directories.",
              },
              {
                label: "Engine B — Periodic Programmes",
                text: "Planning and delivering orientation sessions, academic summits, cultural showcases, and sports competitions with clear budgets, timelines, and post-event reports.",
              },
            ],
          },
        ],
      },
      {
        id: "confidentiality",
        heading: "Confidentiality & welfare protocol",
        blocks: [
          {
            type: "callout",
            variant: "important",
            title: "Strict privacy for student cases",
            body: "Student welfare cases, medical emergencies, disciplinary matters, and detailed financial ledgers are strictly isolated inside restricted executive spaces. Sensitive personal documents are never published on public pages.",
          },
        ],
      },
      {
        id: "institutional-memory",
        heading: "Institutional memory & handover",
        blocks: [
          {
            type: "paragraph",
            text: "All union records, university mappings, contact directories, meeting minutes, and approved resolutions belong to NSUE as an institution — never to a single individual's personal phone or private drive. Incoming administrations inherit a complete operational baseline from day one.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 2: APPLYING TO UNIVERSITY IN EGYPT
  // =========================================================================
  {
    slug: "how-to-apply-for-university",
    chapterId: "admissions",
    chapterTitle: "2. Applying to University",
    title: "How to Apply for University in Egypt",
    shortTitle: "University Application Guide",
    summary:
      "Complete step-by-step roadmap for Nigerian students applying to Egyptian public, national, or private universities — from WAEC attestation to campus enrollment.",
    readTime: "8 min read",
    badge: "ADMISSIONS",
    sections: [
      {
        id: "overview-pathways",
        heading: "Understanding the two application routes",
        blocks: [
          {
            type: "paragraph",
            text: "International students applying to Egyptian universities generally follow one of two routes depending on the institution type:",
          },
          {
            type: "list",
            items: [
              {
                label: "Public & National Universities (Wafedeen / Study in Egypt)",
                text: "Admissions for international students to public universities (like Ain Shams, Cairo, Alexandria, Mansoura, Assiut) are processed centrally through Egypt's official Study in Egypt (Wafedeen) platform at admission.study-in-egypt.gov.eg.",
              },
              {
                label: "Private & International Branch Universities",
                text: "Private universities (e.g., BUE, GUC, AUC, MSA, Nile University) accept direct online applications through their own admissions portals, though final degree equivalency and residency still follow Egyptian Ministry of Higher Education rules.",
              },
            ],
          },
          {
            type: "callout",
            variant: "warning",
            title: "Avoid unauthorized agents",
            body: "Always verify tuition fees and admission status directly on the official Study in Egypt portal or the university's official website. Never send passport originals or large fees to unverified individuals claiming guaranteed admission.",
          },
        ],
      },
      {
        id: "step-by-step",
        heading: "Step-by-step application process",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              {
                label: "Step 1: Confirm eligibility & subject requirements",
                text: "Check that your WAEC, NECO, or NABTEB results meet the faculty's minimum grade and subject combination (e.g., Medicine/Dentistry/Pharmacy require strong science subjects; Engineering requires Physics, Chemistry, and Mathematics).",
              },
              {
                label: "Step 2: Authenticate & legalize your documents in Nigeria",
                text: "Before leaving Nigeria, your secondary school certificate, transcript/statement of result, and birth certificate must be authenticated at the Federal Ministry of Education, Federal Ministry of Foreign Affairs (Abuja), and legalized by the Embassy of Egypt in Abuja.",
              },
              {
                label: "Step 3: Apply on the Study in Egypt (Wafedeen) portal",
                text: "Create an account on admission.study-in-egypt.gov.eg, select your preferred universities and faculties in priority order, upload clear scans of your passport and certificates, and pay the official portal application/processing fee.",
              },
              {
                label: "Step 4: Receive initial Nomination / Acceptance Letter",
                text: "Once approved by the Central Administration for International Students (Wafedeen), you receive an initial nomination/acceptance notice specifying your university and faculty.",
              },
              {
                label: "Step 5: Apply for an Egyptian Student Entry Visa",
                text: "Use your acceptance/nomination letter and legalized documents to apply for an entry visa at the Egyptian Embassy in Abuja (or follow the visa instructions issued on your portal).",
              },
              {
                label: "Step 6: Arrive in Egypt & complete physical file submission",
                text: "Report to your university's International Students (Wafedeen) Office with your original legalized documents, passport, medical clearance, and photos to pay tuition and receive your official enrollment letter (Qayd) for residency.",
              },
            ],
          },
        ],
      },
      {
        id: "al-azhar-note",
        heading: "Special note for Al-Azhar University",
        blocks: [
          {
            type: "paragraph",
            text: "Al-Azhar University has its own international admissions channel and often requires placement testing or Arabic language preparation (Ma'had / Islamic Missions) for students who did not graduate from recognized Arabic-medium secondary schools. Contact the NSUE Education Secretary before applying to Al-Azhar.",
          },
        ],
      },
    ],
  },
  {
    slug: "required-documents-and-attestation",
    chapterId: "admissions",
    chapterTitle: "2. Applying to University",
    title: "Required Documents & Attestation Checklist",
    shortTitle: "Documents & Attestation",
    summary:
      "Every document Nigerian students need to prepare, translate, and legalize before traveling to Egypt.",
    readTime: "4 min read",
    badge: "CHECKLIST",
    sections: [
      {
        id: "document-list",
        heading: "Core document checklist",
        blocks: [
          {
            type: "table",
            headers: ["Document", "Requirements & Notes"],
            rows: [
              [
                "International Passport",
                "Valid for at least 1–2 years beyond arrival. Carry multiple clear colour photocopies.",
              ],
              [
                "WAEC / NECO / NABTEB Certificate",
                "Original certificate (or official statement/result verification if newly released) + scratch card / verification details if needed.",
              ],
              [
                "Academic Transcripts (Postgraduate/Transfer)",
                "Official sealed transcripts and degree certificate for Masters/PhD or credit-transfer applicants.",
              ],
              [
                "Birth Certificate / Age Declaration",
                "National Population Commission (NPC) birth certificate, properly attested.",
              ],
              [
                "Medical & HIV/Hepatitis Clearance",
                "Often required during Egyptian residency or university medical screening (some tests are re-done in Egypt at designated labs).",
              ],
              [
                "Passport Photographs",
                "Bring at least 12–16 recent passport photos on a plain white background.",
              ],
            ],
          },
        ],
      },
      {
        id: "stamping-order",
        heading: "Correct attestation sequence in Nigeria",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              {
                label: "Federal Ministry of Education (Abuja)",
                text: "Authenticates academic certificates (WAEC/NECO/degree).",
              },
              {
                label: "Federal Ministry of Foreign Affairs (Abuja)",
                text: "Certifies the Ministry of Education stamp and civil documents (e.g., birth certificate).",
              },
              {
                label: "Embassy of the Arab Republic of Egypt (Abuja)",
                text: "Legalizes the Foreign Affairs stamp so Egyptian universities and immigration authorities recognize the documents.",
              },
            ],
          },
          {
            type: "callout",
            variant: "info",
            title: "Arabic translation",
            body: "Documents in English frequently require certified Arabic translation in Egypt (or via an approved translator) before final submission to university registrars or the Immigration Directorate.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 3: UNIVERSITIES IN EGYPT
  // =========================================================================
  {
    slug: "all-universities-in-egypt",
    chapterId: "universities",
    chapterTitle: "3. Universities in Egypt",
    title: "All Major Universities in Egypt (Directory)",
    shortTitle: "All Universities Directory",
    summary:
      "Comprehensive directory of Egyptian public, national (Ahliya), and private universities, their cities, and popular faculties for Nigerian students.",
    readTime: "7 min read",
    badge: "DIRECTORY",
    sections: [
      {
        id: "public-universities",
        heading: "Major Public (Government) Universities",
        blocks: [
          {
            type: "paragraph",
            text: "Public universities are the most common choice for Nigerian students because of their global recognition, strong medical and engineering faculties, and structured international student tuition.",
          },
          {
            type: "table",
            headers: ["University", "City / Governorate", "Notable Faculties & Notes"],
            rows: [
              [
                "Ain Shams University (ASU)",
                "Cairo (Abbassia)",
                "Medicine, Engineering, Commerce, Science, Computer & Information Sciences, Al-Alsun (Languages). Huge Nigerian student presence.",
              ],
              [
                "Cairo University",
                "Giza (Greater Cairo)",
                "Kasr Al-Ainy Medicine, Engineering, Economics & Political Science, Pharmacy, Law, Science.",
              ],
              [
                "Alexandria University",
                "Alexandria",
                "Medicine, Engineering, Pharmacy, Agriculture, Commerce. Coastal city with lower living costs than parts of Cairo.",
              ],
              [
                "Al-Azhar University",
                "Cairo & Regional Campuses",
                "Islamic Studies, Arabic, Medicine, Engineering, Pharmacy, Commerce. Dedicated international student system.",
              ],
              [
                "Mansoura University",
                "Mansoura (Dakahlia)",
                "Renowned for Medicine, Nephrology/Urology, Dentistry, Pharmacy, and Engineering.",
              ],
              [
                "Assiut University",
                "Assiut (Upper Egypt)",
                "Medicine, Engineering, Science, Pharmacy. Affordable housing and strong academic focus.",
              ],
              [
                "Zagazig University",
                "Zagazig (Sharqia)",
                "Medicine, Veterinary Medicine, Engineering, Commerce.",
              ],
              [
                "Tanta University",
                "Tanta (Gharbia)",
                "Medicine, Dentistry, Pharmacy, Engineering, Science.",
              ],
              [
                "Helwan University",
                "Helwan (Cairo)",
                "Engineering (Matariya & Helwan), Fine Arts, Applied Arts, Tourism, Commerce.",
              ],
              [
                "Suez Canal University",
                "Ismailia",
                "Medicine, Engineering, Petroleum & Mining (Suez), Science.",
              ],
              [
                "Benha University",
                "Benha (Qalyubia)",
                "Medicine, Engineering (Shoubra & Benha), Computers & AI.",
              ],
              [
                "Minia University",
                "Minia",
                "Medicine, Dentistry, Engineering, Arts.",
              ],
              [
                "Beni-Suef University",
                "Beni-Suef",
                "Medicine, Pharmacy, Engineering, Postgraduate Studies.",
              ],
              [
                "Menoufia University",
                "Shibin El Kom",
                "Medicine, Electronic Engineering (Menouf), Computers.",
              ],
              [
                "Fayoum University",
                "Fayoum",
                "Medicine, Engineering, Tourism & Hotels, Computers.",
              ],
              [
                "Kafrelsheikh University",
                "Kafrelsheikh",
                "Medicine, Physiotherapy, Fisheries, Engineering.",
              ],
            ],
          },
        ],
      },
      {
        id: "private-national",
        heading: "National (Ahliya), Private & International Universities",
        blocks: [
          {
            type: "paragraph",
            text: "Egypt also hosts modern national (Ahliya) and private/international universities with English-medium instruction and smaller class sizes:",
          },
          {
            type: "table",
            headers: ["University", "Location", "Profile"],
            rows: [
              [
                "The British University in Egypt (BUE)",
                "El Shorouk City (Cairo)",
                "UK-partnered degree programmes in Engineering, Business, Pharmacy, Dentistry, Nursing.",
              ],
              [
                "German University in Cairo (GUC)",
                "New Cairo",
                "Engineering, Pharmacy, Applied Sciences, Management.",
              ],
              [
                "The American University in Cairo (AUC)",
                "New Cairo",
                "US-accredited liberal arts, Business, Engineering, Public Policy.",
              ],
              [
                "Nile University (NU)",
                "Sheikh Zayed (Giza)",
                "Research-focused National university: Engineering, IT/CS, Business, Biotechnology.",
              ],
              [
                "MSA University",
                "6th of October City",
                "UK-validated degrees in Dentistry, Pharmacy, Engineering, CS, Management.",
              ],
              [
                "AASTMT (Arab Academy)",
                "Alexandria & Cairo",
                "Maritime Transport, Engineering, Computing, Business.",
              ],
              [
                "Galala / King Salman / New Mansoura",
                "Suez / Sinai / New Mansoura",
                "Newer Egyptian National (Ahliya) universities offering modern campus facilities.",
              ],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "ain-shams-university",
    chapterId: "universities",
    chapterTitle: "3. Universities in Egypt",
    title: "Ain Shams University (ASU) — Complete Guide",
    shortTitle: "Ain Shams University",
    summary:
      "Everything Nigerian students need to know about Ain Shams University: campuses in Abbassia, faculties, metro access, Wafedeen office, and nearby housing.",
    readTime: "6 min read",
    badge: "UNIVERSITY GUIDE",
    sections: [
      {
        id: "asu-overview",
        heading: "Campus location & overview",
        blocks: [
          {
            type: "paragraph",
            text: "Ain Shams University (ASU) is one of Egypt's largest and oldest public universities, located centrally in the Abbassia district of Cairo (Main Campus on El-Khalifa El-Maamoun Street, Abbassia). It hosts a large, active Nigerian student community across medical, engineering, and humanities faculties.",
          },
          {
            type: "callout",
            variant: "tip",
            title: "Easy Cairo Metro access",
            body: "Ain Shams is directly served by Cairo Metro Line 3 (the green line): use Abbassia Station for the Main Campus, Commerce, Science, Arts, Al-Alsun, and Computer Science, or El-Demerdash Station for the Faculty of Medicine and El-Demerdash Teaching Hospital.",
          },
        ],
      },
      {
        id: "asu-faculties",
        heading: "Key faculties & campuses",
        blocks: [
          {
            type: "table",
            headers: ["Faculty", "Location / Campus", "Notes for International Students"],
            rows: [
              [
                "Faculty of Medicine",
                "Abbassia (near El-Demerdash Hospital)",
                "Offers English-medium medical track (EMP) and mainstream programmes. High Nigerian enrollment.",
              ],
              [
                "Faculty of Engineering",
                "Abdo Pasha / Abbassia",
                "Credit-hour international programmes (English) and mainstream departments.",
              ],
              [
                "Faculty of Computer & Information Sciences",
                "Main Campus, Abbassia",
                "Software Engineering, Bioinformatics, AI, and Computer Science tracks.",
              ],
              [
                "Faculty of Commerce / Business",
                "Main Campus, Abbassia",
                "Includes English Section and Credit-Hour programmes.",
              ],
              [
                "Faculty of Pharmacy & Dentistry",
                "Abbassia Medical Complex",
                "Clinical and mainstream tracks; check credit-hour fees annually.",
              ],
              [
                "Faculty of Al-Alsun (Languages) & Arts",
                "Main Campus, Abbassia",
                "Popular for Arabic, English, Translation, and Humanities.",
              ],
            ],
          },
        ],
      },
      {
        id: "asu-enrollment",
        heading: "International Students (Wafedeen) enrollment steps",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              {
                label: "1. Report to the ASU International Students Office",
                text: "Visit the Central Administration for International Students (Wafedeen) on the Main Campus with your Study in Egypt nomination letter and legalized original certificates.",
              },
              {
                label: "2. Faculty file & medical check",
                text: "Your faculty's Student Affairs (Shoon El-Tolab) opens your file and directs you to the university medical unit for routine screening.",
              },
              {
                label: "3. Tuition payment & University ID",
                text: "Pay the prescribed international tuition (usually via designated bank / Fawry / university treasury) and obtain your student ID (Karneh) and stamped Qayd (Enrollment Letter) for residency.",
              },
            ],
          },
        ],
      },
      {
        id: "asu-housing",
        heading: "Best housing areas near Ain Shams",
        blocks: [
          {
            type: "list",
            items: [
              {
                label: "Abbassia & El-Wayli",
                text: "Walking distance or 1 metro stop from campus; older buildings, very convenient for early 8:00 AM medical/engineering lectures.",
              },
              {
                label: "Hadayek El-Kobba & Mansheya El-Bakry",
                text: "10–15 minutes away by metro or microbus; quieter residential streets with moderate rent.",
              },
              {
                label: "Nasr City (Madinet Nasr)",
                text: "15–25 minutes away; very popular with Nigerian students, plenty of shared apartments, mosques, churches, and African food stores.",
              },
              {
                label: "Heliopolis (Masr El-Gedida)",
                text: "Adjacent to Abbassia via Metro Line 3; higher rent, cleaner modern apartments.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "cairo-and-alexandria-universities",
    chapterId: "universities",
    chapterTitle: "3. Universities in Egypt",
    title: "Cairo University & Alexandria University",
    shortTitle: "Cairo & Alexandria",
    summary:
      "Campus layout, medical and engineering tracks, and student neighborhoods for Cairo University (Giza) and Alexandria University.",
    readTime: "4 min read",
    badge: "UNIVERSITY GUIDE",
    sections: [
      {
        id: "cairo-university",
        heading: "Cairo University (Giza)",
        blocks: [
          {
            type: "paragraph",
            text: "Located in Giza across the Nile from central Cairo, Cairo University is served by Metro Line 2 (Cairo University Station). Its Faculty of Medicine (Kasr Al-Ainy) is located in El-Manial / Garden City.",
          },
          {
            type: "list",
            items: [
              {
                label: "Popular Student Areas",
                text: "Dokki, Mohandessin, Agouza, El-Manial (for Kasr Al-Ainy), and Faisal/Haram (more budget-friendly).",
              },
              {
                label: "Key Faculties",
                text: "Kasr Al-Ainy Medicine, Engineering, Pharmacy, Dentistry, Economics & Political Science (FEPS), Law, and Agriculture.",
              },
            ],
          },
        ],
      },
      {
        id: "alexandria-university",
        heading: "Alexandria University",
        blocks: [
          {
            type: "paragraph",
            text: "Alexandria University is Egypt's second-largest public university, located along the Mediterranean coast. Many students prefer Alexandria for its coastal climate, slightly lower rent compared to central Cairo, and walkable neighborhoods.",
          },
          {
            type: "list",
            items: [
              {
                label: "Popular Student Areas",
                text: "Shatby, Azarita, Camp Caesar, Ibrahimia, Smouha, and Sidi Gaber.",
              },
              {
                label: "Key Faculties",
                text: "Medicine, Dentistry, Pharmacy, Engineering (Hadara/Shatby), Science, and Commerce.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "al-azhar-and-regional-universities",
    chapterId: "universities",
    chapterTitle: "3. Universities in Egypt",
    title: "Al-Azhar & Regional Universities",
    shortTitle: "Al-Azhar & Regional",
    summary:
      "What to expect at Al-Azhar University and major regional hubs like Mansoura, Assiut, Zagazig, and Tanta.",
    readTime: "4 min read",
    badge: "UNIVERSITY GUIDE",
    sections: [
      {
        id: "al-azhar",
        heading: "Al-Azhar University",
        blocks: [
          {
            type: "paragraph",
            text: "Al-Azhar University operates campuses in Nasr City (Cairo) and El-Darrasa (Islamic Cairo), as well as regional branches. Alongside Islamic Studies, Sharia, and Arabic Language, Al-Azhar runs full secular faculties including Medicine, Engineering, Pharmacy, and Commerce.",
          },
          {
            type: "callout",
            variant: "info",
            title: "Nasr City & El-Darrasa housing",
            body: "Most Nigerian Al-Azhar students live in Nasr City (7th, 8th, or 10th District) or El-Darrasa/Gamaliya, depending on whether they attend the Nasr City campus or the historic El-Darrasa campus.",
          },
        ],
      },
      {
        id: "regional-hubs",
        heading: "Regional universities (Mansoura, Assiut, Zagazig, Tanta)",
        blocks: [
          {
            type: "paragraph",
            text: "Regional public universities offer identical Egyptian Ministry of Higher Education accreditation with significantly lower rent and quieter study environments:",
          },
          {
            type: "list",
            items: [
              {
                label: "Mansoura University",
                text: "2 hours north of Cairo; famous for its Manchester Medical Programme and specialized medical centers.",
              },
              {
                label: "Assiut University",
                text: "Upper Egypt (~4–5 hours south by train); very affordable cost of living and strong campus community.",
              },
              {
                label: "Zagazig & Tanta Universities",
                text: "Delta region (~1.5 hours from Cairo); popular for Medicine, Veterinary Medicine, and Pharmacy.",
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 4: EMBASSY & LEGAL RESIDENCY
  // =========================================================================
  {
    slug: "nigerian-embassy-cairo",
    chapterId: "embassy-residency",
    chapterTitle: "4. Embassy & Legal Residency",
    title: "Embassy of Nigeria in Cairo — Location & Services",
    shortTitle: "Nigerian Embassy (Cairo)",
    summary:
      "Where the Nigerian Embassy in Cairo is located, consular services for students, passport renewal, document attestation, and how NSUE coordinates welfare.",
    readTime: "5 min read",
    badge: "CONSULAR",
    sections: [
      {
        id: "embassy-location",
        heading: "Where the Nigerian Embassy is located",
        blocks: [
          {
            type: "table",
            headers: ["Detail", "Information"],
            rows: [
              ["Mission", "Embassy of the Federal Republic of Nigeria, Cairo"],
              ["District", "Zamalek, Cairo, Egypt"],
              ["Address", "13 Gabalaya Street, Zamalek, Cairo"],
              [
                "Nearest Metro / Access",
                "Cairo Metro Line 3 — Safaa Hegazy Station (Zamalek), or taxi/Uber/InDrive directly to 13 Gabalaya Street.",
              ],
              [
                "Consular Hours",
                "Typically Sunday to Thursday morning hours (closed Fridays, Saturdays, and Egyptian/Nigerian public holidays). Always confirm current appointment rules before traveling.",
              ],
            ],
          },
          {
            type: "callout",
            variant: "warning",
            title: "Plan around Egyptian weekends",
            body: "Egypt's official workweek is Sunday through Thursday. Government offices and embassies are closed on Friday and Saturday.",
          },
        ],
      },
      {
        id: "consular-services",
        heading: "Key consular services for students",
        blocks: [
          {
            type: "list",
            items: [
              {
                label: "Nigerian Passport Renewal / Re-issuance",
                text: "Apply online via the Nigeria Immigration Service (NIS) portal selecting Cairo as your processing mission, print your payment slip/application, and attend biometrics capture at the Embassy.",
              },
              {
                label: "Student Registration with the Mission",
                text: "All Nigerian students in Egypt are encouraged to register their presence, university, and Egyptian address with the Embassy and NSUE.",
              },
              {
                label: "Document Attestation & Consular Letters",
                text: "Authentication of Nigerian documents or issuance of consular introduction letters when requested by Egyptian ministries or universities.",
              },
              {
                label: "Emergency Travel Certificate (ETC)",
                text: "Issued in urgent cases such as a lost/stolen passport when a student must travel back to Nigeria.",
              },
            ],
          },
        ],
      },
      {
        id: "nsue-liaison",
        heading: "How NSUE assists with Embassy matters",
        blocks: [
          {
            type: "paragraph",
            text: "If you have an urgent welfare issue, detention/police matter, lost passport, or university escalation requiring Mission support, contact the NSUE International Affairs Secretary or General Secretary immediately so the union can coordinate properly with the Embassy.",
          },
        ],
      },
    ],
  },
  {
    slug: "student-residency-and-iqama",
    chapterId: "embassy-residency",
    chapterTitle: "4. Embassy & Legal Residency",
    title: "Egyptian Student Visa & Residency (Iqama)",
    shortTitle: "Student Residency (Iqama)",
    summary:
      "How to convert your entry visa into an Egyptian student residence permit (Iqama), where to apply, and how to avoid overstay fines.",
    readTime: "5 min read",
    badge: "IMMIGRATION",
    sections: [
      {
        id: "why-iqama-matters",
        heading: "Why your student residency (Iqama) is critical",
        blocks: [
          {
            type: "paragraph",
            text: "Your entry visa only covers your initial arrival window. Once enrolled in an Egyptian university, you must apply for a Student Residence Permit (Iqama) at the Passports, Immigration & Nationality Administration (Gawazat) in Abbassia, Cairo (or your governorate's regional immigration office).",
          },
          {
            type: "callout",
            variant: "important",
            title: "Keep your Iqama valid",
            body: "Without a valid residency card or active renewal receipt, you may face daily overstay fines at the airport, difficulties opening bank accounts, or issues renewing your university enrollment.",
          },
        ],
      },
      {
        id: "iqama-requirements",
        heading: "Documents required for student residency",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              {
                label: "Original Passport + Copies",
                text: "Data page, entry stamp, and current visa/previous residency page.",
              },
              {
                label: "University Enrollment Letter (Qayd)",
                text: "Official stamped letter from your university confirming you are an active student for the current academic year.",
              },
              {
                label: "Stamping & Security Clearance Forms",
                text: "Residency application forms obtained at the Immigration Directorate or through your university's Wafedeen office.",
              },
              {
                label: "Registered Lease Contract (Aqd Igar)",
                text: "A valid apartment rental contract (stamped/notarized at Shahr El-Aqary if required) or university hostel letter proving your Egyptian address.",
              },
              {
                label: "Passport Photos & Official Fees",
                text: "Recent white-background photos and the official residency card fee.",
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 5: HOUSING & LIVING IN EGYPT
  // =========================================================================
  {
    slug: "finding-housing-in-egypt",
    chapterId: "housing-living",
    chapterTitle: "5. Housing & Living in Egypt",
    title: "Where & How to Get a House in Egypt",
    shortTitle: "Housing & Renting Guide",
    summary:
      "Complete guide to finding student accommodation in Cairo, Alexandria, and regional cities — neighborhoods, rent terms, contracts, utilities, and scam prevention.",
    readTime: "7 min read",
    badge: "HOUSING",
    sections: [
      {
        id: "how-students-find-housing",
        heading: "Where to start looking for a house",
        blocks: [
          {
            type: "list",
            items: [
              {
                label: "1. NSUE Campus Coordinators & WhatsApp/Community Channels",
                text: "Always check with your university's NSUE chapter first. Returning Nigerian students frequently have vacant rooms in existing shared apartments, which saves you broker fees and guarantees safe roommates.",
              },
              {
                label: "2. University Student Hostels (El-Modon El-Gameya)",
                text: "Some public universities (such as Al-Azhar and Cairo/Ain Shams) have international student dormitories. Ask your Wafedeen office early if slots are open.",
              },
              {
                label: "3. Local Brokers (Simsar) & Property Platforms",
                text: "In Egypt, neighborhood brokers (Simsar) hold keys to most local apartments. Online platforms like Property Finder, Dubizzle (OLX Egypt), and Aqarmap also list furnished flats.",
              },
            ],
          },
        ],
      },
      {
        id: "best-neighborhoods",
        heading: "Best student neighborhoods by city",
        blocks: [
          {
            type: "table",
            headers: ["Area / City", "Best For", "Vibe & Notes"],
            rows: [
              [
                "Nasr City (Madinet Nasr)",
                "Al-Azhar, Ain Shams, BUE/New Cairo commute",
                "Largest Nigerian student hub in Cairo; abundant shared flats, markets, transport, and community support.",
              ],
              [
                "Abbassia & Hadayek El-Kobba",
                "Ain Shams University",
                "Walking/metro distance to ASU Main Campus & El-Demerdash Medical; practical and central.",
              ],
              [
                "Dokki, Mohandessin & El-Manial",
                "Cairo University & Kasr Al-Ainy",
                "Central, safe, metro-accessible, higher rent for modern furnished flats.",
              ],
              [
                "Maadi",
                "International students & quiet living",
                "Green, expat-friendly, Metro Line 1 access; higher budget.",
              ],
              [
                "6th of October & Sheikh Zayed",
                "MSA, Nile University, MUST",
                "Modern compounds and student apartments outside central Cairo.",
              ],
              [
                "Shatby, Smouha & Sidi Gaber",
                "Alexandria University",
                "Close to faculties, tram/bus lines, and Mediterranean corniche.",
              ],
              [
                "Mansoura / Assiut University Quarters",
                "Mansoura & Assiut Universities",
                "Walkable student districts with significantly lower rent than Cairo.",
              ],
            ],
          },
        ],
      },
      {
        id: "costs-and-contracts",
        heading: "Upfront costs, contracts & utilities",
        blocks: [
          {
            type: "list",
            items: [
              {
                label: "Upfront Payment Structure",
                text: "Expect to pay: 1 month advance rent + 1 to 2 months refundable security deposit (Ta'meen) + 1 month (or half-month) broker commission (Simsar fee) if using an agent.",
              },
              {
                label: "Rental Contract (Aqd Igar)",
                text: "Insist on a written contract signed by the actual owner (or authorized representative with ID). If you need the contract for your Student Residency (Iqama), confirm upfront that the landlord will cooperate with Shahr El-Aqary notarization.",
              },
              {
                label: "Utilities (Electricity, Gas, Water, Internet)",
                text: "Many apartments use prepaid electricity/water cards that you recharge at Fawry kiosks. Always test air conditioners, water heaters, and locks before handing over the deposit.",
              },
            ],
          },
          {
            type: "callout",
            variant: "warning",
            title: "Never pay before inspecting the apartment",
            body: "Do not transfer deposits or booking fees for an apartment you (or a trusted NSUE student in Egypt) have not physically inspected.",
          },
        ],
      },
    ],
  },
  {
    slug: "sim-cards-transport-and-banking",
    chapterId: "housing-living",
    chapterTitle: "5. Housing & Living in Egypt",
    title: "SIM Cards, Transport & Daily Living",
    shortTitle: "SIMs, Transport & Living",
    summary:
      "Getting an Egyptian SIM card, riding the Cairo Metro and Uber/InDrive, and managing money as a student in Egypt.",
    readTime: "4 min read",
    badge: "DAILY LIFE",
    sections: [
      {
        id: "sim-cards",
        heading: "Getting a SIM card",
        blocks: [
          {
            type: "paragraph",
            text: "Egypt's four mobile networks are Vodafone, Orange, e& (Etisalat), and WE. You must bring your original physical passport to an official carrier branch (available at Cairo Airport arrivals or city branches) to register a SIM card.",
          },
        ],
      },
      {
        id: "transport",
        heading: "Getting around Cairo & Egypt",
        blocks: [
          {
            type: "list",
            items: [
              {
                label: "Cairo Metro",
                text: "Fastest and cheapest way to beat Cairo traffic. Lines 1, 2, and 3 connect Giza, Cairo University, Downtown, Abbassia (Ain Shams), Zamalek, and Heliopolis.",
              },
              {
                label: "Ride-Hailing Apps",
                text: "Uber, InDrive, and Careem operate widely in Cairo, Giza, and Alexandria. Always verify the license plate before entering.",
              },
              {
                label: "Intercity Travel",
                text: "Egyptian National Railways (trains from Ramses Station) and GoBus / BlueBus connect Cairo to Alexandria, Mansoura, Assiut, and Ismailia.",
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 6: HEALTH, SAFETY & EMERGENCIES
  // =========================================================================
  {
    slug: "healthcare-and-emergencies",
    chapterId: "safety",
    chapterTitle: "6. Health, Safety & Emergencies",
    title: "Healthcare, Hospitals & Emergency Numbers",
    shortTitle: "Health & Emergencies",
    summary:
      "Essential Egyptian emergency numbers, university teaching hospitals, and how to escalate urgent student welfare issues to NSUE.",
    readTime: "3 min read",
    badge: "SAFETY",
    sections: [
      {
        id: "emergency-numbers",
        heading: "Egyptian emergency numbers",
        blocks: [
          {
            type: "table",
            headers: ["Service", "Number"],
            rows: [
              ["Police", "122"],
              ["Ambulance", "123"],
              ["Fire Department", "180"],
              ["Tourist & Antiquities Police", "126"],
            ],
          },
        ],
      },
      {
        id: "hospitals-and-welfare",
        heading: "University hospitals & NSUE welfare support",
        blocks: [
          {
            type: "paragraph",
            text: "Students enrolled in public universities can access campus medical units and major university teaching hospitals — such as El-Demerdash Hospital (Ain Shams) and Kasr Al-Ainy Hospital (Cairo University) — as well as private clinics and 24-hour pharmacies (Saydaleya) located in every neighborhood.",
          },
          {
            type: "callout",
            variant: "important",
            title: "Urgent student welfare escalation",
            body: "In any medical, housing, or legal emergency involving a Nigerian student, contact the NSUE General Secretary, Women Affairs Secretary, or International Affairs Secretary immediately via the Contact page so the Executive Council can mobilize support.",
          },
        ],
      },
    ],
  },
  {
    slug: "first-week-and-welfare-support",
    chapterId: "safety",
    chapterTitle: "6. Health, Safety & Emergencies",
    title: "First-Week Arrival Checklist & Welfare Support",
    shortTitle: "Arrival Checklist & Welfare",
    summary:
      "What every newly arrived Nigerian student should complete in their first 7 days in Egypt, plus how to access NSUE welfare and Women Affairs support.",
    readTime: "4 min read",
    badge: "CHECKLIST",
    sections: [
      {
        id: "first-seven-days",
        heading: "Your first 7 days in Egypt",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              {
                label: "Register a local SIM card at Cairo Airport or a carrier branch",
                text: "Bring your original passport to Vodafone, Orange, e&, or WE so you have mobile data for maps, Uber/InDrive, and contacting NSUE coordinators.",
              },
              {
                label: "Connect with your NSUE Campus Coordinator",
                text: "Before paying for temporary hotels or rushing into a lease, reach out via the NSUE Contact page so a campus representative can guide you.",
              },
              {
                label: "Visit your university's Wafedeen (International Students) Office",
                text: "Submit your legalized documents, confirm tuition payment deadlines, and request your official Qayd (Enrollment Letter).",
              },
              {
                label: "Start your Student Residency (Iqama) process early",
                text: "Do not wait until your entry visa expires — prepare your Qayd, stamped lease contract, and passport copies immediately.",
              },
            ],
          },
        ],
      },
      {
        id: "welfare-channels",
        heading: "NSUE Welfare & Women Affairs Support",
        blocks: [
          {
            type: "paragraph",
            text: "NSUE maintains confidential support pathways for academic distress, landlord disputes, medical emergencies, and female student welfare through the Women Affairs Secretary and General Secretary.",
          },
          {
            type: "cards",
            cards: [
              {
                tag: "CONTACT",
                title: "Reach the Executive Council",
                description:
                  "View official Secretariat email, phone, and executive office contacts.",
                href: "/contact",
              },
              {
                tag: "COMMUNITY",
                title: "Support a Student / Donate",
                description:
                  "Contribute to NSUE student welfare initiatives or give in kind.",
                href: "/donate",
              },
            ],
          },
        ],
      },
    ],
  },
];

export function getArticleBySlug(slug: string): DocArticle | undefined {
  return DOC_ARTICLES.find((a) => a.slug === slug);
}

export function getAdjacentArticles(slug: string): {
  prev: DocArticle | null;
  next: DocArticle | null;
} {
  const idx = DOC_ARTICLES.findIndex((a) => a.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? DOC_ARTICLES[idx - 1] : null,
    next: idx < DOC_ARTICLES.length - 1 ? DOC_ARTICLES[idx + 1] : null,
  };
}
