import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";

export const sanityClient = createClient({
  projectId: "kv5wjjmj",
  dataset: "production",
  useCdn: true,
  apiVersion: "2024-03-01",
});

const builder = imageUrlBuilder(sanityClient);

export function urlFor(source) {
  return builder.image(source);
}

// No image proxy configured, so return the original URL.
export function getProxyUrl(url) {
  return url;
}