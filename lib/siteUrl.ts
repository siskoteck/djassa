export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL && process.env.NEXT_PUBLIC_SITE_URL !== "https://vercel.app"
    ? process.env.NEXT_PUBLIC_SITE_URL
    : "https://djassa-abidjan.online"
).replace(/\/+$/, "");