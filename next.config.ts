import type { NextConfig } from "next";

const securityHeaders=[
 {key:"X-Content-Type-Options",value:"nosniff"},
 {key:"X-Frame-Options",value:"DENY"},
 {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
 {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=(), payment=(), web-share=(self)"},
 // Framework-compatible baseline. A stricter script policy would require a separate nonce/SSG design.
 {key:"Content-Security-Policy",value:"frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'"},
];
const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
  images: { formats: ["image/avif", "image/webp"] },
  async headers(){
   return [
    {source:"/:path*",headers:securityHeaders},
    {source:"/admin/:path*",headers:[
     {key:"Cache-Control",value:"private, no-store, no-cache, max-age=0, must-revalidate"},
     {key:"X-Robots-Tag",value:"noindex, nofollow, noarchive"},
    ]},
   ];
  },
};
export default nextConfig;
