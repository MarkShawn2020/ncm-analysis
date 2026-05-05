# 网易云音乐喜欢列表导出工具

导出网易云音乐"我喜欢的音乐"列表到JSON文件，支持自定义字段。

## 前置要求

1. 需要先运行网易云音乐API服务器：
   ```bash
   PORT=4301 npx -y @neteasecloudmusicapienhanced/api@latest
   ```
   本工具默认读取 `NETEASE_API_SERVER`，推荐指向 http://localhost:4301。

2. 安装本工具依赖：
   ```bash
   npm install
   ```

## 使用方法

### 1. 使用命令行参数

```bash
# 推荐：使用登录 cookie 导出
NETEASE_API_SERVER=http://localhost:4301 \
NETEASE_COOKIE_FILE=/tmp/netease.cookie \
node index.js --pretty -o liked-songs.json

# 指定输出文件
node index.js --cookie "$NETEASE_COOKIE" -o my-songs.json

# 自定义导出字段
node index.js --cookie "$NETEASE_COOKIE" -f "name,artists,album"

# 格式化JSON输出
node index.js --cookie "$NETEASE_COOKIE" --pretty

# 只使用用户ID（匿名公开喜欢列表现在经常不可用）
node index.js -u 32953014
```

手机号密码登录仍保留兼容：

```bash
node index.js -p 13800138000 -w yourpassword
```

### 2. 获取真实 cookie

推荐使用 API 的二维码登录。启动 API server 后执行：

```bash
KEY=$(curl -s "http://localhost:4301/login/qr/key?timestamp=$(node -e 'console.log(Date.now())')" | jq -r '.data.unikey')

curl -s "http://localhost:4301/login/qr/create?key=$KEY&qrimg=true&timestamp=$(node -e 'console.log(Date.now())')" \
  | jq -r '.data.qrimg' \
  | sed 's#^data:image/png;base64,##' \
  | base64 -d > /tmp/netease-login.png

open /tmp/netease-login.png
```

用网易云音乐 App 扫码确认后，轮询拿 cookie：

```bash
while true; do
  curl -s "http://localhost:4301/login/qr/check?key=$KEY&noCookie=true&timestamp=$(node -e 'console.log(Date.now())')" \
    | tee /tmp/netease-login.json \
    | jq '{code, message}'
  jq -e '.code == 803' /tmp/netease-login.json >/dev/null && break
  sleep 2
done

jq -r '.cookie' /tmp/netease-login.json > /tmp/netease.cookie
chmod 600 /tmp/netease.cookie
```

### 3. 使用环境变量

复制 `.env.example` 为 `.env` 并填入你的账号信息：

```bash
cp .env.example .env
# 编辑 .env 文件填入账号信息
```

然后直接运行：
```bash
node index.js
```

### 4. 可用字段

导出时可以通过 `-f` 参数指定要包含的字段，多个字段用逗号分隔：

- `id` - 歌曲ID
- `name` / `songName` - 歌曲名称
- `artists` - 艺术家名称（字符串，多个用逗号分隔）
- `artistNames` - 艺术家名称（数组）
- `album` / `albumName` - 专辑名称
- `albumId` - 专辑ID
- `duration` - 时长（毫秒）
- `durationInSeconds` - 时长（秒）
- `publishTime` - 发布时间（时间戳）
- `publishDate` - 发布日期（YYYY-MM-DD格式）
- `alias` - 别名
- `mvId` - MV ID
- `copyright` - 版权信息
- `fee` - 收费类型

### 示例

```bash
# 导出歌曲名、艺术家和专辑
node index.js --cookie "$NETEASE_COOKIE" -f "name,artists,album" --pretty

# 导出完整信息
node index.js --cookie "$NETEASE_COOKIE" --pretty

# 导出到指定文件
node index.js --cookie "$NETEASE_COOKIE" -o ~/Desktop/my-favorite-songs.json
```

### 输出格式

```json
{
  "total": 100,
  "exportTime": "2024-01-01T00:00:00.000Z",
  "userId": "12345678",
  "songs": [
    {
      "name": "歌曲名",
      "artists": "歌手1, 歌手2",
      "album": "专辑名"
    }
  ]
}
```

## 注意事项

1. 请确保网易云音乐API服务器正在运行
2. cookie 等同登录凭证，不要提交到 git 或公开分享
3. 导出的歌曲顺序可能与网易云音乐APP中显示的顺序不同
4. 某些付费歌曲可能无法获取完整信息

## 故障排除

- 如果登录失败，请优先重新扫码获取 cookie
- 如果获取不到歌曲，请确认API服务器是否正常运行
- 如果匿名 UID 查询返回空列表，请改用真实登录 cookie
