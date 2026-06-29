/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "export", // 静态打包
  trailingSlash: true,
  images: { unoptimized: true }, // Cloudflare不支持原生图片优化，关闭
  webpack(config) {
    config.resolve.alias['@react-native-async-storage/async-storage'] = false;
    return config;
  }
};

module.exports = nextConfig;
