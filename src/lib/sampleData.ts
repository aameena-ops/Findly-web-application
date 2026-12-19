import type { ConfidenceLabel, ReportStatus, ReportType } from '../types.ts';
import itemEarbudsCaseImg from '../assets/images/item_earbuds_case_1797577988507.jpg';
import itemNavyBackpackImg from '../assets/images/item_navy_backpack_1797577988057.jpg';
import itemNavyWalletImg from '../assets/images/item_navy_wallet_1797577988697.jpg';
import itemSilverLaptopImg from '../assets/images/item_silver_laptop_1797577987953.jpg';
import itemTealBottleImg from '../assets/images/item_teal_bottle_1797577988283.jpg';

export interface SampleReportSeed {
  id: string;
  type: ReportType;
  title: string;
  category: string;
  color: string;
  description: string;
  location: string;
  date: string;
  imageUrl?: string;
  holdingLocation?: string;
  status: ReportStatus;
  contactName: string;
  contactEmail: string;
}

export interface SampleMatchSeed {
  id: string;
  lostReportId: string;
  foundReportId: string;
  matchPercentage: number;
  confidenceLabel: ConfidenceLabel;
  reasoning: string;
  matchingFactors: string[];
  cautionaryNote: string;
}

/**
 * Fictional demonstration dataset:
 * - 10 Lost reports (FND-DEMO-L01 .. FND-DEMO-L10)
 * - 10 Found reports (FND-DEMO-F01 .. FND-DEMO-F10)
 * - 5 Potential Matching pairs (MCH-DEMO-01 .. MCH-DEMO-05), all pending_review
 * - 5 Lost + 5 Found non-matching examples (including a colour-only distractor L06 vs F06)
 * - Clearly labelled fictional demonstration accounts, RFC-2606 @example.edu emails, zero phone numbers.
 */
export const SAMPLE_REPORTS: SampleReportSeed[] = [
  // === MATCH PAIR 1: Bags & Backpacks (Main Library) ===
  {
    id: 'FND-DEMO-L01',
    type: 'lost',
    title: 'Navy Canvas Campus Backpack',
    category: 'Bags & Backpacks',
    color: 'Navy Blue',
    description:
      'Navy blue canvas backpack with teal cord zipper pulls and a padded 14-inch laptop sleeve. Contains a spiral-bound Algorithms notebook in the front pocket.',
    location: 'Main Library',
    date: '2026-12-14',
    imageUrl: itemNavyBackpackImg,
    status: 'Potential Match',
    contactName: 'Demo Student 01 (Fictional)',
    contactEmail: 'demo.student01@example.edu',
  },
  {
    id: 'FND-DEMO-F01',
    type: 'found',
    title: 'Blue Canvas Backpack with Teal Zippers',
    category: 'Bags & Backpacks',
    color: 'Navy Blue',
    description:
      'Found beside Study Booth 2B on the second floor of Main Library after evening study hours. Navy canvas backpack with teal cord zipper pulls and a spiral Algorithms notebook inside.',
    location: 'Main Library',
    date: '2026-12-14',
    imageUrl: itemNavyBackpackImg,
    holdingLocation: 'Main Library Circulation Desk (Demo Shelf B2)',
    status: 'Potential Match',
    contactName: 'Demo Library Desk (Fictional)',
    contactEmail: 'demo.library@example.edu',
  },

  // === MATCH PAIR 2: Electronics / Laptop (Science & Engineering Hall Lab) ===
  {
    id: 'FND-DEMO-L02',
    type: 'lost',
    title: '14-inch Silver Ultrabook Laptop',
    category: 'Electronics',
    color: 'Silver / Gray',
    description:
      'Brushed silver ultrabook laptop with a teal geometric origami sticker on the lower-right lid corner. Left near the bench power strip in Chemistry & Computing Lab 304.',
    location: 'Science & Engineering Hall',
    date: '2026-12-15',
    imageUrl: itemSilverLaptopImg,
    status: 'Potential Match',
    contactName: 'Demo Student 02 (Fictional)',
    contactEmail: 'demo.student02@example.edu',
  },
  {
    id: 'FND-DEMO-F02',
    type: 'found',
    title: 'Silver Laptop with Teal Lid Sticker',
    category: 'Electronics',
    color: 'Silver / Gray',
    description:
      'Turned in to the Science Hall laboratory attendant after the afternoon lab session in Lab 304. Brushed silver laptop featuring a teal geometric sticker on the lid corner.',
    location: 'Science & Engineering Hall',
    date: '2026-12-15',
    imageUrl: itemSilverLaptopImg,
    holdingLocation: 'Science & Engineering Hall Lab Desk (Demo)',
    status: 'Potential Match',
    contactName: 'Demo Science Lab Desk (Fictional)',
    contactEmail: 'demo.sciencelab@example.edu',
  },

  // === MATCH PAIR 3: Electronics / Wireless Earphones (University Auditorium) ===
  {
    id: 'FND-DEMO-L03',
    type: 'lost',
    title: 'Wireless Earphones in Navy Silicone Case',
    category: 'Electronics',
    color: 'Navy Blue',
    description:
      'White wireless earbuds charging case inside a matte navy silicone sleeve with a silver carabiner clip. Slipped from a coat pocket during the guest lecture in auditorium row G.',
    location: 'University Auditorium',
    date: '2026-12-16',
    imageUrl: itemEarbudsCaseImg,
    status: 'Potential Match',
    contactName: 'Demo Student 03 (Fictional)',
    contactEmail: 'demo.student03@example.edu',
  },
  {
    id: 'FND-DEMO-F03',
    type: 'found',
    title: 'Navy Silicone Earbuds Case with Carabiner',
    category: 'Electronics',
    color: 'Navy Blue',
    description:
      'Picked up beneath seat G-14 inside the University Auditorium after the afternoon seminar. White wireless earphones inside a matte navy silicone sleeve with a silver carabiner clip.',
    location: 'University Auditorium',
    date: '2026-12-16',
    imageUrl: itemEarbudsCaseImg,
    holdingLocation: 'University Auditorium Usher Counter (Demo)',
    status: 'Potential Match',
    contactName: 'Demo Auditorium Staff (Fictional)',
    contactEmail: 'demo.auditorium@example.edu',
  },

  // === MATCH PAIR 4: Water Bottles & Gear (Classroom -> Cafeteria cross-location) ===
  {
    id: 'FND-DEMO-L04',
    type: 'lost',
    title: 'Matte Teal Insulated Water Bottle (24oz)',
    category: 'Water Bottles & Gear',
    color: 'Teal',
    description:
      'Matte teal stainless steel insulated water bottle with a brushed metal loop screw cap and ARCTIC mark near the base. Left under a classroom desk after morning lecture.',
    location: 'Lecture Hall B',
    date: '2026-12-13',
    imageUrl: itemTealBottleImg,
    status: 'Potential Match',
    contactName: 'Demo Student 04 (Fictional)',
    contactEmail: 'demo.student04@example.edu',
  },
  {
    id: 'FND-DEMO-F04',
    type: 'found',
    title: 'Teal Stainless Water Bottle at Cafe Table',
    category: 'Water Bottles & Gear',
    color: 'Teal',
    description:
      'Insulated matte teal stainless steel water bottle found on a window table near the espresso counter. Features a brushed metal loop cap and ARCTIC mark at the bottom.',
    location: 'North Quad Cafeteria',
    date: '2026-12-15',
    imageUrl: itemTealBottleImg,
    holdingLocation: 'North Quad Cafeteria Counter (Demo)',
    status: 'Potential Match',
    contactName: 'Demo Cafeteria Desk (Fictional)',
    contactEmail: 'demo.cafeteria@example.edu',
  },

  // === MATCH PAIR 5: Wallets & IDs / Student ID Card (Student Union) ===
  {
    id: 'FND-DEMO-L05',
    type: 'lost',
    title: 'Navy Leather Cardholder & Student ID Card',
    category: 'Wallets & IDs',
    color: 'Navy Blue',
    description:
      'Slim navy leather cardholder wallet with gold stamped initials D.M., containing a sample student ID card and campus dining card. Dropped near Student Union atrium seating.',
    location: 'Student Union',
    date: '2026-12-12',
    imageUrl: itemNavyWalletImg,
    status: 'Potential Match',
    contactName: 'Demo Student 05 (Fictional)',
    contactEmail: 'demo.student05@example.edu',
  },
  {
    id: 'FND-DEMO-F05',
    type: 'found',
    title: 'Navy Cardholder Wallet with Student ID',
    category: 'Wallets & IDs',
    color: 'Navy Blue',
    description:
      'Turned in from a Student Union atrium table. Slim navy leather cardholder with gold stamped initials D.M., holding a campus dining card and sample student ID card.',
    location: 'Student Union',
    date: '2026-12-13',
    imageUrl: itemNavyWalletImg,
    holdingLocation: 'Student Union Info Desk (Demo Locker 4)',
    status: 'Potential Match',
    contactName: 'Demo Union Desk (Fictional)',
    contactEmail: 'demo.uniondesk@example.edu',
  },

  // === NON-MATCHING LOST REPORTS (FND-DEMO-L06 .. L10) ===
  {
    id: 'FND-DEMO-L06',
    type: 'lost',
    title: 'Linear Algebra Hardcover Textbook & Notes',
    category: 'Books & Notes',
    color: 'Red',
    description:
      'Red hardcover 5th edition Linear Algebra textbook with sticky tabs on chapters 4 and 6 and loose graph paper notes tucked inside. Left in Mathematics Annex classroom 102.',
    location: 'Mathematics Annex',
    date: '2026-12-11',
    status: 'Lost',
    contactName: 'Demo Student 06 (Fictional)',
    contactEmail: 'demo.student06@example.edu',
  },
  {
    id: 'FND-DEMO-L07',
    type: 'lost',
    title: 'Silver House Keys on Blue Campus Lanyard',
    category: 'Keys & Access Cards',
    color: 'Silver / Gray',
    description:
      'Two silver Yale keys and a black bike U-lock key attached to a woven campus lanyard. Misplaced near the tray return station in North Quad Cafeteria during lunch.',
    location: 'North Quad Cafeteria',
    date: '2026-12-16',
    status: 'Lost',
    contactName: 'Demo Student 07 (Fictional)',
    contactEmail: 'demo.student07@example.edu',
  },
  {
    id: 'FND-DEMO-L08',
    type: 'lost',
    title: 'Charcoal Wool Scarf & Knit Gloves',
    category: 'Apparel & Accessories',
    color: 'Black',
    description:
      'Soft charcoal wool scarf wrapped around matching black knit touchscreen gloves, left on a balcony coat hook after evening rehearsal in the auditorium.',
    location: 'University Auditorium',
    date: '2026-12-09',
    status: 'Lost',
    contactName: 'Demo Student 08 (Fictional)',
    contactEmail: 'demo.student08@example.edu',
  },
  {
    id: 'FND-DEMO-L09',
    type: 'lost',
    title: 'Scientific Graphing Calculator in Slide Case',
    category: 'Electronics',
    color: 'Black',
    description:
      'Matte black scientific graphing calculator with a small scuff mark on the protective slide cover. Left on workbench 4 inside Physics Laboratory 210.',
    location: 'Science & Engineering Hall',
    date: '2026-12-17',
    status: 'Lost',
    contactName: 'Demo Student 09 (Fictional)',
    contactEmail: 'demo.student09@example.edu',
  },
  {
    id: 'FND-DEMO-L10',
    type: 'lost',
    title: 'Tan Waxed Messenger Bag with Sketchpad',
    category: 'Bags & Backpacks',
    color: 'Brown / Tan',
    description:
      'Light tan waxed-cotton shoulder messenger bag containing a spiral A4 watercolor sketchpad and tin of charcoal pencils. Left outside studio classroom 118.',
    location: 'Arts & Humanities Building',
    date: '2026-12-08',
    status: 'Lost',
    contactName: 'Demo Student 10 (Fictional)',
    contactEmail: 'demo.student10@example.edu',
  },

  // === NON-MATCHING FOUND REPORTS (FND-DEMO-F06 .. F10) ===
  {
    id: 'FND-DEMO-F06',
    type: 'found',
    title: 'Red Compact Folding Umbrella',
    category: 'Other',
    color: 'Red',
    description:
      'Bright red compact folding rain umbrella with a curved wooden handle and wrist strap, found beside the classroom door in Mathematics Annex room 102.',
    location: 'Mathematics Annex',
    date: '2026-12-11',
    holdingLocation: 'Mathematics Annex Room 102 Stand (Demo)',
    status: 'Found',
    contactName: 'Demo Math Annex Staff (Fictional)',
    contactEmail: 'demo.mathdept@example.edu',
  },
  {
    id: 'FND-DEMO-F07',
    type: 'found',
    title: 'Brass Dorm Key on Maple Tag Keyring',
    category: 'Keys & Access Cards',
    color: 'Gold / Yellow',
    description:
      'Split metal keyring holding a single brass residence hall key, an orange RFID building fob, and an engraved tag reading Maple Hall East. Found on shuttle bench.',
    location: 'Campus Shuttle Stop',
    date: '2026-12-16',
    holdingLocation: 'Student Union Info Desk Key Locker (Demo)',
    status: 'Found',
    contactName: 'Demo Transit Desk (Fictional)',
    contactEmail: 'demo.transit@example.edu',
  },
  {
    id: 'FND-DEMO-F08',
    type: 'found',
    title: 'Organic Chemistry Spiral Lab Manual',
    category: 'Books & Notes',
    color: 'Green',
    description:
      'Green-cover organic chemistry laboratory manual with handwritten titration reference tables on a laminated insert. Found on a quiet study carrel in Main Library.',
    location: 'Main Library',
    date: '2026-12-10',
    holdingLocation: 'Main Library Circulation Desk (Demo Shelf A1)',
    status: 'Found',
    contactName: 'Demo Library Desk (Fictional)',
    contactEmail: 'demo.library@example.edu',
  },
  {
    id: 'FND-DEMO-F09',
    type: 'found',
    title: 'Clear Tritan Gym Shaker Bottle',
    category: 'Water Bottles & Gear',
    color: 'White',
    description:
      'Transparent 28oz gym shaker bottle with a white snap-flip cap and stainless mixing ball inside, recovered from Recreation Center locker room bench 3.',
    location: 'Recreation Center',
    date: '2026-12-07',
    holdingLocation: 'Recreation Center Equipment Counter (Demo)',
    status: 'Found',
    contactName: 'Demo Rec Center Staff (Fictional)',
    contactEmail: 'demo.reccenter@example.edu',
  },
  {
    id: 'FND-DEMO-F10',
    type: 'found',
    title: 'Black Silicone Phone Card Sleeve & Transit Pass',
    category: 'Wallets & IDs',
    color: 'Black',
    description:
      'Adhesive black silicone phone card pocket holding an unlabelled metro transit pass and a campus bookstore voucher. Found beside mailroom lockers.',
    location: 'Residence Hall Commons',
    date: '2026-12-12',
    holdingLocation: 'Residence Hall Front Desk (Demo)',
    status: 'Found',
    contactName: 'Demo Residence Desk (Fictional)',
    contactEmail: 'demo.residence@example.edu',
  },
];

export const SAMPLE_MATCHES: SampleMatchSeed[] = [
  {
    id: 'MCH-DEMO-01',
    lostReportId: 'FND-DEMO-L01',
    foundReportId: 'FND-DEMO-F01',
    matchPercentage: 79,
    confidenceLabel: 'Possible Match',
    reasoning:
      'Rule-based similarity score 79/100 comparing item name, category, description, location, date, and colour. Both reports reference "fabric", "backpack", "cord", "zipper", "pull", "laptop".',
    matchingFactors: [
      'Category match: Bags & Backpacks (+20/20)',
      'Shared keywords: fabric, backpack, cord, zipper, pull, laptop (+29/50)',
      'Same location: Main Library (+15/15)',
      'Same-day timeline (2026-12-14) (+10/10)',
      'Matching colour: Navy Blue (+5/5)',
    ],
    cautionaryNote:
      'Confirm identifying details, contents, or serial markings before releasing or marking this item as returned.',
  },
  {
    id: 'MCH-DEMO-02',
    lostReportId: 'FND-DEMO-L02',
    foundReportId: 'FND-DEMO-F02',
    matchPercentage: 71,
    confidenceLabel: 'Possible Match',
    reasoning:
      'Rule-based similarity score 71/100 comparing item name, category, description, location, date, and colour. Both reports reference "laptop", "brushed", "geometric", "sticker", "corner".',
    matchingFactors: [
      'Category match: Electronics (+20/20)',
      'Shared keywords: laptop, brushed, geometric, sticker, corner (+21/50)',
      'Same location: Science & Engineering Hall (+15/15)',
      'Same-day timeline (2026-12-15) (+10/10)',
      'Matching colour: Silver / Gray (+5/5)',
    ],
    cautionaryNote:
      'Confirm identifying details, contents, or serial markings before releasing or marking this item as returned.',
  },
  {
    id: 'MCH-DEMO-03',
    lostReportId: 'FND-DEMO-L03',
    foundReportId: 'FND-DEMO-F03',
    matchPercentage: 75,
    confidenceLabel: 'Possible Match',
    reasoning:
      'Rule-based similarity score 75/100 comparing item name, category, description, location, date, and colour. Both reports reference "rubber", "case", "wireless", "matte", "sleeve", "clip".',
    matchingFactors: [
      'Category match: Electronics (+20/20)',
      'Shared keywords: rubber, case, wireless, matte, sleeve, clip (+25/50)',
      'Same location: University Auditorium (+15/15)',
      'Same-day timeline (2026-12-16) (+10/10)',
      'Matching colour: Navy Blue (+5/5)',
    ],
    cautionaryNote:
      'Confirm identifying details, contents, or serial markings before releasing or marking this item as returned.',
  },
  {
    id: 'MCH-DEMO-04',
    lostReportId: 'FND-DEMO-L04',
    foundReportId: 'FND-DEMO-F04',
    matchPercentage: 59,
    confidenceLabel: 'Worth Reviewing',
    reasoning:
      'Rule-based similarity score 59/100 comparing item name, category, description, location, date, and colour. Both reports reference "water", "bottle", "matte", "stainless", "metal", "insulated". Note that locations differ (Lecture Hall B vs. North Quad Cafeteria).',
    matchingFactors: [
      'Category match: Water Bottles & Gear (+20/20)',
      'Shared keywords: water, bottle, matte, stainless, metal, insulated (+26/50)',
      'Found 2 days after lost date (+8/10)',
      'Matching colour: Teal (+5/5)',
    ],
    cautionaryNote:
      'Verify how the item moved between Lecture Hall B and North Quad Cafeteria, and confirm unique markings in person.',
  },
  {
    id: 'MCH-DEMO-05',
    lostReportId: 'FND-DEMO-L05',
    foundReportId: 'FND-DEMO-F05',
    matchPercentage: 91,
    confidenceLabel: 'Strong Similarity',
    reasoning:
      'Rule-based similarity score 91/100 comparing item name, category, description, location, date, and colour. Both reports reference "wallet", "student", "id", "slim", "leather", "stamped".',
    matchingFactors: [
      'Category match: Wallets & IDs (+20/20)',
      'Shared keywords: wallet, student, id, slim, leather, stamped (+43/50)',
      'Same location: Student Union (+15/15)',
      'Found 1 day after lost date (+8/10)',
      'Matching colour: Navy Blue (+5/5)',
    ],
    cautionaryNote:
      'Confirm identifying details, contents, or serial markings before releasing or marking this item as returned.',
  },
];
