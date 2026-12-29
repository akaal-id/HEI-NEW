import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '../../lib/supabase';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SOURCES = ['brochure', 'newsletter'];

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

  if (email.length > 254 || !EMAIL_REGEX.test(email) || !SOURCES.includes(body.source)) {
    return NextResponse.json({ error: 'Invalid submission' }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase is not configured' }, { status: 500 });
  }

  // shortcut: no rate limit, add one if spam sign-ups appear
  const { error } = await supabase
    .from('email_leads')
    .upsert({ email, source: body.source }, { onConflict: 'email,source', ignoreDuplicates: true });

  if (error) {
    console.error('Error saving email lead:', error);
    return NextResponse.json({ error: 'Failed to save email' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
