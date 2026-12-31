/* ===== the gate =======================================================
   CHANGE THE PASSWORD HERE, in one place:
   1. pick a new password
   2. run:  echo -n "gift-2026-mariam<your-new-password>" | shasum -a 256
      (the salt below is the text right before the password, no space)
   3. paste the hash into PASS_HASH and deploy once.
   ===================================================================== */
const PASS_SALT = "gift-2026-mariam";
const PASS_HASH = "ee80e5285102e6910bebeb52a310a9efd087e5c44818afa3e084ddd9ddab00d5"; /* sha256(salt + "1234") */

const COOKIE = "gift_pass";
const FRESH = "gift_fresh";
/* only files that must stay reachable without the password: the link-preview
   image and the fonts the lock screen itself needs */
const PUBLIC = [/^\/assets\/og-1200x630\.jpg$/, /^\/assets\/fonts\//];

/* the two pages a correct password can land on: the real gift, and the demo */
const PAGES = ["/wine/", "/demo/"];
const pageTo = (v) => (PAGES.indexOf(String(v || "")) > -1 ? String(v) : "/wine/");

const ROBOTS = "User-agent: *\nDisallow: /wine/\nDisallow: /demo/\nDisallow: /backup-2026-12-31/\nDisallow: /preview/\nDisallow: /assets/\n";
/* link-preview crawlers must be able to read the lock page and the preview image,
   or WhatsApp and the rest show a bare link with no card. They still only ever get
   the lock page: the gate is unchanged for them. */
const PREVIEW_UA = /whatsapp|facebookexternalhit|twitterbot|telegrambot|linkedinbot|slackbot|discordbot|embedly|pinterest|skypeuripreview|redditbot/i;
const ROBOTS_PREVIEW = "User-agent: *\nAllow: /wine/\nAllow: /assets/\nDisallow: /demo/\nDisallow: /backup-2026-12-31/\nDisallow: /preview/\n";
const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#421B29"/><path d="M32 48S14 37 14 26.5A9.5 9.5 0 0 1 32 21a9.5 9.5 0 0 1 18 5.5C50 37 32 48 32 48z" fill="#E4C48C"/></svg>`;

async function sha256(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function token() {
  return sha256("cookie:" + PASS_SALT + PASS_HASH);
}
function cookieOf(req, name) {
  const c = req.headers.get("Cookie") || "";
  const m = c.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : null;
}
function equal(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}
const NOINDEX = { "x-robots-tag": "noindex, nofollow, noarchive, nosnippet" };
const NO_STORE = {
  "cache-control": "no-store, no-cache, must-revalidate, max-age=0",
  "cdn-cache-control": "no-store",
  "surrogate-control": "no-store",
  vary: "Cookie",
  ...NOINDEX,
};
function html(body, preview) {
  const headers = preview
    ? { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" }
    : { "content-type": "text/html; charset=utf-8", ...NO_STORE };
  return new Response(body, { status: 200, headers });
}

const lockPage = (to) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">
<title>For you, from Mariam</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:title" content="For you, from Mariam">
<meta property="og:description" content="a small gift, made by hand">
<meta property="og:type" content="website">
<meta property="og:image" content="https://alittlelove.pages.dev/assets/og-1200x630.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="For you, from Mariam">
<meta property="og:image:secure_url" content="https://alittlelove.pages.dev/assets/og-1200x630.jpg">
<meta property="og:site_name" content="For you, from Mariam">
<meta property="og:url" content="https://alittlelove.pages.dev/wine/">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://alittlelove.pages.dev/assets/og-1200x630.jpg">
<meta name="twitter:title" content="For you, from Mariam">
<meta name="twitter:description" content="a small gift, made by hand">
<style>
@font-face{font-family:'Great Vibes';font-style:normal;font-weight:400;font-display:swap;src:url(/assets/fonts/GreatVibes-normal-400.woff2) format('woff2')}
@font-face{font-family:'Cormorant Garamond';font-style:normal;font-weight:400;font-display:swap;src:url(/assets/fonts/CormorantGaramond-normal-400.woff2) format('woff2')}
:root{--bg:#1D1015;--field:#421B29;--card:#702B40;--rose:#D28B96;--cream:#F1DDE0;--gold:rgba(228,196,140,.9)}
*{box-sizing:border-box}
html,body{margin:0;height:100%}
body{background:radial-gradient(120% 90% at 50% 0%,#421B29 0%,#1D1015 72%);color:var(--cream);
 font-family:'Cormorant Garamond',Georgia,serif;display:flex;align-items:center;justify-content:center;padding:26px}
.card{width:100%;max-width:340px;text-align:center;opacity:0;transform:translateY(10px);
 animation:rise 1.1s cubic-bezier(.22,.9,.24,1) .15s forwards}
@keyframes rise{to{opacity:1;transform:none}}
.seal{width:54px;height:54px;margin:0 auto 18px;border-radius:50%;border:1px solid var(--gold);
 display:flex;align-items:center;justify-content:center;color:var(--gold);font-size:22px;
 background:radial-gradient(60% 60% at 50% 40%,rgba(112,43,64,.9),rgba(66,27,41,.9))}
h1{font-family:'Great Vibes',cursive;font-weight:400;font-size:34px;margin:0 0 6px;color:var(--cream)}
p.sub{margin:0 0 22px;font-size:12px;letter-spacing:.26em;text-transform:uppercase;color:var(--rose);opacity:.85}
form{display:flex;flex-direction:column;gap:12px}
input[type=password]{width:100%;padding:14px 16px;border-radius:14px;border:1px solid rgba(210,139,150,.4);
 background:rgba(29,16,21,.55);color:var(--cream);font-family:inherit;font-size:17px;letter-spacing:.18em;text-align:center;
 outline:none;transition:border-color .35s ease,box-shadow .35s ease;-webkit-appearance:none}
input[type=password]:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgba(228,196,140,.12)}
button{width:100%;padding:14px 16px;border-radius:14px;border:1px solid var(--gold);cursor:pointer;
 background:linear-gradient(180deg,rgba(112,43,64,.95),rgba(66,27,41,.95));color:var(--cream);
 font-family:inherit;font-size:13px;letter-spacing:.24em;text-transform:uppercase;
 transition:transform .35s ease,opacity .35s ease}
button:active{transform:scale(.985)}
.err{margin:14px 0 0;font-size:13px;color:#E8A7B0;opacity:0;transition:opacity .4s ease;min-height:18px}
.err.on{opacity:1}
.foot{margin:26px 0 0;font-size:10.5px;letter-spacing:.3em;text-transform:uppercase;color:var(--rose);opacity:.5}
</style></head>
<body>
<div class="card">
  <div class="seal">&#10084;</div>
  <h1>For you</h1>
  <p class="sub">a gift, just for you</p>
  <form method="POST" action="/_unlock">
    <input type="hidden" name="to" value="${to}">
    <input type="password" name="p" inputmode="text" autocomplete="current-password" placeholder="password" aria-label="password" autofocus>
    <button type="submit">open</button>
  </form>
  <p class="err" id="e">that is not it, try again</p>
  <p class="foot">made by hand</p>
</div>
<script>
if (location.search.indexOf("wrong") > -1) { var e = document.getElementById('e'); if (e) e.classList.add('on'); }
</script>
</body></html>`;

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);
  const path = url.pathname;
  /* the demo keeps its own landing page, so a password typed there never
     drops the visitor on the real gift */
  const here = path.indexOf("/demo") === 0 ? "/demo/" : "/wine/";
  const preview = PREVIEW_UA.test(request.headers.get("user-agent") || "");

  /* ---- unlocking ---- */
  if (request.method === "POST" && path === "/_unlock") {
    let given = "";
    let to = "/wine/";
    try {
      const form = await request.formData();
      given = String(form.get("p") || "").trim();
      to = pageTo(form.get("to"));
    } catch (e) {
      given = "";
    }
    const ok = given.length > 0 && equal(await sha256(PASS_SALT + given), PASS_HASH);
    if (!ok) return new Response(null, { status: 303, headers: { Location: to + "?wrong=1", ...NO_STORE } });
    const res = new Response(null, { status: 303, headers: { Location: to, ...NO_STORE } });
    res.headers.append(
      "Set-Cookie",
      `${COOKIE}=${encodeURIComponent(await token())}; Path=/; HttpOnly; Secure; SameSite=Lax`
    );
    res.headers.append(
      "Set-Cookie",
      `${FRESH}=1; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=60`
    );
    return res;
  }

  /* ---- small public files, served for real (never the fallback page) ---- */
  if (path === "/robots.txt") {
    return new Response(preview ? ROBOTS_PREVIEW : ROBOTS, {
      status: 200,
      headers: { "content-type": "text/plain; charset=utf-8", ...NO_STORE },
    });
  }
  /* the page sends the reader here when the tab comes back after a while: forget
     the password so the lock page is what they see, and the back button cannot
     bring the unlocked page back because it was replaced, not pushed */
  if (path === "/_lock") {
    const res = html(lockPage(pageTo(url.searchParams.get("to"))), preview);
    try {
      res.headers.append("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
    } catch (e) {}
    return res;
  }
  if (path === "/favicon.svg" || path === "/favicon.ico") {
    return new Response(FAVICON, {
      status: 200,
      headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400", ...NOINDEX },
    });
  }

  /* ---- anything else needs the cookie ---- */
  const pass = cookieOf(request, COOKIE);
  const wantsHtml = path === "/" || path.endsWith("/") || path.endsWith(".html");
  /* the password is asked for again when the visit starts from outside the site
     (a link from a chat app, a typed address, a bookmark) and on a page reload.
     Same-origin clicks between pages and asset requests are untouched. */
  const fromOutside = (() => {
    const site = (request.headers.get("sec-fetch-site") || "").toLowerCase();
    if (site === "none" || site === "cross-site") return true;
    if (!wantsHtml) return false;
    const cc = (request.headers.get("cache-control") || "").toLowerCase();
    const pragma = (request.headers.get("pragma") || "").toLowerCase();
    return cc.includes("max-age=0") || cc.includes("no-cache") || pragma.includes("no-cache");
  })();
  /* the ticket set by the unlock form: it lets exactly that one navigation through,
     then it is cleared, so a reload afterwards asks again */
  const fresh = cookieOf(request, FRESH) === "1";
  const authed = pass && equal(pass, await token()) && (fresh || !fromOutside);
  const clearFresh = (res) => {
    if (fresh) {
      try { res.headers.append("Set-Cookie", `${FRESH}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`); } catch (e) {}
    }
    return res;
  };

  if (authed) {
    const res = await next();
    /* nothing at this path: send a reader to the gift rather than a blank 404 */
    if (res.status === 404 && wantsHtml) {
      return clearFresh(new Response(null, { status: 303, headers: { Location: here, ...NO_STORE } }));
    }
    const out = new Response(res.body, res);
    out.headers.delete("access-control-allow-origin");
    out.headers.set("cache-control", "private, no-store, no-cache, must-revalidate, max-age=0");
    out.headers.set("vary", "Cookie");
    for (const k in NOINDEX) out.headers.set(k, NOINDEX[k]);
    return clearFresh(out);
  }

  for (const re of PUBLIC) if (re.test(path)) return next();

  if (wantsHtml) {
    const res = html(lockPage(here), preview);
    if (fresh) clearFresh(res);
    if (fromOutside && pass) {
      try {
        res.headers.append("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
      } catch (e) {}
    }
    return res;
  }

  return new Response("locked", {
    status: 401,
    headers: { "content-type": "text/plain; charset=utf-8", ...NO_STORE },
  });
}
