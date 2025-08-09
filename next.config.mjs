/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true
  },
  eslint: {
    dirs: ["app", "components", "lib", "e2e"]
  },
  reactStrictMode: true,
  output: "standalone"
};

export default nextConfig;
