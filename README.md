# netease-lab

网易云音乐相关工具实验室。

## Tools

### liked-export

从网易云音乐账号导出“我喜欢的音乐”列表。它使用维护中的 NeteaseCloudMusicApi Enhanced API server，并支持通过二维码登录拿到的 cookie 导出真实账号数据。

```bash
PORT=4301 npx -y @neteasecloudmusicapienhanced/api@latest

cd liked-export
npm install
NETEASE_API_SERVER=http://localhost:4301 \
NETEASE_COOKIE_FILE=/tmp/netease.cookie \
node index.js --pretty -o liked-songs.json
```

详见 [liked-export/README.md](liked-export/README.md)。

## Related Projects

- [lovstudio/ncm2mp3](https://github.com/lovstudio/ncm2mp3): macOS Finder Quick Action for converting `.ncm` files to `.mp3`.
- [NeteaseCloudMusicApiEnhanced/api-enhanced](https://github.com/NeteaseCloudMusicApiEnhanced/api-enhanced): maintained NetEase Cloud Music API server used by this lab.

