import { z } from 'zod';
import { RequestStatus, Role } from '@/types/request';

export const createRequestSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
  category: z.enum(['IT', 'HR', 'FINANCE', 'OPERATIONS']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  createdBy: z.string().min(2, 'Creator name is required'),
});

export const updateStatusSchema = z.object({
  status: z.enum(['OPEN', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'COMPLETED']),
  comment: z.string().max(300).optional(),
});

// Fixed status workflow transitions
export const ALLOWED_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  OPEN: ['IN_REVIEW', 'REJECTED'],
  IN_REVIEW: ['APPROVED', 'REJECTED'],
  APPROVED: ['COMPLETED'],
  REJECTED: ['OPEN'],
  COMPLETED: [],
};

// Role permissions for transitioning to a target status
export const ROLE_ALLOWED_STATUSES: Record<Role, RequestStatus[]> = {
  USER: ['OPEN'],
  MANAGER: ['IN_REVIEW', 'APPROVED', 'REJECTED'],
  ADMIN: ['OPEN', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'COMPLETED'],
};

export function validateWorkflowTransition(
  currentStatus: RequestStatus,
  nextStatus: RequestStatus,
  role: Role
): { valid: boolean; error?: string } {
  if (currentStatus === nextStatus) {
    return { valid: false, error: `Request is already in ${currentStatus} status.` };
  }

  const allowedNext = ALLOWED_TRANSITIONS[currentStatus];
  if (!allowedNext.includes(nextStatus)) {
    return {
      valid: false,
      error: `Invalid workflow transition: cannot move from ${currentStatus} to ${nextStatus}. Allowed: ${allowedNext.join(', ') || 'None'}.`,
    };
  }

  const roleAllowed = ROLE_ALLOWED_STATUSES[role];
  if (!roleAllowed.includes(nextStatus)) {
    return {
      valid: false,
      error: `Forbidden: role ${role} is not permitted to set status to ${nextStatus}.`,
    };
  }

  return { valid: true };
}
