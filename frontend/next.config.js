/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    // Server-side proxy: in Docker use API_SERVER_URL (backend container); else NEXT_PUBLIC_API_URL / localhost
    const apiUrl =
      process.env.API_SERVER_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:4000";
    return [
      { source: "/api/v1/:path*", destination: `${apiUrl}/api/v1/:path*` },
      { source: "/api/vuln/:path*", destination: `${apiUrl}/api/vuln/:path*` },
    ];
  },
};

module.exports = nextConfig;
