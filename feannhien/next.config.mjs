/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  
  // Expose env variables to Edge Runtime (middleware)
  env: {
    JWT_SECRET: process.env.JWT_SECRET,
  },

  // Allow images from backend server
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: '/uploads/**',
      },
    ],
    unoptimized: true, // Disable image optimization for development
  },

  // Disable styled-jsx to avoid SSR issues
  compiler: {
    styledJsx: false,
  },
};

export default nextConfig;
