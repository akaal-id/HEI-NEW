import type { NextConfig } from "next";
import path from "path";

const securityHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

// Next resolves distDir via path.join(projectRoot, distDir), so absolute paths like
// `/var/folders/.../hei-2026-next` incorrectly become `project/var/folders/...`.
function resolveDistDir(distDir: string): string {
  const absoluteDistDir = path.resolve(distDir);
  return path.isAbsolute(distDir)
    ? path.relative(__dirname, absoluteDistDir)
    : distDir;
}

const nextConfig: NextConfig = {
  // Optional: set NEXT_DIST_DIR=/tmp/hei-2026-next in `npm run dev` for iCloud Drive repos.
  ...(process.env.NEXT_DIST_DIR
    ? { distDir: resolveDistDir(process.env.NEXT_DIST_DIR) }
    : {}),
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      // Only the exhibitor registration came back; links to the other removed forms and the Cultural Festival go home.
      ...[
        '/register',
        '/register/:path((?!exhibitor$).+)',
        '/ots',
        '/programs/hei-talk/register',
        '/programs/culture-festival/:path*',
      ].map((source) => ({ source, destination: '/', permanent: false })),
      {
        source: '/programs/investment',
        destination: '/programs',
        permanent: true,
      },
      {
        source: '/programs/business-matching',
        destination: 'https://business.halalexpoindonesia.com',
        permanent: false,
      },
    ];
  },
  images: {
    localPatterns: [
      { pathname: '/**' }, // allow all local images (e.g. /images/** , /D8-assets/** , /icon/** , /Partner Logo/**); search omitted = query strings allowed
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'izydyczusfxjllniuzba.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  // Configure Turbopack root to resolve multiple lockfiles warning
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
