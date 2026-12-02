// Runs automatically after every successful Netlify production deploy.
// Pings IndexNow (Bing, Yandex, Seznam, Naver, Yep) with every URL in sitemap.xml.
const HOST = "highlandheightsliving.com";
const KEY = "011f2ddff4c1dbc89b6391e7fc5137c8";

exports.handler = async (event) => {
  let context = "production";
  try { context = JSON.parse(event.body || "{}").payload?.context || context; } catch (e) {}
  if (context !== "production") return { statusCode: 200, body: "skipped: " + context };

  let urls = [];
  try {
    const xml = await (await fetch("https://" + HOST + "/sitemap.xml")).text();
    urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  } catch (e) {}
  if (!urls.length) urls = ["https://" + HOST + "/"];

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: "https://" + HOST + "/" + KEY + ".txt", urlList: urls }),
  });
  console.log("IndexNow", res.status, urls.length, "urls");
  return { statusCode: 200, body: "IndexNow " + res.status + " for " + urls.length + " urls" };
};
