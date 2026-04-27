/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required: Three.js / react-three-fiber need transpilation in Next 14
  transpilePackages: ['three'],
  // Disable server-side rendering for pages that use Three.js / WebGL
  // (handled at the component level with 'use client' + dynamic imports)
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
}

module.exports = nextConfig
