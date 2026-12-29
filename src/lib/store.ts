import { RequestItem } from '@/types/request';

const globalForStore = globalThis as unknown as {
  requestsStore?: RequestItem[];
};

const initialData: RequestItem[] = [
  {
    id: 'REQ-1001',
    title: 'Upgrade Development Laptop RAM',
    description: 'Current 8GB RAM causes slow builds in Next.js and Docker containers. Requesting upgrade to 32GB.',
    category: 'IT',
    priority: 'HIGH',
    status: 'IN_REVIEW',
    createdBy: 'Srinivasa Rao',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    history: [
      {
        status: 'OPEN',
        changedBy: 'USER',
        comment: 'Initial request submitted',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        status: 'IN_REVIEW',
        changedBy: 'MANAGER',
        comment: 'Reviewing hardware budget with IT',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
  },
  {
    id: 'REQ-1002',
    title: 'Reimbursement for Cloud Certification',
    description: 'Passed AWS Certified Developer Associate exam. Attached invoice reference #AWS-9921.',
    category: 'FINANCE',
    priority: 'MEDIUM',
    status: 'OPEN',
    createdBy: 'Shankar M',
    createdAt: new Date(Date.now() - 43200000).toISOString(),
    updatedAt: new Date(Date.now() - 43200000).toISOString(),
    history: [
      {
        status: 'OPEN',
        changedBy: 'USER',
        comment: 'Initial request submitted',
        timestamp: new Date(Date.now() - 43200000).toISOString(),
      },
    ],
  },
];

export const requestsStore: RequestItem[] =
  globalForStore.requestsStore ?? initialData;

if (process.env.NODE_ENV !== 'production') {
  globalForStore.requestsStore = requestsStore;
}
