import { propertyRepo } from "../modules/properties/property.service.js";
import { roommateRepo } from "../modules/roommate/roommate.route.js";
import { chatRepo } from "../modules/chat/chat.route.js";
import { notificationRepo } from "../modules/notifications/notification.service.js";
import { tenantRepo } from "../modules/tenants/tenant.route.js";
import { otpRepo, userRepo } from "../modules/auth/auth.service.js";
import { bookingRepo } from "../modules/booking/booking.route.js";
import { agreementRepo } from "../modules/agreements/agreement.service.js";
import { reviewRepo } from "../modules/reviews/review.service.js";
import { complaintRepo } from "../modules/complaints/complaint.repository.js";
import { reportRepo } from "../modules/reports/report.service.js";
import { verificationRepo } from "../modules/verification/verification.service.js";
import { appConfigRepo } from "../modules/app-config/appConfig.repository.js";
import { hashPassword } from "../utils/bcrypt.js";
import { buildBulkSeedData, SAMPLE_PROPERTY_VIDEOS } from "./bulkSeedData.js";

const SEED_PROPERTIES = [
  {
    id: "prop-1",
    ownerId: "own-1",
    title: "Sunshine Residency PG",
    locality: "Baner, Pune",
    city: "Pune",
    address: "Lane 4, Near Balewadi High Street, Baner, Pune 411045",
    distanceKm: 0.7,
    commuteMinutes: 9,
    nearestLandmark: "Balewadi High Street (700m)",
    roomType: "Single",
    rentScore: 91,
    scoreBreakdown: { price: 90, amenities: 94, safety: 92, reviews: 88 },
    cost: {
      baseRent: 9200,
      electricityEstimate: 450,
      maintenance: 0,
      wifi: 0,
      waterAndGenerator: 0,
      deposit: 9200,
      tenancyMonths: 11,
      depositBurdenPerMonth: 836,
      totalMonthlyOutgoing: 10486,
    },
    amenities: ["WiFi", "AC", "Food", "Laundry", "Hot Water", "CCTV", "Power Backup"],
    tags: ["Move-in Ready", "Food Included", "Video Verified"],
    verified: true,
    videoWalkthrough: true,
    foodIncluded: true,
    foodType: "Veg",
    moveInReadiness: "Immediate",
    genderPreference: "Co-living",
    status: "Available",
    roomsAvailable: 2,
    totalRooms: 14,
    views7d: 318,
    enquiriesCount: 24,
    comparesCount: 41,
    visitsCount: 11,
    rating: 4.8,
    reviews: [
      {
        id: "rev-1",
        tenantName: "Rohan Mehta",
        rating: 5,
        date: "14 days ago",
        comment: "Zero hidden charges — WiFi and housekeeping are genuinely included and reliable.",
        verifiedStay: true,
      },
      {
        id: "rev-2",
        tenantName: "Sneha Joshi",
        rating: 4.6,
        date: "1 month ago",
        comment: "Walkable to High Street, CCTV coverage at gate, peaceful floor.",
        verifiedStay: true,
      },
    ],
    owner: {
      id: "own-1",
      name: "Rajesh Deshmukh",
      verified: true,
      responseRate: "Replies in ~10 mins",
      phone: "+91 98230 11223",
    },
    rules: ["No loud music after 11 PM", "Visitors allowed 9 AM – 8 PM", "1 month notice period"],
    photos: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
    ],
    videos: [
      SAMPLE_PROPERTY_VIDEOS[0],
      SAMPLE_PROPERTY_VIDEOS[1],
    ],
    videoUrl: SAMPLE_PROPERTY_VIDEOS[0],
    priceDropped: true,
    previousRent: 9800,
    savedFolder: "Top 3",
    isDeleted: false,
  },
  {
    id: "prop-2",
    ownerId: "own-2",
    title: "GreenLeaf Studio Spaces",
    locality: "Baner, Pune",
    city: "Pune",
    address: "Pan Card Club Road, Baner, Pune 411045",
    distanceKm: 1.1,
    commuteMinutes: 12,
    nearestLandmark: "Pan Card Club Rd (400m)",
    roomType: "1BHK",
    rentScore: 86,
    scoreBreakdown: { price: 82, amenities: 89, safety: 90, reviews: 84 },
    cost: {
      baseRent: 11500,
      electricityEstimate: 700,
      maintenance: 600,
      wifi: 500,
      waterAndGenerator: 250,
      deposit: 0,
      tenancyMonths: 11,
      depositBurdenPerMonth: 0,
      totalMonthlyOutgoing: 13550,
    },
    amenities: ["WiFi", "AC", "Hot Water", "CCTV", "Parking", "Power Backup"],
    tags: ["No Deposit", "Move-in Ready", "Balcony"],
    verified: true,
    videoWalkthrough: true,
    foodIncluded: false,
    foodType: "Any",
    moveInReadiness: "Immediate",
    genderPreference: "Any",
    status: "Available",
    roomsAvailable: 1,
    totalRooms: 8,
    views7d: 264,
    enquiriesCount: 19,
    comparesCount: 29,
    visitsCount: 8,
    rating: 4.6,
    reviews: [
      {
        id: "rev-3",
        tenantName: "Ananya Verma",
        rating: 4.7,
        date: "3 weeks ago",
        comment: "Zero deposit saved ₹25k upfront. Bright rooms with good ventilation.",
        verifiedStay: true,
      },
    ],
    owner: {
      id: "own-2",
      name: "Meera Patil",
      verified: true,
      responseRate: "Replies in ~20 mins",
      phone: "+91 98230 44556",
    },
    rules: ["Pets allowed (cats/small dogs)", "Dedicated covered 2-wheeler parking"],
    photos: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800",
    ],
    videos: [
      SAMPLE_PROPERTY_VIDEOS[2],
      SAMPLE_PROPERTY_VIDEOS[3],
    ],
    videoUrl: SAMPLE_PROPERTY_VIDEOS[2],
    savedFolder: "Top 3",
    isDeleted: false,
  },
  {
    id: "prop-3",
    ownerId: "own-3",
    title: "MetroNest Co-Living",
    locality: "Hinjewadi Phase 1, Pune",
    city: "Pune",
    address: "Opp. Infosys Gate 2, Hinjewadi Phase 1, Pune 411057",
    distanceKm: 0.5,
    commuteMinutes: 6,
    nearestLandmark: "Infosys BTP Gate 2 (500m)",
    roomType: "PG",
    rentScore: 78,
    scoreBreakdown: { price: 84, amenities: 78, safety: 76, reviews: 74 },
    cost: {
      baseRent: 7200,
      electricityEstimate: 850,
      maintenance: 750,
      wifi: 400,
      waterAndGenerator: 300,
      deposit: 14000,
      tenancyMonths: 11,
      depositBurdenPerMonth: 1273,
      totalMonthlyOutgoing: 10773,
    },
    amenities: ["WiFi", "Food", "Laundry", "Hot Water", "CCTV"],
    tags: ["Budget Pick", "Walk to IT Park"],
    verified: true,
    videoWalkthrough: false,
    foodIncluded: true,
    foodType: "Any",
    moveInReadiness: "Within 7 Days",
    genderPreference: "Boys",
    status: "Available",
    roomsAvailable: 3,
    totalRooms: 20,
    views7d: 192,
    enquiriesCount: 15,
    comparesCount: 22,
    visitsCount: 6,
    rating: 4.2,
    reviews: [
      {
        id: "rev-4",
        tenantName: "Karthik Nair",
        rating: 4.1,
        date: "1 month ago",
        comment: "Base rent looks low at ₹7.2k, RentWise cost calculator accurately predicted ~₹9.5k utilities.",
        verifiedStay: true,
      },
    ],
    owner: {
      id: "own-3",
      name: "Suresh Jadhav",
      verified: true,
      responseRate: "Replies in ~1 hr",
      phone: "+91 98230 77889",
    },
    rules: ["Biometric gate entry", "1 month deposit refund SLA"],
    photos: [
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800",
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800",
    ],
    videos: [
      SAMPLE_PROPERTY_VIDEOS[4],
    ],
    videoUrl: SAMPLE_PROPERTY_VIDEOS[4],
    savedFolder: "Budget Options",
    isDeleted: false,
  },
  {
    id: "prop-4",
    ownerId: "own-4",
    title: "Oakwood Shared Heights",
    locality: "Wakad, Pune",
    city: "Pune",
    address: "Datta Mandir Road, Wakad, Pune 411057",
    distanceKm: 2.3,
    commuteMinutes: 16,
    nearestLandmark: "Wakad Chowk Metro (900m)",
    roomType: "Shared",
    rentScore: 54,
    scoreBreakdown: { price: 50, amenities: 58, safety: 60, reviews: 48 },
    cost: {
      baseRent: 8000,
      electricityEstimate: 950,
      maintenance: 900,
      wifi: 600,
      waterAndGenerator: 450,
      deposit: 20000,
      tenancyMonths: 11,
      depositBurdenPerMonth: 1818,
      totalMonthlyOutgoing: 12718,
    },
    amenities: ["Hot Water", "Parking"],
    tags: ["Within 30 Days", "Near Metro"],
    verified: false,
    videoWalkthrough: false,
    foodIncluded: false,
    foodType: "Any",
    moveInReadiness: "Within 30 Days",
    genderPreference: "Any",
    status: "Under Maintenance",
    roomsAvailable: 1,
    totalRooms: 6,
    views7d: 74,
    enquiriesCount: 4,
    comparesCount: 7,
    visitsCount: 2,
    rating: 3.4,
    reviews: [
      {
        id: "rev-5",
        tenantName: "Vikram Singh",
        rating: 3.3,
        date: "2 months ago",
        comment: "Extra maintenance and generator charges add up quickly.",
        verifiedStay: true,
      },
    ],
    owner: {
      id: "own-4",
      name: "Prashant Kulkarni",
      verified: false,
      responseRate: "Replies in ~4 hrs",
      phone: "+91 98230 99001",
    },
    rules: ["2 months security deposit", "No pets"],
    photos: ["https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800"],
    videos: [
      SAMPLE_PROPERTY_VIDEOS[5],
    ],
    videoUrl: SAMPLE_PROPERTY_VIDEOS[5],
    isDeleted: false,
  },
];

const SEED_ROOMMATES = [
  {
    id: "rm-1",
    name: "Kabir Sharma",
    age: 25,
    profession: "Product Designer · Balewadi",
    targetArea: "Baner, Pune",
    budgetMin: 7000,
    budgetMax: 11000,
    compatibility: 92,
    verified: true,
    bio: "Hybrid work schedule, loves clean shared spaces, vegetarian kitchen, quiet weekday nights.",
    tags: ["Night Owl", "Veg", "Hybrid", "Very Neat"],
    sleepSchedule: "Night Owl",
    diet: "Veg",
    workMode: "Hybrid",
    cleanliness: "Very Neat",
    connectedUserIds: [],
  },
  {
    id: "rm-2",
    name: "Siddharth Rao",
    age: 24,
    profession: "Backend Engineer · Hinjewadi",
    targetArea: "Baner / Wakad",
    budgetMin: 6500,
    budgetMax: 10000,
    compatibility: 86,
    verified: true,
    bio: "Works 3 days from office. Easygoing, splits groceries fairly, hits the gym at 7 PM.",
    tags: ["Flexible", "Veg", "Hybrid", "Balanced"],
    sleepSchedule: "Flexible",
    diet: "Veg",
    workMode: "Hybrid",
    cleanliness: "Very Neat",
    connectedUserIds: [],
  },
  {
    id: "rm-3",
    name: "Devansh Iyer",
    age: 26,
    profession: "Data Analyst · Baner",
    targetArea: "Baner, Pune",
    budgetMin: 8000,
    budgetMax: 13000,
    compatibility: 74,
    verified: true,
    bio: "Early morning runner, mostly WFH, prefers quiet mornings and clean kitchen counters.",
    tags: ["Early Riser", "Non-Veg", "WFH", "Moderate"],
    sleepSchedule: "Early Riser",
    diet: "Non-Veg",
    workMode: "WFH",
    cleanliness: "Moderate",
    connectedUserIds: [],
  },
];

const SEED_NOTIFICATIONS = [
  {
    id: "notif-1",
    userId: "global",
    category: "Price Drops",
    title: "Price dropped by ₹600/mo",
    body: "Sunshine Residency PG in Baner reduced base rent from ₹9,800 to ₹9,200.",
    timeAgo: "12m ago",
    unread: true,
    targetScreen: "ListingDetail",
    targetParams: { propertyId: "prop-1" },
  },
  {
    id: "notif-2",
    userId: "global",
    category: "Matches",
    title: "92% Roommate Match found",
    body: "Kabir Sharma is also searching near Balewadi High Street in your budget.",
    timeAgo: "1h ago",
    unread: true,
    targetScreen: "RoommateMatching",
  },
  {
    id: "notif-3",
    userId: "global",
    category: "Messages",
    title: "Rajesh Deshmukh replied",
    body: '"Yes, Room 204 is available for a visit tomorrow at 5 PM."',
    timeAgo: "3h ago",
    unread: true,
    targetScreen: "ChatRoom",
    targetParams: { threadId: "chat-1" },
  },
  {
    id: "notif-4",
    userId: "global",
    category: "Listings",
    title: "New No-Deposit 1BHK in Baner",
    body: "GreenLeaf Studio Spaces matches your ₹12k filter & has 86 Rent Score.",
    timeAgo: "1d ago",
    unread: false,
    targetScreen: "ListingDetail",
    targetParams: { propertyId: "prop-2" },
  },
];

const SEED_CHATS = [
  {
    id: "chat-1",
    userId: "global",
    name: "Rajesh Deshmukh",
    roleLabel: "Verified Landlord",
    propertyTitle: "Sunshine Residency PG",
    locality: "Baner",
    verified: true,
    unreadCount: 2,
    lastMessage: "Yes, Room 204 is available for a visit tomorrow at 5 PM.",
    lastMessageSender: "other",
    lastTimestamp: "10:38 AM",
    isLandlord: true,
    messages: [
      {
        id: "m-1",
        sender: "me",
        text: "Hi! Is Sunshine Residency PG still available for immediate move-in?",
        timestamp: "10:32 AM",
        read: true,
      },
      {
        id: "m-2",
        sender: "other",
        text: "Yes, Room 204 is available for a visit tomorrow at 5 PM.",
        timestamp: "10:38 AM",
      },
    ],
  },
  {
    id: "chat-2",
    userId: "global",
    name: "Kabir Sharma",
    roleLabel: "92% Roommate Match",
    locality: "Baner",
    verified: true,
    unreadCount: 1,
    lastMessage: "Want to check out the 2BHK on Pan Card Club Road together?",
    lastMessageSender: "other",
    lastTimestamp: "10:12 AM",
    isLandlord: false,
    messages: [
      {
        id: "m-3",
        sender: "other",
        text: "Hey Aarav! Saw we matched at 92% for Baner.",
        timestamp: "10:10 AM",
      },
      {
        id: "m-4",
        sender: "other",
        text: "Want to check out the 2BHK on Pan Card Club Road together?",
        timestamp: "10:12 AM",
      },
    ],
  },
  {
    id: "chat-3",
    userId: "global",
    name: "Rahul Sharma",
    roleLabel: "88% Roommate Match",
    locality: "Baner",
    verified: true,
    unreadCount: 0,
    lastMessage: "What move-in date works for you?",
    lastMessageSender: "me",
    lastTimestamp: "Yesterday",
    isLandlord: false,
    messages: [
      {
        id: "m-5",
        sender: "other",
        text: "Hi! Are you still looking for a shared flat near Balewadi High Street?",
        timestamp: "Yesterday",
        read: true,
      },
      {
        id: "m-6",
        sender: "me",
        text: "What move-in date works for you?",
        timestamp: "Yesterday",
        read: true,
      },
    ],
  },
  {
    id: "chat-4",
    userId: "global",
    name: "Meera Patil",
    roleLabel: "Verified Landlord",
    propertyTitle: "GreenLeaf Studio Spaces",
    locality: "Aundh",
    verified: true,
    unreadCount: 0,
    lastMessage: "The room is available for a visit this week.",
    lastMessageSender: "other",
    lastTimestamp: "Mon",
    isLandlord: true,
    messages: [
      {
        id: "m-7",
        sender: "other",
        text: "The room is available for a visit this week.",
        timestamp: "Mon",
        read: true,
      },
    ],
  },
  {
    id: "chat-5",
    userId: "global",
    name: "Sandeep Patil",
    roleLabel: "Verified Landlord",
    propertyTitle: "Oakwood Shared Heights",
    locality: "Wakad",
    verified: true,
    unreadCount: 0,
    lastMessage: "Thanks for sharing the details!",
    lastMessageSender: "me",
    lastTimestamp: "Sun",
    isLandlord: true,
    messages: [
      {
        id: "m-8",
        sender: "other",
        text: "Electricity is metered separately and WiFi is included.",
        timestamp: "Sun",
        read: true,
      },
      {
        id: "m-9",
        sender: "me",
        text: "Thanks for sharing the details!",
        timestamp: "Sun",
        read: true,
      },
    ],
  },
];

const SEED_TENANTS = [
  {
    id: "ten-1",
    ownerId: "global",
    name: "Rohan Mehta",
    phone: "+91 98111 22334",
    propertyTitle: "Sunshine Residency PG",
    roomLabel: "Room 102 · Single",
    moveInDate: "01 Jun 2025",
    leaseEndDate: "30 Apr 2026",
    daysToRenewal: 22,
    monthlyRent: 9200,
    paymentStatus: "Paid",
    lastPaidDate: "04 Nov 2026",
    isActive: true,
    reputationScore: 96,
    reminderSent: false,
  },
  {
    id: "ten-2",
    ownerId: "global",
    name: "Ananya Verma",
    phone: "+91 98222 33445",
    propertyTitle: "GreenLeaf Studio Spaces",
    roomLabel: "Unit 201 · 1BHK",
    moveInDate: "15 Aug 2025",
    leaseEndDate: "14 Jul 2026",
    daysToRenewal: 85,
    monthlyRent: 11500,
    paymentStatus: "Due Soon",
    lastPaidDate: "05 Oct 2026",
    isActive: true,
    reputationScore: 91,
    reminderSent: false,
  },
  {
    id: "ten-3",
    ownerId: "global",
    name: "Priya Nair",
    phone: "+91 98333 44556",
    propertyTitle: "Sunshine Residency PG",
    roomLabel: "Room 105 · Single",
    moveInDate: "01 May 2024",
    leaseEndDate: "31 Mar 2025",
    daysToRenewal: 0,
    monthlyRent: 9000,
    paymentStatus: "Paid",
    lastPaidDate: "02 Mar 2025",
    isActive: false,
    reputationScore: 98,
    reminderSent: false,
  },
];

const SEED_APP_CONFIGS = [
  {
    id: "app-config-android",
    platform: "android",
    isActive: true,
    latestVersion: "1.0.0",
    latestBuildNumber: 1,
    minSupportedVersion: "1.0.0",
    minSupportedBuildNumber: 1,
    forceUpdate: false,
    title: "New Update Available",
    message:
      "A newer version of RentWise is ready with faster listing search, Rent Score improvements, and bug fixes.",
    releaseNotes: [
      "Faster property search & Rent Score insights",
      "Improved real-time chat & booking reliability",
      "UI polish and stability fixes",
    ],
    updateUrl: "https://play.google.com/store/apps/details?id=com.rentwise_mobileapp",
    updateButtonLabel: "Update Now",
    laterButtonLabel: "Later",
    remindIntervalHours: 24,
    updatedBy: "seed",
  },
  {
    id: "app-config-ios",
    platform: "ios",
    isActive: true,
    latestVersion: "1.0.0",
    latestBuildNumber: 1,
    minSupportedVersion: "1.0.0",
    minSupportedBuildNumber: 1,
    forceUpdate: false,
    title: "New Update Available",
    message:
      "A newer version of RentWise is ready with faster listing search, Rent Score improvements, and bug fixes.",
    releaseNotes: [
      "Faster property search & Rent Score insights",
      "Improved real-time chat & booking reliability",
      "UI polish and stability fixes",
    ],
    updateUrl: "https://apps.apple.com/app/rentwise/id000000000",
    updateButtonLabel: "Update Now",
    laterButtonLabel: "Later",
    remindIntervalHours: 24,
    updatedBy: "seed",
  },
];

const seedCollection = async (repo, items) => {
  const existing = await repo.find({}, { limit: 5000 });
  const existingIds = new Set(existing.map((doc) => String(doc.id || doc._id)));
  const missing = items.filter((item) => !existingIds.has(String(item.id)));
  for (let i = 0; i < missing.length; i += 10) {
    const batch = missing.slice(i, i + 10);
    await Promise.all(
      batch.map((item) =>
        repo.create(item).catch((err) => {
          if (err?.code !== 11000) throw err;
        })
      )
    );
  }
};

const seedUsersCollection = async (users) => {
  const existing = await userRepo.find({}, { limit: 5000 });
  const existingIds = new Set(existing.map((u) => String(u.id || u._id)));
  const existingPhones = new Set(existing.map((u) => String(u.phone || "")).filter(Boolean));
  const existingEmails = new Set(existing.map((u) => String(u.email || "").toLowerCase()).filter(Boolean));

  const missing = users.filter(
    (u) =>
      !existingIds.has(String(u.id)) &&
      !existingPhones.has(String(u.phone || "")) &&
      !existingEmails.has(String(u.email || "").toLowerCase())
  );

  for (let i = 0; i < missing.length; i += 10) {
    const batch = missing.slice(i, i + 10);
    await Promise.all(
      batch.map((user) =>
        userRepo.create(user).catch((err) => {
          if (err?.code !== 11000) throw err;
        })
      )
    );
  }
};

const backfillPropertyVideos = async () => {
  const existingProps = await propertyRepo.find({ isDeleted: false });
  let idx = 0;
  for (const prop of existingProps) {
    const hasVideos = Array.isArray(prop.videos) && prop.videos.length > 0;
    if (!hasVideos) {
      const v1 = SAMPLE_PROPERTY_VIDEOS[idx % SAMPLE_PROPERTY_VIDEOS.length];
      const v2 = SAMPLE_PROPERTY_VIDEOS[(idx + 1) % SAMPLE_PROPERTY_VIDEOS.length];
      const videos = prop.videoUrl ? [prop.videoUrl, v1] : [v1, v2];
      await propertyRepo.updateById(prop.id, {
        videos,
        videoUrl: videos[0],
        videoWalkthrough: true,
      });
    }
    idx += 1;
  }
};

export const seedDatabase = async () => {
  const sharedPasswordHash = await hashPassword("RentWise@123");
  const bulk = buildBulkSeedData(sharedPasswordHash);

  await seedCollection(propertyRepo, [...SEED_PROPERTIES, ...bulk.properties]);
  await backfillPropertyVideos();
  await seedCollection(roommateRepo, [...SEED_ROOMMATES, ...bulk.roommates]);
  await seedCollection(notificationRepo, [...SEED_NOTIFICATIONS, ...bulk.notifications]);
  await seedCollection(chatRepo, [...SEED_CHATS, ...bulk.chats]);
  await seedCollection(tenantRepo, [...SEED_TENANTS, ...bulk.tenants]);
  await seedCollection(bookingRepo, bulk.bookings);
  await seedCollection(agreementRepo, bulk.agreements);
  await seedCollection(reviewRepo, bulk.reviews);
  await seedCollection(complaintRepo, bulk.complaints);
  await seedCollection(reportRepo, bulk.reports);
  await seedCollection(verificationRepo, bulk.verifications);
  await seedCollection(otpRepo, bulk.otps);
  await seedCollection(appConfigRepo, SEED_APP_CONFIGS);

  const existingDemoUser = await userRepo.findOne({
    $or: [
      { id: "user-demo-1" },
      { phone: "9876543210" },
      { email: "aarav.kulkarni@rentwise.in" },
    ],
  });
  if (!existingDemoUser) {
    await userRepo.create({
      id: "user-demo-1",
      name: "Aarav Kulkarni",
      phone: "9876543210",
      email: "aarav.kulkarni@rentwise.in",
      password: sharedPasswordHash,
      role: "tenant",
      age: "24",
      gender: "Male",
      city: "Pune",
      profession: "Software Engineer · Baner",
      bio: "Hybrid SDE working near Balewadi High Street. Clean, respectful, enjoys weekend badminton & coffee.",
      profilePhoto: "",
      verified: true,
      isPhoneVerified: true,
      isProfileCompleted: true,
      reputationScore: 94,
      roommateVisible: true,
      roommateVerifiedOnly: true,
      landlordMode: false,
      language: "English",
      notificationsEnabled: {
        priceDrops: true,
        newListings: true,
        bookings: true,
        messages: true,
        roommates: true,
      },
      preferences: {
        targetArea: "Baner, Pune",
        commuteRadiusKm: 2,
        budgetMin: 5000,
        budgetMax: 12000,
        roomTypes: ["Single", "PG"],
        sleepSchedule: "Night Owl",
        diet: "Veg",
        workMode: "Hybrid",
        cleanliness: "Very Neat",
        socialStyle: "Balanced",
        locationPermission: true,
        notificationPermission: true,
      },
      savedIds: ["prop-1", "prop-2"],
      compareIds: ["prop-1", "prop-2"],
      recentSearches: ["Baner, Pune", "Within 1km of Infosys BTP", "Balewadi High Street"],
    });
  }

  await seedUsersCollection(bulk.users);
};
