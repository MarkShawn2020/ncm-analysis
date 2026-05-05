# Changelog

## 0.1.1

- Rename the repository concept to `netease-lab`.
- Rename the liked-song exporter module directory to `liked-export`.
- Add a root project README with links to `liked-export`, `lovstudio/ncm2mp3`, and `api-enhanced`.
- Update stale examples to use the maintained API server and cookie flow.

## 0.1.0

- Restore NetEase liked-song export against the maintained `api-enhanced` API server.
- Add cookie and cookie-file based authentication for real account exports.
- Replace broken local `api` submodule imports in login helper scripts with HTTP calls to an external API server.
- Add GitHub Actions release workflow for tag-based releases.
