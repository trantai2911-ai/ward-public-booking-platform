import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const state = searchParams.get('state');

  let returnTo = '/dat-lich';
  if (state) {
    try {
      const parsed = JSON.parse(decodeURIComponent(state));
      if (parsed.returnTo) returnTo = parsed.returnTo;
    } catch (e) {
      // ignore
    }
  }

  // Redirect back to return path after auth processing
  return NextResponse.redirect(new URL(returnTo, request.url));
}
