import type { Config } from "@react-router/dev/config";

export default {
  // Config options...
  // Server-side render by default, to enable SPA mode set this to `false`
  ssr: true,
  // Caddy terminates HTTPS and proxies over http, so the app sees an http://
  // request URL; allow our own public origin for action submissions.
  allowedActionOrigins: ["reminder.rudzki.dev"],
} satisfies Config;
