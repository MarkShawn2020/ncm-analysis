import NeteaseClient from './NeteaseClient.js';
import fs from 'fs/promises';

async function example() {
  console.log('liked-export 示例\n');
  
  const client = new NeteaseClient('http://localhost:4301');
  
  console.log('请确保已经启动了 NeteaseCloudMusicApi Enhanced API server');
  console.log('如果没有，请先运行：');
  console.log('PORT=4301 npx -y @neteasecloudmusicapienhanced/api@latest\n');
  
  console.log('使用示例：\n');
  
  console.log('1. 使用 cookie 并获取所有字段：');
  console.log('   client.setCookie(process.env.NETEASE_COOKIE);');
  console.log('   const songs = await client.getLikedSongs();\n');
  
  console.log('2. 只获取特定字段：');
  console.log('   const songs = await client.getLikedSongs(["name", "artists", "album"]);\n');
  
  console.log('3. 使用用户ID直接获取（匿名公开列表现在经常不可用）：');
  console.log('   client.userId = "32953014";');
  console.log('   const songs = await client.getLikedSongs();\n');
  
  console.log('4. 导出到文件：');
  console.log('   await fs.writeFile("my-songs.json", JSON.stringify(songs, null, 2));\n');
  
  const demoData = [
    {
      name: "示例歌曲1",
      artists: "歌手A, 歌手B",
      album: "专辑名称1",
      duration: 240000,
      durationInSeconds: 240
    },
    {
      name: "示例歌曲2",
      artists: "歌手C",
      album: "专辑名称2",
      duration: 180000,
      durationInSeconds: 180
    }
  ];
  
  console.log('示例输出数据：');
  console.log(JSON.stringify(demoData, null, 2));
}

example().catch(console.error);
