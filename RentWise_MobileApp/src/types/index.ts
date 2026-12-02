export type MainTabKey = 'Home' | 'Explore' | 'Compare' | 'Chat' | 'Profile';

export type RoomType = 'Single' | 'Double' | 'Triple' | 'Shared' | 'PG' | '1BHK' | 'Flat';
export type FoodPolicy = 'Any' | 'Veg' | 'Non-Veg' | 'Included';
export type DepositTerm = 'Any' | 'No Deposit' | 'Low Deposit' | 'Standard';
export type MoveInReadiness = 'Any' | 'Immediate' | 'Within 7 Days' | 'Within 30 Days';

export interface RentScoreBreakdown {
  price: number;
  amenities: number;
  safety: number;
  reviews: number;
}

export interface RealCostBreakdown {
  baseRent: number;
  electricityEstimate: number;
  maintenance: number;
  wifi: number;
  waterAndGenerator: number;
  deposit: number;
  tenancyMonths: number;
  depositBurdenPerMonth: number;
  totalMonthlyOutgoing: number;
}

export interface PropertyReview {
  id: string;
  tenantName: string;
  rating: number;
  date: string;
  comment: string;
  verifiedStay: boolean;
}

export interface PropertyOwner {
  id: string;
  name: string;
  verified: boolean;
  responseRate: string;
  phone: string;
}

export interface Property {
  id: string;
  title: string;
  locality: string;
  city: string;
  address: string;
  distanceKm: number;
  commuteMinutes: number;
  nearestLandmark: string;
  roomType: RoomType;
  rentScore: number;
  scoreBreakdown: RentScoreBreakdown;
  cost: RealCostBreakdown;
  amenities: string[];
  tags: string[];
  verified: boolean;
  videoWalkthrough: boolean;
  videoUrl?: string;
  videos?: string[];
  foodIncluded: boolean;
  foodType: FoodPolicy;
  moveInReadiness: Exclude<MoveInReadiness, 'Any'>;
  genderPreference: 'Any' | 'Boys' | 'Girls' | 'Co-living';
  status: 'Available' | 'Occupied' | 'Under Maintenance';
  roomsAvailable: number;
  totalRooms: number;
  views7d: number;
  enquiriesCount: number;
  comparesCount: number;
  visitsCount: number;
  rating: number;
  reviews: PropertyReview[];
  owner: PropertyOwner;
  rules: string[];
  photos: string[];
  priceDropped?: boolean;
  previousRent?: number;
  savedFolder?: string;
}

export interface RoommateProfile {
  id: string;
  name: string;
  age: number;
  profession: string;
  targetArea: string;
  budgetMin: number;
  budgetMax: number;
  compatibility: number;
  verified: boolean;
  bio: string;
  tags: string[];
  sleepSchedule: 'Night Owl' | 'Early Riser' | 'Flexible';
  diet: 'Veg' | 'Non-Veg' | 'Vegan';
  workMode: 'WFH' | 'Office' | 'Hybrid';
  cleanliness: 'Very Neat' | 'Moderate' | 'Relaxed';
  connected?: boolean;
}

export interface NotificationItem {
  id: string;
  category: 'Price Drops' | 'Bookings' | 'Messages' | 'Matches' | 'Listings';
  title: string;
  body: string;
  timeAgo: string;
  unread: boolean;
  targetScreen: string;
  targetParams?: Record<string, any>;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'other';
  text: string;
  timestamp: string;
  read?: boolean;
}

export interface ChatThread {
  id: string;
  name: string;
  roleLabel: string;
  propertyTitle?: string;
  locality?: string;
  verified: boolean;
  unreadCount: number;
  lastMessage: string;
  lastMessageSender?: 'me' | 'other';
  lastTimestamp: string;
  isLandlord: boolean;
  isPinned?: boolean;
  isArchived?: boolean;
  messages: ChatMessage[];
}

export interface BookingRecord {
  id: string;
  propertyId: string;
  propertyTitle: string;
  locality: string;
  roomType: string;
  moveInDate: string;
  leaseMonths: number;
  depositAmount: number;
  firstMonthRent: number;
  totalPaid: number;
  paymentMethod: string;
  paymentMode: 'Deposit + 1st Month' | 'Deposit Only';
  status: 'Visit Scheduled' | 'Pending Agreement' | 'Confirmed';
  agreementSigned: boolean;
  signedAt?: string;
  signatureText?: string;
  policeVerificationRequested?: boolean;
}

export interface TenantRecord {
  id: string;
  name: string;
  phone: string;
  propertyTitle: string;
  roomLabel: string;
  moveInDate: string;
  leaseEndDate: string;
  daysToRenewal: number;
  monthlyRent: number;
  paymentStatus: 'Paid' | 'Due Soon' | 'Overdue';
  lastPaidDate: string;
  isActive: boolean;
  reputationScore: number;
  reminderSent?: boolean;
}

export interface OnboardingPreferences {
  targetArea: string;
  commuteRadiusKm: number;
  budgetMin: number;
  budgetMax: number;
  roomTypes: RoomType[];
  sleepSchedule: 'Night Owl' | 'Early Riser' | 'Flexible';
  diet: 'Veg' | 'Non-Veg' | 'Vegan';
  workMode: 'WFH' | 'Office' | 'Hybrid';
  cleanliness: 'Very Neat' | 'Moderate' | 'Relaxed';
  socialStyle: 'Quiet' | 'Balanced' | 'Social';
  locationPermission: boolean;
  notificationPermission: boolean;
}

export interface FilterState {
  quickChip: 'All' | 'Move-in Ready' | 'No Deposit' | 'Food Included' | 'Verified Only';
  budgetMin: number;
  budgetMax: number;
  amenities: string[];
  foodPolicy: FoodPolicy;
  depositTerm: DepositTerm;
  roomTypes: RoomType[];
  moveInReadiness: MoveInReadiness;
}

export type NetworkStatus = 'online' | 'offline' | 'maintenance';

export interface AppUpdateConfig {
  id?: string;
  platform: 'android' | 'ios' | 'all';
  isActive: boolean;
  currentVersion: string;
  currentBuildNumber: number;
  latestVersion: string;
  latestBuildNumber: number;
  minSupportedVersion: string;
  minSupportedBuildNumber: number;
  updateAvailable: boolean;
  forceUpdate: boolean;
  title: string;
  message: string;
  releaseNotes: string[];
  updateUrl: string;
  updateButtonLabel: string;
  laterButtonLabel: string;
  remindIntervalHours: number;
  updatedAt?: string;
}

export interface PickedMedia {
  uri: string;
  name: string;
  type: string;
  size?: number;
}

export interface UserProfile {
  id?: string;
  name: string;
  phone: string;
  email: string;
  age: string;
  gender: string;
  role: 'Tenant' | 'Owner';
  city: string;
  profession: string;
  bio: string;
  profilePhoto?: string;
  verified: boolean;
  reputationScore: number;
  roommateVisible: boolean;
  roommateVerifiedOnly: boolean;
  landlordMode: boolean;
  language: 'English' | 'Hindi';
  notificationsEnabled: {
    priceDrops: boolean;
    newListings: boolean;
    bookings: boolean;
    messages: boolean;
    roommates: boolean;
  };
}
