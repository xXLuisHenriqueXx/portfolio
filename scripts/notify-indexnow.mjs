const SITE_HOST = "xxluishenriquexx.github.io";
const SITE_URL = "https://xxluishenriquexx.github.io/portfolio/";
const DEFAULT_KEY = "7f3c9a4e1b8d42c6a5e09f2b6d8c3a1e";

const key = (process.env.INDEXNOW_KEY || DEFAULT_KEY).trim();
const keyLocation = `${SITE_URL}${key}.txt`;

async function notifyIndexNow() {
  const payload = {
    host: SITE_HOST,
    key,
    keyLocation,
    urlList: [SITE_URL],
  };

  console.log(`[IndexNow] Submitting ${SITE_URL} using keyLocation ${keyLocation}`);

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
