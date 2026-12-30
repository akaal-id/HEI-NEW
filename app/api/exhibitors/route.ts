import { NextRequest, NextResponse } from 'next/server';
import { FIELDS, FORM_ENTRIES, isValid } from '../../data/exhibitorWizard';

const FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSfKEaHVS7Kymh0WWfF7lzhqFiPCnPvRmK0IqvZbTfUhSyNO2Q/formResponse';

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || FIELDS.some((field) => typeof body[field] !== 'string' || !isValid(field, body[field]))) {
    return NextResponse.json({ error: 'Invalid submission' }, { status: 400 });
  }
  // Hidden field that only bots fill in. shortcut: no rate limit, add one if spam appears
  if (body.website) return NextResponse.json({ success: true });

  const form = new URLSearchParams(FIELDS.map((field) => [FORM_ENTRIES[field], body[field].trim()]));
  try {
    // A closed or private form redirects, so only a direct 200 means the answer was stored.
    const response = await fetch(FORM_URL, {
      method: 'POST',
      body: form,
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 200) return NextResponse.json({ success: true });
    console.error('Google Form refused an exhibitor registration:', response.status);
  } catch (error) {
    console.error('Error sending an exhibitor registration:', error);
  }
  return NextResponse.json({ error: 'Failed to send' }, { status: 502 });
}
