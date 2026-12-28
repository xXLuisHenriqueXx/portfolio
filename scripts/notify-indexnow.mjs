const SITE_HOST = "luishenriquecardoso.com.br";
const SITE_URL = "https://luishenriquecardoso.com.br/";
const DEFAULT_KEY = "7f3c9a4e1b8d42c6a5e09f2b6d8c3a1e";

const key = (process.env.INDEXNOW_KEY || DEFAULT_KEY).trim();
const keyLocation = `${SITE_URL}${key}.txt`;
const urlList = [
  SITE_URL,
  `${SITE_URL}criacao-de-sites-santa-maria/`,
  `${SITE_URL}desenvolvimento-sistemas-web/`,
];

async function notifyIndexNow() {
  const payload = {
    host: SITE_HOST,
    key,
    keyLocation,
    urlList,
  };

  console.log(
    `[IndexNow] Submitting ${urlList.length} URL(s) using keyLocation ${keyLocation}`,
  );

  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(payload),
  });

  if (response.ok || response.status === 202) {
    console.log(`[IndexNow] Success (HTTP ${response.status}).`);
    return;
  }

  const body = await response.text().catch(() => "");
  console.error(
    `[IndexNow] Unexpected response (HTTP ${response.status}): ${body}`,
  );
  process.exitCode = 1;
}

notifyIndexNow().catch((error) => {
  console.error("[IndexNow] Request failed:", error);
  process.exitCode = 1;
});
