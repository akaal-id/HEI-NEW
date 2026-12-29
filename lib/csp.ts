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
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data: https://images.unsplash.com https://res.cloudinary.com https://www.facebook.com https://*.supabase.co",
    "font-src 'self'",
    "connect-src 'self' https://vitals.vercel-insights.com https://www.facebook.com https://connect.facebook.net https://*.supabase.co",
    "frame-src 'self' https://www.google.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}
