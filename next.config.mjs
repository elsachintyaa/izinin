/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  experimental: {
    serverActions: { bodySizeLimit: 6 * 1024 * 1024 },
  },
};