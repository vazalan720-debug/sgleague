import axios from "axios";

const REPO_API = "https://api.github.com/repos/vazalan720-debug/REPOSGL/contents";

export async function getModsBase64() {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    throw new Error("Missing GITHUB_TOKEN");
  }

  const headers = {
    "User-Agent": "StumbleBackend/1.0",
    "Accept": "application/vnd.github.v3+json",
    "Authorization": `Bearer ${token}`
  };

  const { data: files } = await axios.get(REPO_API, { headers });
  if (!Array.isArray(files)) {
    throw new Error("Invalid GitHub response");
  }

  const mods = [];
  for (const file of files) {
    if (!file.name?.toLowerCase().endsWith(".dll") || !file.download_url) continue;

    const dl = await axios.get(file.download_url, {
      headers,
      responseType: "arraybuffer"
    });

    const buf = Buffer.from(dl.data);
    mods.push({
      name: file.name,
      base64: buf.toString("base64")
    });
  }

  return mods;
}
