# ghcontrib

[中文说明](./README.zh-CN.md)

A lightweight Cloudflare Pages app that generates an SVG grid of GitHub repository contributors.

It is a simple alternative to `contrib.rocks` and is intended for embedding in READMEs, project pages, and docs.

## Features

- Generate a contributors SVG from any GitHub repository name
- Filter out `Bot` accounts automatically
- Show up to 45 contributors in a 9 x 5 grid
- Provide a preview page with copyable image URL and Markdown snippet
- Optionally use `GITHUB_TOKEN` to raise GitHub API rate limits

## Usage

- Homepage & Preview: https://ghcontrib.pages.dev
- API: `https://ghcontrib.pages.dev/image?repo=zly2006/ghcontrib`

## Embed In README

Go to https://ghcontrib.pages.dev and click "Copy Markdown" to get the Markdown snippet for embedding the contributors SVG in your README or project page.
