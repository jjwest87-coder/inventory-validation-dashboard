import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentStaff } from '@/lib/auth';
import { isValidYearMonth } from '@/lib/inventory';

/** Saves the reason / re-count confirmation for a 확인필요 판정. */
export async function POST(request: Request) {
  const staff = await getCurrentStaff();
  if (!staff) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const itemId = Number(body?.itemId);
  const yearMonth = body?.yearMonth;
  const rawReason = typeof body?.reason === 'string' ? body.reason.trim() : '';
  const recountConfirmed = Boolean(body?.recountConfirmed);

  if (!Number.isFinite(itemId) || !isValidYearMonth(yearMonth) || rawReason.length > 500) {
    return NextResponse.json({ error: '입력값이 올바르지 않습니다.' }, { status: 400 });
  }

  const where = { itemId_yearMonth: { itemId, yearMonth } };
  const existing = await db.monthlyRecord.findUnique({ where });
  if (!existing || existing.actualCount == null) {
    return NextResponse.json({ error: '실사 수량이 먼저 저장되어야 합니다.' }, { status: 400 });
  }

  const record = await db.monthlyRecord.updateCheck({
    where,
    data: { checkReason: rawReason || null, recountConfirmed, checkedBy: staff.id },
  });

  return NextResponse.json({
    ok: true,
    checkReason: record?.checkReason ?? null,
    recountConfirmed: record?.recountConfirmed ?? false,
    checkedByName: staff.name,
    checkedAt: record?.checkedAt ?? null,
  });
}
