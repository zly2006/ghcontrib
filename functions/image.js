const SIZE = 48;
const GAP = 8;
const PADDING_X = 20;
const PADDING_Y = 20;
const GRID_COLUMNS = 9;
const GRID_ROWS = 5;
const MAX_CONTRIBUTORS = GRID_COLUMNS * GRID_ROWS;

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const repo = url.searchParams.get("repo")?.trim() ?? "";

  if (!repo || !/^[^/\s]+\/[^/\s]+$/.test(repo)) {
    return svgResponse(
      renderMessageSvg("Invalid repo", "Use /image?repo=owner/name"),
      400,
    );
  }

  try {
    const contributors = await fetchContributors(repo, context.env.GITHUB_TOKEN);

    if (contributors.length === 0) {
      return svgResponse(
        renderMessageSvg("No contributors found", repo),
        200,
        { "Cache-Control": "public, max-age=300" },
      );
    }

    const topContributors = contributors
      .filter((user) => user.type !== "Bot")
      .slice(0, MAX_CONTRIBUTORS);
    const avatars = await Promise.all(
      topContributors.map(async (contributor) => ({
        ...contributor,
        dataUrl: await avatarToDataUrl(contributor.avatar_url),
      })),
    );

    return svgResponse(renderContributorsSvg(repo, avatars), 200, {
      "Cache-Control": "public, max-age=1800",
    });
  } catch (error) {
    const status = error.status || 500;
    return svgResponse(
      renderMessageSvg(error.title || "Request failed", error.message || repo),
      status,
      { "Cache-Control": "public, max-age=60" },
    );
  }
}

async function fetchContributors(repo, token) {
  const apiUrl = new URL(`https://api.github.com/repos/${repo}/contributors`);
  apiUrl.searchParams.set("per_page", "64"); // 多获取一点以便 filter

  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "ghcontrib-pages",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(apiUrl, { headers });

  if (response.status === 404) {
    throw {
      status: 404,
      title: "Repository not found",
      message: repo,
    };
  }

  if (response.status === 403) {
    throw {
      status: 429,
      title: "GitHub API limit reached",
      message: "Set GITHUB_TOKEN to raise limits",
    };
  }

  if (!response.ok) {
    throw {
      status: response.status,
      title: "GitHub API error",
      message: `${response.status} ${response.statusText}`,
    };
  }

  return response.json();
}

async function avatarToDataUrl(avatarUrl) {
  const sizedUrl = new URL(avatarUrl);
  sizedUrl.searchParams.set("size", "64");

  const response = await fetch(sizedUrl);

  if (!response.ok) {
    throw {
      status: 502,
      title: "Avatar fetch failed",
      message: sizedUrl.toString(),
    };
  }

  const mimeType = response.headers.get("content-type") || "image/jpeg";
  const bytes = new Uint8Array(await response.arrayBuffer());
  return `data:${mimeType};base64,${toBase64(bytes)}`;
}

function toBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;

  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

function renderContributorsSvg(repo, contributors) {
  const columns = GRID_COLUMNS;
  const rows = Math.min(GRID_ROWS, Math.ceil(contributors.length / columns));
  const width = PADDING_X * 2 + columns * SIZE + (columns - 1) * GAP;
  const height = PADDING_Y * 2 + rows * SIZE + (rows - 1) * GAP;
  const watermark = [
    `<text x="${width - PADDING_X}" y="${height - 8}" fill="#cbd5e1" opacity="0.2" font-size="10" font-family="ui-sans-serif, system-ui, sans-serif" text-anchor="end">`,
    `ghcontrib.pages.dev`,
    `</text>`,
  ].join("");

  const avatars = contributors
    .map((contributor, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      const x = PADDING_X + col * (SIZE + GAP);
      const y = PADDING_Y + row * (SIZE + GAP);
      const clipId = `clip-${index}`;

      return [
        `<clipPath id="${clipId}">`,
        `<circle cx="${x + SIZE / 2}" cy="${y + SIZE / 2}" r="${SIZE / 2}" />`,
        `</clipPath>`,
        `<a href="https://github.com/${contributor.login}" target="_blank" rel="noopener">`,
        `<image href="${contributor.dataUrl}" x="${x}" y="${y}" width="${SIZE}" height="${SIZE}" clip-path="url(#${clipId})" />`,
        `</a>`,
        `<title>${escapeXml(contributor.login)}</title>`,
      ].join("");
    })
    .join("");

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" role="img" aria-label="Contributors for ${escapeXml(repo)}">`,
    `<rect width="100%" height="100%" rx="14" fill="transparent"/>`,
    `<title>Contributors for ${escapeXml(repo)}</title>`,
    avatars,
    watermark,
    `</svg>`,
  ].join("");
}

function renderMessageSvg(title, message) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="120" role="img" aria-label="${escapeXml(title)}">`,
    `<rect width="100%" height="100%" rx="14" fill="#ffffff" />`,
    `<text x="20" y="44" fill="#111827" font-size="20" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="700">${escapeXml(title)}</text>`,
    `<text x="20" y="78" fill="#6b7280" font-size="14" font-family="ui-sans-serif, system-ui, sans-serif">${escapeXml(message)}</text>`,
    `</svg>`,
  ].join("");
}

function svgResponse(body, status, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      ...extraHeaders,
    },
  });
}

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
