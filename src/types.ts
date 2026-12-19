export type ReportType = 'lost' | 'found';

export type ReportStatus =
  | 'Lost'
  | 'Found'
  | 'Potential Match'
  | 'Claimed'
  | 'Returned'
  | 'Archived';

export type ReportVisibility = 'campus' | 'archived';

export type MatchStatus = 'pending_review' | 'confirmed' | 'dismissed';

export type ConfidenceLabel = 'Worth Reviewing' | 'Possible Match' | 'Strong Similarity';

export interface CampusReport {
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
  visibility: ReportVisibility;
  ownerUid: string;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReportContactInfo {
  ownerUid: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReportInquiry {
  id: string;
  reportId: string;
  senderUid: string;
  senderName: string;
  senderEmail: string;
  message: string;
  createdAt: string;
}

export interface AIMatchSuggestion {
  id: string;
  lostReportId: string;
  foundReportId: string;
  matchPercentage: number;
  confidenceLabel: ConfidenceLabel;
  reasoning: string;
  matchingFactors: string[];
  cautionaryNote?: string;
  status: MatchStatus;
  visibility: 'campus';
  createdByUid: string;
  reviewedByUid?: string;
  reviewedByName?: string;
  reviewNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnrichedAIMatch extends AIMatchSuggestion {
  lostReport: CampusReport;
  foundReport: CampusReport;
}

export interface MatchNotification {
  id: string;
  recipientUid: string;
  matchId: string;
  lostReportId: string;
  foundReportId: string;
  reportTitle: string;
  counterpartTitle: string;
  matchPercentage: number;
  read: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalLost: number;
  totalFound: number;
  openLost: number;
  openFound: number;
  potentialMatchCount: number;
  claimedCount: number;
  returnedCount: number;
  pendingMatchesCount: number;
}

export interface UserSession {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  emailVerified: boolean;
  isAdmin: boolean;
}
