const isDev = process.env.NODE_ENV === "development";

export function buildContentSecurityPolicy(nonce: string): string {
  return [
    "default-src 'self'",
    [
      "script-src 'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      isDev ? "'unsafe-eval'" : null,
      "https://connect.facebook.net",
      "https://va.vercel-scripts.com",
    ]
      .filter(Boolean)
      .join(" "),
    // gstatic, googleapis and translate.google.com: Google Translate (LanguageSwitcher).
    "style-src 'self' 'unsafe-inline' https://www.gstatic.com",
    "img-src 'self' blob: data: https://images.unsplash.com https://res.cloudinary.com https://www.facebook.com https://*.supabase.co https://www.gstatic.com https://fonts.gstatic.com https://www.google.com https://translate.google.com https://translate.googleapis.com",
    "font-src 'self'",
    "connect-src 'self' https://vitals.vercel-insights.com https://www.facebook.com https://connect.facebook.net https://*.supabase.co https://translate.googleapis.com https://translate-pa.googleapis.com",
    "frame-src 'self' https://www.google.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}
