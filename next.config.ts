import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    // PDF.js's default build needs very recent browsers. The legacy build of
    // the same version covers older phones; react-pdf imports these two paths.
    resolveAlias: {
      "pdfjs-dist": "pdfjs-dist/legacy/build/pdf.mjs",
      "pdfjs-dist/web/pdf_viewer.mjs": "pdfjs-dist/legacy/web/pdf_viewer.mjs",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.dummyjson.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "wscf-storage-bucket.s3.us-east-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "wscf-storage-bucket.s3.us-east-2.amazonaws.com",
      },
    ],
  },
};

export default nextConfig;
