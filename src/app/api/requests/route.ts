import { NextResponse } from 'next/server';
import { requestsStore } from '@/lib/store';
import { createRequestSchema } from '@/lib/validation';
import { getRoleFromRequest } from '@/lib/auth';
import { RequestItem } from '@/types/request';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const category = searchParams.get('category');

  let results = [...requestsStore];

  if (status && status !== 'ALL') {
    results = results.filter((r) => r.status === status);
  }
  if (category && category !== 'ALL') {
    results = results.filter((r) => r.category === category);
  }

  results.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return NextResponse.json({ data: results });
}

export async function POST(req: Request) {
  try {
    const role = getRoleFromRequest(req);
    const body = await req.json();

    const parsed = createRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const newRequest: RequestItem = {
      id: `REQ-${1000 + requestsStore.length + 1}`,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      priority: parsed.data.priority,
      status: 'OPEN',
      createdBy: parsed.data.createdBy,
      createdAt: now,
      updatedAt: now,
      history: [
        {
          status: 'OPEN',
          changedBy: role,
          comment: 'Request created',
          timestamp: now,
        },
      ],
    };

    requestsStore.unshift(newRequest);

    return NextResponse.json({ data: newRequest }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }
}
