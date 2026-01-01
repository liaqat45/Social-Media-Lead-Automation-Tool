
export enum LeadStatus {
  NEW = 'new',
  CONTACTED = 'contacted',
  CONVERTED = 'converted',
  ARCHIVED = 'archived'
}

export enum Platform {
  INSTAGRAM = 'instagram',
  FACEBOOK = 'facebook'
}

export interface Lead {
  id: string;
  name: string;
  username: string;
  platform: Platform;
  message: string;
  timestamp: string;
  status: LeadStatus;
  email?: string;
  aiSuggestedReply?: string;
}

export interface AnalyticsStats {
  totalLeads: number;
  conversionRate: number;
  platformDistribution: { platform: string; count: number }[];
  leadsOverTime: { date: string; count: number }[];
}
