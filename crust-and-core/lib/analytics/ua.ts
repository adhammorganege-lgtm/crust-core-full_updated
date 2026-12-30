export const isBot = (ua: string) => !ua || /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|monitor|uptime|curl|wget|python|axios|node-fetch/i.test(ua);
export function parseUA(ua: string) {
  const device = /iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(ua) ? "Tablet" : /Mobi|iPhone|iPod|Windows Phone/i.test(ua) ? "Mobile" : "Desktop";
  const os = /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /CrOS/.test(ua) ? "ChromeOS" : /Mac OS X|Macintosh/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "Other";
  const browser = /Instagram/.test(ua) ? "Instagram app" : /FBAN|FBAV|FB_IAB/.test(ua) ? "Facebook app" : /TikTok|musical_ly|Bytedance/i.test(ua) ? "TikTok app"
    : /EdgA?\/|Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox|FxiOS/.test(ua) ? "Firefox"
    : /CriOS|Chrome/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Other";
  return { device, os, browser };
}
const SOURCES: [RegExp, string][] = [[/instagram|^ig$|^l\.instagram/, "Instagram"], [/facebook|^fb$|fb\.com|fbclid|^m\.me/, "Facebook"], [/whatsapp|wa\.me/, "WhatsApp"], [/tiktok/, "TikTok"],
  [/google/, "Google"], [/bing/, "Bing"], [/duckduckgo/, "DuckDuckGo"], [/youtube|youtu\.be/, "YouTube"], [/^t\.co$|twitter|^x\.com$/, "X (Twitter)"], [/telegram|^t\.me$/, "Telegram"], [/snapchat/, "Snapchat"], [/pinterest/, "Pinterest"]];
const nice = (s: string) => SOURCES.find(([re]) => re.test(s))?.[1];
/** Where a visit came from: ?utm_source / ?ref wins, then the referrer site, then the in-app browser, else "Direct". */
export function classifySource(referrer: string, utm: string, selfHost: string, browser: string): string {
  const u = (utm || "").toLowerCase().trim().slice(0, 40);
  if (u) return nice(u) ?? u.replace(/[^a-z0-9 ._-]/g, "");
  let host = ""; try { host = new URL(referrer).hostname.replace(/^www\./, "").toLowerCase(); } catch {}
  if (host && host !== selfHost.replace(/:\d+$/, "").replace(/^www\./, "")) return nice(host) ?? host.slice(0, 50);
  if (browser === "Instagram app") return "Instagram"; if (browser === "Facebook app") return "Facebook"; if (browser === "TikTok app") return "TikTok";
  return "Direct";
}
