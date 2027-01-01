/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: false,
  serverExternalPackages: ["pdfkit"],
  // Keep the build-time social image renderer within the service memory budget.
  experimental: { staticGenerationMaxConcurrency: 1, staticGenerationMinPagesPerWorker: 60 },
  images: {
    domains: [],
  },
}