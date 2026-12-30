import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

/**
 * Bot logging.
 *
 * Every page request, plus the three files crawlers read first (/llms.txt,
 * /robots.txt, /sitemap.xml), is matched against known search, AI and
 * link-preview bots. A match prints one line of JSON to stdout, which lands in
 * Vercel's Runtime Logs. Requests are always passed through untouched: nothing
 * here blocks, delays, rewrites or changes a response.
 *
 * Retention: Vercel keeps Runtime Logs for 1 hour on Hobby, so this is a live
 * view rather than a history. Set BOT_LOG_WEBHOOK_URL to any endpoint that
 * accepts a JSON POST and each hit is also forwarded there (without delaying
 * the response), which is what gives a lasting record.
 */

const BOT_PATTERNS: ReadonlyArray<readonly [string, RegExp]> = [
  ["googlebot", /googlebot/i],
  ["bingbot", /bingbot/i],
  ["gptbot", /gptbot/i],
  ["oai-searchbot", /oai-searchbot/i],
  ["chatgpt-user", /chatgpt-user/i],
  ["claudebot", /claude(?:bot|-web|-user|-searchbot)/i],
  ["anthropic-ai", /anthropic-ai/i],
  ["perplexitybot", /perplexity/i],
  ["ccbot", /ccbot/i],
  ["applebot", /applebot/i],
  ["amazonbot", /amazonbot/i],
  ["linkedinbot", /linkedinbot/i],
  ["twitterbot", /twitterbot/i],
  ["facebookexternalhit", /facebookexternalhit/i],
  ["whatsapp", /whatsapp/i],
  ["slackbot", /slackbot/i],
  ["telegrambot", /telegrambot/i],
  ["discordbot", /discordbot/i],
  ["headlesschrome", /headlesschrome/i],
  ["generic-bot", /bot|crawler|spider|slurp/i],
];

// Crawler-facing files worth logging even though they look like static files.
const TRACKED_FILES = new Set(["/llms.txt", "/robots.txt", "/sitemap.xml"]);

// Everything else with one of these extensions is an asset, not a page.
const ASSET_PATH =
  /\.(?:avif|bmp|css|eot|gif|ico|jpe?g|js|json|map|mjs|mp4|otf|pdf|png|svg|tiff?|ttf|webm|webp|woff2?|xml|txt|zip)$/i;

export function middleware(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;

  if (!TRACKED_FILES.has(pathname) && ASSET_PATH.test(pathname)) {
    return NextResponse.next();
  }

  const userAgent = request.headers.get("user-agent") ?? "";
  const match = BOT_PATTERNS.find(([, pattern]) => pattern.test(userAgent));
  if (!match) {
    return NextResponse.next();
  }

  const forwardedFor = request.headers.get("x-forwarded-for") ?? "";
  const line = JSON.stringify({
    type: "bot_hit",
    bot: match[0],
    method: request.method,
    path: pathname,
    ua: userAgent,
    ip: forwardedFor.split(",")[0]?.trim() ?? "",
    referer: request.headers.get("referer") ?? "",
    ts: new Date().toISOString(),
  });

  console.log(line);

  const sink = process.env.BOT_LOG_WEBHOOK_URL;
  if (sink) {
    event.waitUntil(
      fetch(sink, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: line,
      }).catch(() => undefined)
    );
  }

  return NextResponse.next();
}

export const config = {
  // Skip the build output and the favicon; everything else is checked above.
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico).*)"],
};
