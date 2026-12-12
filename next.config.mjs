export default {
  devIndicators: false,
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.onealbuquerquefund.com" }],
        destination: "https://onealbuquerquefund.com/:path*",
        permanent: true,
      },
    ];
  },
};
