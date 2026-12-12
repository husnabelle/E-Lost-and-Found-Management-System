export type Language = 'en' | 'bm';

export type UserRole = 'student' | 'security' | 'admin';

export type ItemType = 'Lost' | 'Found';

export type ItemStatus = 'Open' | 'In Custody' | 'Returned' | 'Closed' | 'Expired';

export type ClaimStatus = 'Pending' | 'Approved' | 'Rejected' | 'Collected';

export type PageRoute =
  | 'landing'
  | 'feed'
  | 'report'
  | 'item-detail'
  | 'my-reports'
  | 'profile'
  | 'staff-claims'
  | 'staff-custody'
  | 'staff-walkin'
  | 'admin-dashboard'
  | 'admin-seed';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  faculty?: string;
  avatarUrl?: string;
  isDemo?: boolean;
}

export interface LostFoundItem {
  id: string;
  itemCode: string;
  type: ItemType;
  status: ItemStatus;
  title: string;
  category: string;
  location: string;
  locationDetail?: string;
  dateTimeLabel: string;
  colour?: string;
  brand?: string;
  description?: string;
  photoUrl?: string;
  isSensitive: boolean;
  reporterUid: string;
  reporterName: string;
  verificationQuestion: string;
  shelfCode?: string;
  custodyOfficer?: string;
  isSeed: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ItemPrivateVerification {
  reporterUid: string;
  privateAnswer: string;
  custodyNotes?: string;
}

export interface ItemClaim {
  id: string;
  claimCode: string;
  itemId: string;
  itemTitle: string;
  itemPhotoUrl?: string;
  itemLocation: string;
  claimantUid: string;
  claimantName: string;
  claimantAnswer: string;
  ownershipDescription: string;
  status: ClaimStatus;
  reviewedBy?: string;
  reviewNotes?: string;
  isSeed: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface AuditLog {
  id: string;
  action: string;
  actorUid: string;
  actorName: string;
  targetSummary: string;
  timestampLabel: string;
  isSeed: boolean;
  createdAtMs: number;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  targetRoute?: PageRoute;
  targetItemId?: string;
}
