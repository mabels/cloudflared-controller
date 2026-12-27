const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const APIUSER = process.env.APIUSER && process.env.APIUSER.length ? process.env.APIUSER : undefined;

function authHeaders() {
  if (GITHUB_TOKEN) {
    return { authorization: `Bearer ${GITHUB_TOKEN}` };
  }
  if (APIUSER) {
    return { authorization: `Basic ${Buffer.from(APIUSER).toString('base64')}` };
  }
  return {};
}

async function latestRelease(repo) {
  const url = `https://api.github.com/repos/${repo}/releases/latest`;
  const res = await fetch(url, {
    headers: {
      ...authHeaders(),
      accept: "application/vnd.github+json",
      "user-agent": "cloudflared-controller-ci",
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GET ${url} failed: ${res.status} ${body}`);
  }
  const out = await res.json();
  if (!out.tag_name) {
    throw new Error(`GET ${url} returned no tag_name`);
  }
  console.log(`${repo.toUpperCase().replace(/[^A-Z0-9]/g, '_')}_VERSION=${out.tag_name}`);
}

Promise.all(process.argv.slice(2).map(latestRelease)).catch((err) => {
  console.error(err);
  process.exit(1);
});
