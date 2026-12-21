import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import Announcement from "../models/Announcement.js";
import ChatSession from "../models/ChatSession.js";
import Complaint from "../models/Complaint.js";
import CropInfo from "../models/CropInfo.js";
import Event from "../models/Event.js";
import Facility from "../models/Facility.js";
import FavoriteScheme from "../models/FavoriteScheme.js";
import ForumPost from "../models/ForumPost.js";
import Notification from "../models/Notification.js";
import Project from "../models/Project.js";
import Scheme from "../models/Scheme.js";
import User from "../models/User.js";
import Village from "../models/Village.js";
import VillageService from "../models/VillageService.js";
import { ROLE_VALUES, ROLES } from "../utils/roles.js";

const samplePassword = process.env.SEED_PASSWORD;
const isSampleData = true;
const sourceVerifiedAt = new Date("2026-12-14T00:00:00.000Z");
const seedEmailDomain = "gramagpt.test";

const schemes = [
  {
    name: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
    category: "agriculture",
    scope: "central",
    officialSourceUrl: "https://pmkisan.gov.in/",
  },
  {
    name: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
    category: "agriculture",
    scope: "central",
    officialSourceUrl: "https://pmfby.gov.in/",
  },
  {
    name: "Pradhan Mantri Jan-Dhan Yojana (PMJDY)",
    category: "finance",
    scope: "central",
    officialSourceUrl: "https://pmjdy.gov.in/",
  },
  {
    name: "Pradhan Mantri Ujjwala Yojana (PMUY)",
    category: "energy",
    scope: "central",
    officialSourceUrl: "https://www.pmuy.gov.in/",
  },
  {
    name: "PM Vishwakarma",
    category: "livelihood",
    scope: "central",
    officialSourceUrl: "https://pmvishwakarma.gov.in/",
  },
  {
    name: "PM Street Vendor's AtmaNirbhar Nidhi (PM SVANidhi)",
    category: "livelihood",
    scope: "central",
    officialSourceUrl: "https://pmsvanidhi.mohua.gov.in/",
  },
  {
    name: "PM-USP Central Sector Scheme of Scholarship for College and University Students",
    category: "education",
    scope: "central",
    officialSourceUrl: "https://scholarships.gov.in/",
  },
  {
    name: "PM POSHAN",
    category: "education",
    scope: "central",
    officialSourceUrl: "https://pmposhan.education.gov.in/",
  },
  {
    name: "SVAMITVA",
    category: "rural-development",
    scope: "central",
    officialSourceUrl: "https://svamitva.nic.in/",
  },
  {
    name: "PM-KUSUM",
    category: "energy",
    scope: "central",
    officialSourceUrl: "https://pmkusum.mnre.gov.in/",
  },
  {
    name: "PM Surya Ghar: Muft Bijli Yojana",
    category: "energy",
    scope: "central",
    officialSourceUrl: "https://pmsuryaghar.gov.in/",
  },
  {
    name: "Pradhan Mantri Shram Yogi Maandhan (PM-SYM)",
    category: "social-security",
    scope: "central",
    officialSourceUrl: "https://maandhan.in/",
  },
  {
    name: "Jal Jeevan Mission",
    category: "water-sanitation",
    scope: "central",
    officialSourceUrl: "https://jaljeevanmission.gov.in/",
  },
  {
    name: "Swachh Bharat Mission (Grameen)",
    category: "water-sanitation",
    scope: "central",
    officialSourceUrl: "https://swachhbharatmission.ddws.gov.in/",
  },
  {
    name: "Annadata Sukhibhava - PM Kisan (Andhra Pradesh)",
    category: "agriculture",
    scope: "andhra-pradesh",
    officialSourceUrl: "https://annadathasukhibhava.ap.gov.in/",
  },
  {
    name: "Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)",
    category: "social-security",
    scope: "central",
    officialSourceUrl: "https://jansuraksha.gov.in/",
  },
  {
    name: "Pradhan Mantri Suraksha Bima Yojana (PMSBY)",
    category: "social-security",
    scope: "central",
    officialSourceUrl: "https://jansuraksha.gov.in/",
  },
];

const sampleUsers = [
  {
    key: "citizen",
    name: "Sample Citizen",
    email: `citizen@${seedEmailDomain}`,
    phone: "+919000000001",
    roles: [ROLES.CITIZEN],
  },
  {
    key: "secretary",
    name: "Sample Village Secretary",
    email: `secretary@${seedEmailDomain}`,
    phone: "+919000000002",
    roles: [ROLES.VILLAGE_SECRETARY],
  },
  {
    key: "villageAdmin",
    name: "Sample Village Admin",
    email: `village.admin@${seedEmailDomain}`,
    phone: "+919000000003",
    roles: [ROLES.VILLAGE_ADMIN],
  },
  {
    key: "districtAdmin",
    name: "Sample District Admin",
    email: `district.admin@${seedEmailDomain}`,
    phone: "+919000000004",
    roles: [ROLES.DISTRICT_ADMIN],
  },
];

async function clearPreviousSampleData() {
  const models = [
    FavoriteScheme,
    Notification,
    ChatSession,
    CropInfo,
    ForumPost,
    Complaint,
    Announcement,
    Event,
    Project,
    Facility,
    Scheme,
    User,
    VillageService,
    Village,
  ];

  await Promise.all(models.map((Model) => Model.deleteMany({ isSampleData: true })));
}

async function seed() {
  if (!samplePassword || samplePassword.length < 12) {
    throw new Error("Set SEED_PASSWORD to a password of at least 12 characters in backend/.env");
  }

  if (process.env.NODE_ENV === "production" && process.env.ALLOW_SAMPLE_SEED !== "true") {
    throw new Error("Refusing to seed sample records in production without ALLOW_SAMPLE_SEED=true");
  }

  if (ROLE_VALUES.length !== 4) {
    throw new Error("Expected Citizen, Village Secretary, Village Admin, and District Admin roles");
  }

  await connectDatabase();
  await clearPreviousSampleData();

  const village = await Village.create({
    name: "TribalNova Sample Gramam (SAMPLE)",
    slug: "gramagpt-sample-gramam",
    district: "Annamayya (SAMPLE DATA)",
    mandal: "Rayachoti (SAMPLE DATA)",
    state: "Andhra Pradesh",
    description: "Synthetic sample village record for local development and testing.",
    population: 3280,
    households: 710,
    latitude: 14.05,
    longitude: 78.75,
    isSampleData,
  });

  const users = {};
  for (const sampleUser of sampleUsers) {
    users[sampleUser.key] = await User.create({
      name: sampleUser.name,
      email: sampleUser.email,
      phone: sampleUser.phone,
      passwordHash: samplePassword,
      roles: sampleUser.roles,
      villageId: village._id,
      preferredLanguage: "te",
      isSampleData,
    });
  }

  village.createdBy = users.districtAdmin._id;
  await village.save();

  const createdSchemes = await Scheme.create(
    schemes.map((scheme) => ({
      ...scheme,
      summary: "Sample catalogue entry. See the official source for current programme information.",
      officialSourceUrl: scheme.officialSourceUrl,
      lastVerifiedAt: sourceVerifiedAt,
      villageId: scheme.scope === "andhra-pradesh" ? village._id : null,
      createdBy: users.districtAdmin._id,
      status: "published",
      isSampleData,
    })),
  );

  const complaint = await Complaint.create({
    ticketNumber: "SAMPLE-GPT-0001",
    title: "Sample streetlight maintenance request",
    description: "Synthetic complaint record used only to test the application.",
    category: "electricity",
    status: "in_review",
    createdBy: users.citizen._id,
    villageId: village._id,
    statusHistory: [
      {
        status: "submitted",
        note: "Sample submission.",
        changedBy: users.citizen._id,
      },
      {
        status: "in_review",
        note: "Sample review update.",
        changedBy: users.secretary._id,
      },
    ],
    isSampleData,
  });

  await Promise.all([
    Announcement.create({
      title: "Sample village meeting announcement",
      body: "SAMPLE DATA: This announcement is for local development and is not an official notice.",
      villageId: village._id,
      createdBy: users.secretary._id,
      publishedAt: new Date(),
      isSampleData,
    }),
    Event.create({
      title: "Sample community information session",
      description: "SAMPLE DATA: A synthetic event record for testing the event interface.",
      villageId: village._id,
      organizerId: users.secretary._id,
      venue: "Sample Community Hall (SAMPLE)",
      startsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      endsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
      status: "scheduled",
      isSampleData,
    }),
    Project.create({
      name: "Sample drinking-water maintenance record",
      description: "SAMPLE DATA: A synthetic village project record for development use.",
      category: "water",
      villageId: village._id,
      createdBy: users.villageAdmin._id,
      status: "in_progress",
      startDate: new Date(),
      targetDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      budgetAmount: 125000,
      updates: [
        {
          note: "Sample project update; not a report of real public spending.",
          progressPercent: 25,
          updatedBy: users.villageAdmin._id,
        },
      ],
      isSampleData,
    }),
    Facility.create({
      name: "Sample Village Health Sub-Centre (SAMPLE)",
      type: "health",
      villageId: village._id,
      address: "Sample Gramam, Andhra Pradesh (SAMPLE DATA)",
      contactPhone: "+919000000005",
      openingHours: "Sample hours — verify locally",
      services: ["Sample service listing"],
      createdBy: users.secretary._id,
      isSampleData,
    }),
    Facility.create({
      name: "Sample Government Primary School (SAMPLE)",
      type: "education",
      villageId: village._id,
      address: "Sample Gramam, Andhra Pradesh (SAMPLE DATA)",
      openingHours: "Sample hours — verify locally",
      services: ["Sample facility entry"],
      createdBy: users.secretary._id,
      isSampleData,
    }),
    ForumPost.create({
      title: "Sample community discussion",
      body: "SAMPLE DATA: This post is synthetic and included only for local testing.",
      category: "community",
      authorId: users.citizen._id,
      villageId: village._id,
      isSampleData,
    }),
    Notification.create({
      recipientId: users.citizen._id,
      type: "complaint",
      title: "Sample complaint update",
      body: "SAMPLE DATA: A test notification for the sample complaint.",
      relatedModel: "Complaint",
      relatedId: complaint._id,
      isSampleData,
    }),
    ChatSession.create({
      userId: users.citizen._id,
      villageId: village._id,
      title: "Sample assistant conversation",
      messages: [
        {
          role: "user",
          text: "This is a sample message; no AI request was made.",
        },
        {
          role: "assistant",
          text: "SAMPLE DATA: Replace this synthetic conversation with a real assistant response.",
          sourceUrls: [],
        },
      ],
      isSampleData,
    }),
    FavoriteScheme.create({
      userId: users.citizen._id,
      schemeId: createdSchemes[0]._id,
      isSampleData,
    }),
  ]);

  console.log(`Seeded one SAMPLE village, ${sampleUsers.length} SAMPLE users, and ${schemes.length} SAMPLE scheme records.`);
  console.log("Every seeded document is marked isSampleData=true.");
  console.log(`Sample logins share the password stored in SEED_PASSWORD; account email domain: ${seedEmailDomain}`);
}

seed()
  .catch((error) => {
    console.error("Sample seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

