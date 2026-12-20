const GITHUB_API = "https://api.github.com";
const REPO = "planoranest/excel-template";

async function githubRequest(url) {
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "ExcelFlow-AI",
    },
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`GitHub API error (${response.status}): ${details}`);
  }

  return response.json();
}

async function getTemplates() {
  const repoData = await githubRequest(`${GITHUB_API}/repos/${REPO}`);
  const branch = repoData.default_branch;

  if (!branch) {
    throw new Error("GitHub repository default branch was not found");
  }

  const treeData = await githubRequest(
    `${GITHUB_API}/repos/${REPO}/git/trees/${encodeURIComponent(branch)}?recursive=1`
  );

  return (treeData.tree || [])
    .filter(
      (item) =>
        item.type === "blob" &&
        item.path.toLowerCase().endsWith(".xlsx")
    )
    .map((item) => {
      const parts = item.path.split("/");

      return {
        name: parts[parts.length - 1],
        category: parts.length > 1 ? parts[0] : "General",
        path: item.path,
        downloadUrl:
          `https://raw.githubusercontent.com/${REPO}/${encodeURIComponent(branch)}/` +
          item.path.split("/").map(encodeURIComponent).join("/"),
      };
    });
}

module.exports = { getTemplates };