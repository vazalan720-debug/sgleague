import express from "express";

const app = express();
const REPO_API = "https://api.github.com/repos/vazalan720-debug/REPOSGL/contents";

app.get("/api/mods", async (req, res) => {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    return res.status(500).json({ error: "Missing GITHUB_TOKEN" });
  }

  const headers = {
    "User-Agent": "StumbleBackend/1.0",
    "Accept": "application/vnd.github.v3+json",
    "Authorization": `Bearer ${token}`
  };

  try {
    const r = await fetch(REPO_API, { headers });
    if (!r.ok) {
      const githubBody = await r.text();
      return res.status(r.status).json({
        error: `GitHub API error: ${r.status}`,
        details: githubBody
      });
    }

    const files = await r.json();
    if (!Array.isArray(files)) {
      return res.status(502).json({ error: "Invalid GitHub response" });
    }

    const out = [];
    for (const f of files) {
      if (!f.name?.toLowerCase().endsWith(".dll") || !f.download_url) continue;

      const dl = await fetch(f.download_url, { headers });
      if (!dl.ok) continue;

      const buf = Buffer.from(await dl.arrayBuffer());
      out.push({ name: f.name, base64: buf.toString("base64") });
    }

    return res.json(out);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.listen(process.env.PORT || 3000);
