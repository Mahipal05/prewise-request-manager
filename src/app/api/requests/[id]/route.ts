import { NextResponse } from 'next/server';
import { requestsStore } from '@/lib/store';
import { getRoleFromRequest } from '@/lib/auth';
import { updateStatusSchema, validateWorkflowTransition } from '@/lib/validation';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const item = requestsStore.find((r) => r.id === id);

  if (!item) {
    return NextResponse.json({ error: 'Request not found' }, { status: 404 });
  }

  return NextResponse.json({ data: item });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const role = getRoleFromRequest(req);
    const body = await req.json();

    const item = requestsStore.find((r) => r.id === id);
    if (!item) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    const parsed = updateStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const validation = validateWorkflowTransition(
      item.status,
      parsed.data.status,
      role
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: validation.error?.startsWith('Forbidden') ? 403 : 422 }
      );
    }

    const now = new Date().toISOString();
    item.status = parsed.data.status;
    item.updatedAt = now;
    item.history.push({
      status: parsed.data.status,
      changedBy: role,
      comment: parsed.data.comment || `Status updated to ${parsed.data.status}`,
      timestamp: now,
    });

    return NextResponse.json({ data: item });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const role = getRoleFromRequest(req);

  if (role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Forbidden: only ADMIN can delete requests.' },
      { status: 403 }
    );
  }

  const index = requestsStore.findIndex((r) => r.id === id);
  if (index === -1) {
    return NextResponse.json({ error: 'Request not found' }, { status: 404 });
  }

  requestsStore.splice(index, 1);
  return NextResponse.json({ message: `Deleted ${id}` });
}
