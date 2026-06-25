export interface Issue {
  id: number;
  image_url: string;
  description: string;
  category: 'Road' | 'Water' | 'Electricity' | 'Waste' | 'Other';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  summary: string;
  department: string;
  latitude: number | null;
  longitude: number | null;
  status: 'Reported' | 'Under Review' | 'Resolved';
  upvotes: number;
  verified: number; // 0 or 1
  created_at: string;
  reporter_email: string;
  reporter_name: string;
}

export interface LeaderboardEntry {
  email: string;
  name: string;
  hero_score: number;
  reports_count: number;
  verifications_count: number;
}

export interface DashboardStats {
  totalCount: number;
  resolvedCount: number;
  pendingCount: number;
  byCategory: { category: string; count: number }[];
  bySeverity: { severity: string; count: number }[];
  byStatus: { status: string; count: number }[];
  recentHotspots: { area: string; count: number; latitude: number; longitude: number }[];
}
