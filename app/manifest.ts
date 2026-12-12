export default function manifest() {
  return {
    name: "One Albuquerque Fund",
    short_name: "One ABQ Fund",
    start_url: "/",
    display: "standalone" as const,
    background_color: "#f7f5ee",
    theme_color: "#c9362c",
    icons: [192, 512].map((size) => ({
      src: "/icon-" + size + ".png",
      sizes: size + "x" + size,
      type: "image/png",
    })),
  };
}
