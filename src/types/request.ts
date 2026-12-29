export type Role = 'USER' | 'MANAGER' | 'ADMIN';

export type RequestStatus =
  | 'OPEN'
  | 'IN_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'COMPLETED';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface RequestItem {
  id: string;
  title: string;
  description: string;
  category: 'IT' | 'HR' | 'FINANCE' | 'OPERATIONS';
  priority: Priority;
  status: RequestStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  history: {
    status: RequestStatus;
    changedBy: Role;
    comment?: string;
    timestamp: string;
  }[];
}
