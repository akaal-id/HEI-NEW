import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '../../../lib/supabaseServerAuth';
import { getSupabaseAdminClient, PUBLIC_CONTENT_TAG } from '../../../lib/supabase';
import { heroSlideInputToRow, type HeroSlideInput } from '../../../lib/heroSlides';

export async function GET() {
  if (!(await getAuthenticatedAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase is not configured' }, { status: 500 });
  }

  const { data, error } = await supabase
    .from('hero_slides')
    .select('*')
    .order('position', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ slides: data });
}

export async function POST(request: NextRequest) {
  if (!(await getAuthenticatedAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase is not configured' }, { status: 500 });
  }

  const input = (await request.json()) as HeroSlideInput;
  const { data, error } = await supabase
    .from('hero_slides')
    .insert(heroSlideInputToRow(input))
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateTag(PUBLIC_CONTENT_TAG, { expire: 0 });
  return NextResponse.json({ slide: data });
}
