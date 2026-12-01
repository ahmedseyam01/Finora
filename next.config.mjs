/** @type {import('next').NextConfig} */
// إعدادات Next.js
// - turbopack: لتشغيل Tailwind CSS مع أداة البناء السريعة.
const nextConfig = {
  reactStrictMode: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
