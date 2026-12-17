import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Monks & Monkeys Travels",
    short_name: "MnM Travels",
    start_url: "/",
    display: "browser",
    lang: "ru",
    icons: [{ src: "/icon.png", sizes: "any", type: "image/png" }],
  };
}
