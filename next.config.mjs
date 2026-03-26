/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Use output: 'standalone' for custom server compatibility
  output: 'standalone',
}

export default nextConfig
