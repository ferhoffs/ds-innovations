import { site } from "@/content";

/**
 * Address the site is served from. Vercel gives the project's main domain at
 * build time, so share images work on the test link and follow the official
 * domain once it is connected. Anywhere else, the official one. Server only.
 */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const origin = host ? `https://${host}` : site.url;
