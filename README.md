# Taco vs Burrito Online 🌮🌯

把客厅变成一场辣味派对战场。

这是一个 2-4 人实时联机的网页卡牌游戏，节奏快、反转多、节目效果拉满。你以为在堆高分食材，下一秒可能就被好友一张动作牌直接翻盘。😈

GitHub: https://github.com/yn-fan/Taco-vs-Burrito

---

## 中文 | 先玩再说 🚀

### 30 秒开局

1. 一台电脑打开桌面主持端: `http://localhost:3000/`
2. 其他玩家用手机扫二维码加入
3. 每回合: 抽 1 张牌 + 出 1 张牌（或弃牌）
4. 堆食材冲高分，同时想办法坑对手
5. 牌堆见底后结算，最高分获胜 🏆

### 为什么好玩

- 上手快: 讲 1 分钟就能开局
- 反转多: 每局都有“你居然这样玩”的时刻
- 聚会友好: 电脑当主屏，手机就能参与
- 互动强: 抢、偷、换、挡，情绪价值拉满

### 经典搞事牌

- `Order Envy` 😈: 和别人交换整套资源
- `Crafty Crow` 🐦‍⬛: 从别人餐里直接偷牌
- `Trash Panda` 🦝: 从弃牌堆捡回价值牌
- `Food Fight` 🥊: 全员翻牌对决
- `No Bueno` 🚫: 当场阻挡对手关键操作

### 本地运行

1. 安装依赖

```bash
npm install ws
```

2. 启动服务

```bash
node server.js
```

3. 打开页面

- 桌面端: http://localhost:3000/
- 玩家端: http://localhost:3000/player.html

### 线上部署提示 (VM / 反向代理)

为了让二维码生成公网地址，启动时加上:

```bash
PUBLIC_BASE_URL="http://YOUR_PUBLIC_IP_OR_DOMAIN" node server.js
```

服务还提供 `GET /info` 用于连通性诊断。

推荐生产组合:

- Node.js + `ws`
- PM2 进程托管
- Nginx 反向代理 (80/443)
- WebSocket Upgrade 头
- Gzip + 静态资源缓存（提升手机加载速度）

### 常见问题

#### 二维码显示内网 IP (10.x / 192.168.x)

- 用公网地址打开桌面端，不要用局域网地址
- 检查代理是否正确转发 Host
- 启动时设置 `PUBLIC_BASE_URL`

#### 手机打开空白或加载慢

- 先确认静态资源是 HTTP 200
- 在 Nginx 开 gzip 和缓存
- 手机浏览器强制刷新后重试

---

## English | Jump In Fast 🎮

### Start in 30 seconds

1. Open the host/table page on a laptop: `http://localhost:3000/`
2. Friends join on phones by scanning the QR code
3. Each turn: draw 1 card, play 1 card (or discard)
4. Build points with food cards, sabotage opponents with action cards
5. Deck ends, scoring reveals the winner 🏆

### Why it is fun

- Quick onboarding, high chaos ceiling
- Great for parties and team game nights
- Cross-device real-time play (desktop host + mobile players)
- Action cards create instant story moments

### Signature chaos cards

- `Order Envy` 😈: swap your full setup with another player
- `Crafty Crow` 🐦‍⬛: steal directly from someone's meal
- `Trash Panda` 🦝: recover value from discard
- `Food Fight` 🥊: everyone flips for showdown
- `No Bueno` 🚫: hard-counter a key play

### Local setup

1. Install dependency

```bash
npm install ws
```

2. Start server

```bash
node server.js
```

3. Open pages

- Host/table: http://localhost:3000/
- Player: http://localhost:3000/player.html

### Public deployment note

Set a public base URL so QR points to your public host:

```bash
PUBLIC_BASE_URL="http://YOUR_PUBLIC_IP_OR_DOMAIN" node server.js
```

`GET /info` is available for connection diagnostics.

---

## Project Structure

```text
taco-vs-burrito-online/
  public/
    table.html
    player.html
    taco.png
    taco22.png
    pimp-bao.mp3
  server.js
  package-lock.json
  README.md
```

## License

For personal learning and demo usage. Add your preferred license before wider distribution.
