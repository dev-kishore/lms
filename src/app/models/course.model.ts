export type ApprovalStatus = 'pending-lead' | 'pending-admin' | 'approved' | 'rejected';

export interface ApprovalInfo {
  approved: boolean;
  approvedBy: string | null;
  approvedDate: string | null;
}

export interface CourseApprovals {
  lead: ApprovalInfo;
  admin: ApprovalInfo;
}

export interface Course {
  id?: string;
  courseName: string;
  duration: number;
  description: string;
  technology: string;
  launchUrl: string;
  approvalStatus: ApprovalStatus;
  approvals: CourseApprovals;
  createdBy: number;
  createdDate: string;
}

export interface CourseSearchFilter {
  technology?: string;
  minDuration?: number;
  maxDuration?: number;
  searchTerm?: string;
}
