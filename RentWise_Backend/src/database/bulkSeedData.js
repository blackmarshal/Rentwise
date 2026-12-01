export const SAMPLE_PROPERTY_VIDEOS = [
  "https://www.w3schools.com/html/mov_bbb.mp4",
  "https://samplelib.com/lib/preview/mp4/sample-5s.mp4",
  "https://samplelib.com/lib/preview/mp4/sample-10s.mp4",
  "https://samplelib.com/lib/preview/mp4/sample-15s.mp4",
  "https://filesamples.com/samples/video/mp4/sample_640x360.mp4",
  "https://media.w3.org/2010/05/sintel/trailer.mp4",
];

const SAMPLE_PHOTOS = [
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800",
  "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800",
  "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800",
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800",
];

const PUNE_LOCALITIES = [
  { area: "Baner", landmark: "Balewadi High Street (650m)", pin: "411045" },
  { area: "Balewadi", landmark: "MITCON Institute (400m)", pin: "411045" },
  { area: "Hinjewadi Phase 1", landmark: "Infosys BTP Gate 2 (550m)", pin: "411057" },
  { area: "Hinjewadi Phase 2", landmark: "Wipro Circle Metro (700m)", pin: "411057" },
  { area: "Wakad", landmark: "Wakad Chowk Metro (600m)", pin: "411057" },
  { area: "Aundh", landmark: "Westend Mall (450m)", pin: "411007" },
  { area: "Kothrud", landmark: "Vanaz Metro Station (500m)", pin: "411038" },
  { area: "Viman Nagar", landmark: "Phoenix Marketcity (800m)", pin: "411014" },
  { area: "Kharadi", landmark: "EON IT Park (650m)", pin: "411014" },
  { area: "Magarpatta", landmark: "Seasons Mall (500m)", pin: "411028" },
  { area: "Koregaon Park", landmark: "Lane 7 North Main (350m)", pin: "411001" },
  { area: "Pashan", landmark: "NCL Innovation Park (750m)", pin: "411008" },
  { area: "Pimple Saudagar", landmark: "Kokate Chowk (500m)", pin: "411027" },
  { area: "Karve Nagar", landmark: "Cummins College (400m)", pin: "411052" },
  { area: "Bavdhan", landmark: "Chandni Chowk Hub (850m)", pin: "411021" },
  { area: "Sus", landmark: "Symbiosis Lavale Rd (900m)", pin: "411021" },
];

const PROPERTY_PREFIXES = [
  "CrestView", "VerdeNest", "SilverOak", "Aria", "Loomis", "Solstice", "Pinewood", "zenith",
  "HarborLine", "BreezeWay", "Saffron", "Emerald", "MapleCourt", "Horizon", "Cedar", "Velvet",
  "CloverLeaf", "UrbanHive", "TerraVista", "Aura", "Summit", "BlueBell", "Amber", "Willow",
  "IvoryTower", "Meadows", "Zenithia", "Orchid", "Cascade", "Tranquil", "Verve", "Solace",
];

const PROPERTY_SUFFIXES = [
  "Residency PG", "Studio Living", "Co-Living Hub", "Suites", "Apartments", "Homes", "Stay", "Enclave",
];

const ROOM_TYPES = ["Single", "Double", "Triple", "Shared", "PG", "1BHK", "Flat"];
const FOOD_TYPES = ["Veg", "Any", "Non-Veg"];
const MOVE_IN_LIST = ["Immediate", "Within 7 Days", "Within 30 Days"];
const GENDER_LIST = ["Co-living", "Boys", "Girls", "Any"];

const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Reyansh", "Ananya", "Diya",
  "Isha", "Kavya", "Meera", "Naina", "Pranav", "Rohan", "Saanvi", "Tanvi",
  "Karan", "Nikhil", "Pooja", "Ritika", "Saurabh", "Tushar", "Varun", "Yash",
  "Aditi", "Bhavna", "Chirag", "Deepak", "Ekta", "Farhan", "Gaurav", "Harsh",
];

const LAST_NAMES = [
  "Kulkarni", "Patil", "Deshmukh", "Joshi", "Sharma", "Nair", "Mehta", "Rao",
  "Iyer", "Verma", "Jadhav", "Bhosale", "Gokhale", "Shinde", "Sawant", "Chavan",
];

const PROFESSIONS = [
  "Software Engineer", "Product Designer", "Data Analyst", "QA Automation Lead",
  "Frontend Developer", "DevOps Engineer", "UX Researcher", "Business Analyst",
  "MBA Student", "Cloud Architect", "Mobile Developer", "Finance Associate",
];

const SLEEP_SCHEDULES = ["Night Owl", "Early Riser", "Flexible"];
const DIETS = ["Veg", "Non-Veg", "Vegan"];
const WORK_MODES = ["WFH", "Office", "Hybrid"];
const CLEANLINESS_LEVELS = ["Very Neat", "Moderate", "Relaxed"];

const pad2 = (n) => String(n).padStart(2, "0");

export const buildBulkSeedData = (hashedPassword) => {
  const count = 32;

  // 1. 32 Users
  const users = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const first = FIRST_NAMES[idx % FIRST_NAMES.length];
    const last = LAST_NAMES[idx % LAST_NAMES.length];
    const loc = PUNE_LOCALITIES[idx % PUNE_LOCALITIES.length];
    const isOwner = i % 3 === 0;
    return {
      id: `user-seed-${pad2(i)}`,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}.s${pad2(i)}@rentwise.in`,
      phone: `989010${pad2(i)}${pad2((i * 7) % 90 + 10)}`,
      password: hashedPassword,
      role: isOwner ? "owner" : "tenant",
      age: String(21 + (i % 12)),
      gender: i % 2 === 0 ? "Male" : "Female",
      city: "Pune",
      profession: `${PROFESSIONS[idx % PROFESSIONS.length]} · ${loc.area}`,
      bio: `Verified RentWise ${isOwner ? "host" : "resident"} in ${loc.area}, Pune looking for transparent & reliable rentals.`,
      profilePhoto: "",
      verified: true,
      isEmailVerified: i % 2 === 0,
      isPhoneVerified: true,
      isProfileCompleted: true,
      reputationScore: 84 + (i % 15),
      roommateVisible: !isOwner,
      roommateVerifiedOnly: true,
      landlordMode: isOwner,
      language: i % 5 === 0 ? "Hindi" : "English",
      notificationsEnabled: {
        priceDrops: true,
        newListings: true,
        bookings: true,
        messages: true,
        roommates: !isOwner,
      },
      preferences: {
        targetArea: `${loc.area}, Pune`,
        commuteRadiusKm: 1 + (i % 4),
        budgetMin: 6000 + (i % 4) * 1000,
        budgetMax: 11000 + (i % 5) * 1500,
        roomTypes: [ROOM_TYPES[idx % ROOM_TYPES.length], "PG"],
        sleepSchedule: SLEEP_SCHEDULES[idx % SLEEP_SCHEDULES.length],
        diet: DIETS[idx % DIETS.length],
        workMode: WORK_MODES[idx % WORK_MODES.length],
        cleanliness: CLEANLINESS_LEVELS[idx % CLEANLINESS_LEVELS.length],
        socialStyle: i % 2 === 0 ? "Balanced" : "Quiet",
        locationPermission: true,
        notificationPermission: true,
      },
      savedIds: [`prop-seed-${pad2(i)}`],
      compareIds: [`prop-seed-${pad2(i)}`],
      recentSearches: [`${loc.area}, Pune`, loc.landmark],
    };
  });

  // 2. 32 Properties (each includes real MP4 videos + walkthrough flag)
  const properties = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const loc = PUNE_LOCALITIES[idx % PUNE_LOCALITIES.length];
    const prefix = PROPERTY_PREFIXES[idx % PROPERTY_PREFIXES.length];
    const cleanPrefix = prefix.charAt(0).toUpperCase() + prefix.slice(1);
    const suffix = PROPERTY_SUFFIXES[idx % PROPERTY_SUFFIXES.length];
    const title = `${cleanPrefix} ${suffix}`;
    const roomType = ROOM_TYPES[idx % ROOM_TYPES.length];
    const baseRent = 6500 + (idx % 12) * 850;
    const deposit = i % 4 === 0 ? 0 : baseRent;
    const electricityEstimate = 400 + (idx % 5) * 120;
    const maintenance = i % 3 === 0 ? 0 : 350 + (idx % 4) * 150;
    const wifi = i % 2 === 0 ? 0 : 400;
    const waterAndGenerator = i % 4 === 0 ? 200 : 0;
    const tenancyMonths = 11;
    const depositBurdenPerMonth = Math.round(deposit / tenancyMonths);
    const totalMonthlyOutgoing =
      baseRent + electricityEstimate + maintenance + wifi + waterAndGenerator + depositBurdenPerMonth;

    const rentScore = 72 + ((i * 5) % 23);
    const amenities = ["WiFi", "Hot Water", "CCTV", "Power Backup"];
    if (i % 2 === 0) amenities.push("AC");
    if (i % 3 !== 0) amenities.push("Laundry");
    if (i % 4 !== 0) amenities.push("Parking");
    const foodIncluded = i % 2 === 1 || roomType === "PG";
    if (foodIncluded) amenities.push("Food");

    const v1 = SAMPLE_PROPERTY_VIDEOS[idx % SAMPLE_PROPERTY_VIDEOS.length];
    const v2 = SAMPLE_PROPERTY_VIDEOS[(idx + 2) % SAMPLE_PROPERTY_VIDEOS.length];
    const videos = i % 2 === 0 ? [v1, v2] : [v1];

    const p1 = SAMPLE_PHOTOS[idx % SAMPLE_PHOTOS.length];
    const p2 = SAMPLE_PHOTOS[(idx + 3) % SAMPLE_PHOTOS.length];
    const p3 = SAMPLE_PHOTOS[(idx + 5) % SAMPLE_PHOTOS.length];

    const ownerFirst = FIRST_NAMES[(idx + 4) % FIRST_NAMES.length];
    const ownerLast = LAST_NAMES[(idx + 6) % LAST_NAMES.length];
    const ownerId = `own-seed-${pad2(((idx % 10) + 1))}`;

    return {
      id: `prop-seed-${pad2(i)}`,
      ownerId,
      title,
      locality: `${loc.area}, Pune`,
      city: "Pune",
      address: `Lane ${(idx % 9) + 1}, Near ${loc.landmark}, ${loc.area}, Pune ${loc.pin}`,
      distanceKm: Number((0.4 + (idx % 18) * 0.2).toFixed(1)),
      commuteMinutes: 5 + (idx % 16),
      nearestLandmark: loc.landmark,
      roomType,
      rentScore,
      scoreBreakdown: {
        price: Math.min(96, rentScore + 2),
        amenities: Math.min(96, 70 + amenities.length * 3),
        safety: Math.min(96, 80 + (i % 14)),
        reviews: Math.min(95, 76 + (i % 16)),
      },
      cost: {
        baseRent,
        electricityEstimate,
        maintenance,
        wifi,
        waterAndGenerator,
        deposit,
        tenancyMonths,
        depositBurdenPerMonth,
        totalMonthlyOutgoing,
      },
      amenities,
      tags: [
        MOVE_IN_LIST[idx % MOVE_IN_LIST.length] === "Immediate" ? "Move-in Ready" : MOVE_IN_LIST[idx % MOVE_IN_LIST.length],
        deposit === 0 ? "No Deposit" : "Low Deposit",
        "Video Verified",
        ...(foodIncluded ? ["Food Included"] : []),
      ],
      verified: i % 9 !== 0,
      videoWalkthrough: true,
      videoUrl: videos[0],
      videos,
      foodIncluded,
      foodType: FOOD_TYPES[idx % FOOD_TYPES.length],
      moveInReadiness: MOVE_IN_LIST[idx % MOVE_IN_LIST.length],
      genderPreference: GENDER_LIST[idx % GENDER_LIST.length],
      status: i % 11 === 0 ? "Under Maintenance" : i % 14 === 0 ? "Occupied" : "Available",
      roomsAvailable: 1 + (i % 5),
      totalRooms: 6 + (i % 16),
      views7d: 85 + i * 11,
      enquiriesCount: 4 + (i % 20),
      comparesCount: 8 + (i % 25),
      visitsCount: 2 + (i % 12),
      rating: Number((4.0 + ((i % 9) * 0.1)).toFixed(1)),
      reviews: [
        {
          id: `rev-inline-${pad2(i)}`,
          tenantName: `${FIRST_NAMES[(idx + 2) % FIRST_NAMES.length]} ${LAST_NAMES[(idx + 3) % LAST_NAMES.length]}`,
          rating: Number((4.2 + (i % 7) * 0.1).toFixed(1)),
          date: `${2 + (i % 20)} days ago`,
          comment: `Clean rooms near ${loc.landmark}. Walkthrough video accurately matches the actual apartment.`,
          verifiedStay: true,
        },
      ],
      owner: {
        id: ownerId,
        name: `${ownerFirst} ${ownerLast}`,
        verified: true,
        responseRate: `Replies in ~${10 + (i % 25)} mins`,
        phone: `+91 9823${pad2(i)} ${1100 + i}`,
      },
      rules: [
        "1 month notice period",
        deposit === 0 ? "Zero brokerage & zero deposit plan" : "Refundable within 7 days of checkout",
        "Quiet hours after 11 PM",
      ],
      photos: [p1, p2, p3],
      priceDropped: i % 5 === 0,
      previousRent: i % 5 === 0 ? baseRent + 600 : undefined,
      isDeleted: false,
    };
  });

  // 3. 32 RoommateProfiles
  const roommates = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const first = FIRST_NAMES[(idx + 3) % FIRST_NAMES.length];
    const last = LAST_NAMES[(idx + 5) % LAST_NAMES.length];
    const loc = PUNE_LOCALITIES[idx % PUNE_LOCALITIES.length];
    const sleepSchedule = SLEEP_SCHEDULES[idx % SLEEP_SCHEDULES.length];
    const diet = DIETS[idx % DIETS.length];
    const workMode = WORK_MODES[idx % WORK_MODES.length];
    const cleanliness = CLEANLINESS_LEVELS[idx % CLEANLINESS_LEVELS.length];
    const budgetMin = 6000 + (idx % 6) * 500;
    return {
      id: `rm-seed-${pad2(i)}`,
      name: `${first} ${last}`,
      age: 22 + (idx % 9),
      profession: `${PROFESSIONS[(idx + 2) % PROFESSIONS.length]} · ${loc.area}`,
      targetArea: `${loc.area}, Pune`,
      budgetMin,
      budgetMax: budgetMin + 4000,
      compatibility: 72 + ((i * 3) % 26),
      verified: i % 7 !== 0,
      bio: `${workMode} professional seeking a friendly flatmate in ${loc.area}. Enjoys weekend cycling, tidy common areas, and fair utility splits.`,
      tags: [sleepSchedule, diet, workMode, cleanliness],
      sleepSchedule,
      diet,
      workMode,
      cleanliness,
      connectedUserIds: [],
    };
  });

  // 4. 32 Notifications
  const NOTIF_CATEGORIES = ["Price Drops", "Bookings", "Messages", "Matches", "Listings"];
  const notifications = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const prop = properties[idx];
    const category = NOTIF_CATEGORIES[idx % NOTIF_CATEGORIES.length];
    const isUnread = i <= 14;
    return {
      id: `notif-seed-${pad2(i)}`,
      userId: "global",
      category,
      title:
        category === "Price Drops"
          ? `Price dropped on ${prop.title}`
          : category === "Bookings"
          ? `Visit slot open at ${prop.title}`
          : category === "Messages"
          ? `${prop.owner.name} shared a walkthrough clip`
          : category === "Matches"
          ? `New ${80 + (i % 15)}% roommate match in ${prop.locality}`
          : `Video-verified listing in ${prop.locality}`,
      body: `${prop.title} in ${prop.locality} (${prop.roomType}) starts at ₹${prop.cost.baseRent}/mo with video tour ready.`,
      timeAgo: i <= 6 ? `${i * 8}m ago` : i <= 18 ? `${i - 4}h ago` : `${i - 17}d ago`,
      unread: isUnread,
      targetScreen: category === "Matches" ? "RoommateMatching" : "ListingDetail",
      targetParams: { propertyId: prop.id },
    };
  });

  // 5. 32 ChatThreads
  const chats = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const prop = properties[idx];
    const rm = roommates[idx];
    const isLandlord = i % 3 !== 0;
    const unreadCount = i <= 10 ? (i % 3) + 1 : 0;
    const lastMessageSender = i % 2 === 0 ? "other" : "me";
    const lastMessage =
      lastMessageSender === "other"
        ? isLandlord
          ? `Walkthrough video & Room ${(i % 5) + 101} details are ready for ${prop.title}.`
          : `Hey! Want to tour apartments in ${rm.targetArea} this weekend?`
        : "Thanks! Let's finalize the visit timing tomorrow.";

    return {
      id: `chat-seed-${pad2(i)}`,
      userId: "global",
      name: isLandlord ? prop.owner.name : rm.name,
      roleLabel: isLandlord ? "Verified Landlord" : `${rm.compatibility}% Roommate Match`,
      propertyTitle: isLandlord ? prop.title : undefined,
      locality: prop.locality.split(",")[0],
      verified: true,
      unreadCount,
      lastMessage,
      lastMessageSender,
      lastTimestamp: i <= 8 ? `${9 + (i % 3)}:${pad2((i * 7) % 55)} AM` : `${i % 6 + 1}d ago`,
      isLandlord,
      isPinned: i <= 2,
      isArchived: false,
      isDeleted: false,
      reported: false,
      messages: [
        {
          id: `msg-${pad2(i)}-a`,
          sender: "other",
          text: isLandlord
            ? `Hi! ${prop.title} in ${prop.locality} has ${prop.roomsAvailable} unit(s) open.`
            : `Hi! Saw we share ${rm.targetArea} preferences on RentWise.`,
          timestamp: "10:05 AM",
          read: true,
        },
        {
          id: `msg-${pad2(i)}-b`,
          sender: lastMessageSender,
          text: lastMessage,
          timestamp: "10:18 AM",
          read: unreadCount === 0,
        },
      ],
    };
  });

  // 6. 32 TenantRecords
  const PAYMENT_STATUSES = ["Paid", "Paid", "Due Soon", "Overdue"];
  const tenants = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const user = users[idx];
    const prop = properties[idx];
    const paymentStatus = PAYMENT_STATUSES[idx % PAYMENT_STATUSES.length];
    return {
      id: `ten-seed-${pad2(i)}`,
      ownerId: "global",
      name: user.name,
      phone: `+91 ${user.phone}`,
      propertyTitle: prop.title,
      roomLabel: `Room ${100 + i} · ${prop.roomType}`,
      moveInDate: `${pad2((i % 20) + 1)} Jul 2026`,
      leaseEndDate: `${pad2((i % 20) + 1)} Jun 2027`,
      daysToRenewal: 15 + (i * 5) % 180,
      monthlyRent: prop.cost.baseRent,
      paymentStatus,
      lastPaidDate: paymentStatus === "Overdue" ? "03 Sep 2026" : "05 Nov 2026",
      isActive: i % 8 !== 0,
      reputationScore: 82 + (i % 17),
      reminderSent: paymentStatus !== "Paid" && i % 2 === 0,
      flags: [],
    };
  });

  // 7. 32 Bookings
  const BOOKING_STATUSES = ["Visit Scheduled", "Pending Agreement", "Confirmed"];
  const PAYMENT_METHODS = ["UPI (GPay)", "UPI (PhonePe)", "NetBanking", "Card"];
  const bookings = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const prop = properties[idx];
    const user = users[idx];
    const status = BOOKING_STATUSES[idx % BOOKING_STATUSES.length];
    const agreementSigned = status === "Confirmed";
    const totalPaid =
      status === "Visit Scheduled"
        ? 0
        : prop.cost.deposit + prop.cost.baseRent;
    return {
      id: `RW-9100${pad2(i)}`,
      userId: i <= 8 ? "user-demo-1" : user.id,
      propertyId: prop.id,
      propertyTitle: prop.title,
      locality: prop.locality,
      roomType: prop.roomType,
      moveInDate: `${pad2((i % 25) + 1)}-12-2026`,
      leaseMonths: 11,
      depositAmount: prop.cost.deposit,
      firstMonthRent: prop.cost.baseRent,
      totalPaid,
      paymentMethod: PAYMENT_METHODS[idx % PAYMENT_METHODS.length],
      paymentMode: "Deposit + 1st Month",
      paymentTransactionId: totalPaid > 0 ? `TXN-SEED-${pad2(i)}` : "",
      paymentStatus: totalPaid > 0 ? "paid" : "free_visit",
      status,
      agreementSigned,
      signedAt: agreementSigned ? "2026-11-28T10:30:00.000Z" : undefined,
      signatureText: agreementSigned ? user.name : undefined,
      policeVerificationRequested: agreementSigned,
    };
  });

  // 8. 32 Agreements
  const agreements = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const booking = bookings[idx];
    const prop = properties[idx];
    const user = users[idx];
    const status = i % 6 === 0 ? "draft" : i % 15 === 0 ? "terminated" : "signed";
    return {
      id: `agr-seed-${pad2(i)}`,
      bookingId: booking.id,
      userId: booking.userId,
      propertyId: prop.id,
      propertyTitle: prop.title,
      locality: prop.locality,
      roomType: prop.roomType,
      tenantName: i <= 8 ? "Aarav Kulkarni" : user.name,
      ownerName: prop.owner.name,
      moveInDate: booking.moveInDate,
      leaseMonths: 11,
      monthlyRent: prop.cost.baseRent,
      securityDeposit: prop.cost.deposit,
      signatureText: status === "draft" ? "" : user.name,
      signedAt: status === "draft" ? "" : "2026-11-28T11:00:00.000Z",
      ipAddress: "127.0.0.1",
      policeVerificationRequested: status === "signed",
      status,
      documentHtml: `<html><body><h2>RentWise Lease Agreement ${booking.id}</h2><p>${prop.title} - ${prop.locality}</p></body></html>`,
    };
  });

  // 9. 32 Reviews
  const REVIEW_SNIPPETS = [
    "Transparent pricing with exact electricity estimates and prompt owner support.",
    "Super clean common areas and reliable high-speed WiFi for WFH days.",
    "Walkthrough video was spot-on — zero surprises when visiting in person.",
    "Safe neighborhood with CCTV entrance and quick maintenance turnaround.",
    "Fair deposit terms and friendly roommates in the building.",
  ];
  const reviews = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const prop = properties[idx];
    const user = users[idx];
    return {
      id: `rev-seed-${pad2(i)}`,
      propertyId: prop.id,
      userId: user.id,
      tenantName: user.name,
      rating: 4 + (i % 2 === 0 ? 1 : 0),
      comment: `${REVIEW_SNIPPETS[idx % REVIEW_SNIPPETS.length]} (${prop.locality})`,
      verifiedStay: true,
      helpfulCount: i % 9,
      date: `${1 + (i % 21)} days ago`,
      isDeleted: false,
    };
  });

  // 10. 32 Complaints
  const COMPLAINT_CATS = ["Maintenance", "Billing", "Deposit", "Safety", "Noise", "Other"];
  const COMPLAINT_PRIOS = ["Low", "Medium", "High"];
  const COMPLAINT_STATUSES = ["Open", "In Progress", "Resolved", "Closed"];
  const complaints = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const prop = properties[idx];
    const user = users[idx];
    const category = COMPLAINT_CATS[idx % COMPLAINT_CATS.length];
    const status = COMPLAINT_STATUSES[idx % COMPLAINT_STATUSES.length];
    return {
      id: `comp-seed-${pad2(i)}`,
      userId: i <= 6 ? "user-demo-1" : user.id,
      propertyId: prop.id,
      propertyTitle: prop.title,
      category,
      title: `${category} check requested at ${prop.title}`,
      description: `Resident ticket #${pad2(i)} for ${category.toLowerCase()} inspection in unit ${(i % 4) + 101}, ${prop.locality}.`,
      priority: COMPLAINT_PRIOS[idx % COMPLAINT_PRIOS.length],
      attachments: [prop.photos[0]],
      status,
      resolutionNote: status === "Resolved" || status === "Closed" ? "Addressed by facility team within SLA." : "",
      isDeleted: false,
    };
  });

  // 11. 32 Reports
  const REPORT_TARGETS = ["property", "chat", "user", "review", "tenant"];
  const REPORT_STATUSES = ["open", "reviewed", "resolved"];
  const reports = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const targetType = REPORT_TARGETS[idx % REPORT_TARGETS.length];
    const targetId =
      targetType === "property"
        ? properties[idx].id
        : targetType === "chat"
        ? chats[idx].id
        : targetType === "user"
        ? users[idx].id
        : targetType === "review"
        ? reviews[idx].id
        : tenants[idx].id;
    const status = REPORT_STATUSES[idx % REPORT_STATUSES.length];
    return {
      id: `rep-seed-${pad2(i)}`,
      reporterId: i <= 6 ? "user-demo-1" : users[(idx + 1) % count].id,
      targetType,
      targetId,
      reason: `Routine quality audit #${pad2(i)} (${targetType})`,
      details: `Automated moderation check submitted for ${targetType} ${targetId}.`,
      status,
      resolutionNote: status === "resolved" ? "Verified compliant with RentWise guidelines." : "",
    };
  });

  // 12. 32 Verifications
  const VERIF_STATUSES = ["approved", "approved", "pending", "rejected"];
  const verifications = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const isProperty = i % 3 !== 0;
    const prop = properties[idx];
    const user = users[idx];
    const status = VERIF_STATUSES[idx % VERIF_STATUSES.length];
    return {
      id: `ver-seed-${pad2(i)}`,
      targetType: isProperty ? "property" : "user",
      targetId: isProperty ? prop.id : user.id,
      submittedBy: isProperty ? prop.ownerId : user.id,
      documentUrls: [prop.photos[0], prop.photos[1]],
      videoWalkthroughUrl: prop.videos[0],
      riskScore: status === "rejected" ? 68 : 8 + (i % 15),
      flags: status === "rejected" ? ["Lighting blurry in washroom clip"] : [],
      status,
      reviewerNote:
        status === "approved"
          ? "Walkthrough video and ownership docs verified."
          : status === "pending"
          ? "Queued for automated KYC & geo-tag verification."
          : "Please upload a clearer walkthrough clip.",
      reviewedBy: status === "pending" ? undefined : "admin-1",
      reviewedAt: status === "pending" ? undefined : "2026-11-29T12:00:00.000Z",
    };
  });

  // 13. 32 OtpCodes
  const otps = Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const user = users[idx];
    return {
      id: `otp-seed-${pad2(i)}`,
      phone: user.phone,
      code: String(100000 + ((i * 7919) % 899999)),
      purpose: i % 4 === 0 ? "register" : "login",
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      verified: true,
    };
  });

  return {
    users,
    properties,
    roommates,
    notifications,
    chats,
    tenants,
    bookings,
    agreements,
    reviews,
    complaints,
    reports,
    verifications,
    otps,
  };
};
