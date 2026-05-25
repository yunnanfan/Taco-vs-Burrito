const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { WebSocketServer } = require('ws');

const PORT = 3000;

// ============================================================
//  CARD DEFINITIONS
// ============================================================
const CARDS = {
  gummyBears:{name:'🧸 Gummy Bears',type:'food',val:1,desc:'黏糊糊的，谁会放到Taco里？！'},
  goldfish:{name:'🐟 Goldfish',type:'food',val:1,desc:'会笑的小饼干零食！'},
  candyCorn:{name:'🍬 Candy Corn',type:'food',val:1,desc:'万圣节的味道！'},
  jellyBeans:{name:'🫘 Jelly Beans',type:'food',val:1,desc:'每一颗都是惊喜！'},
  pickles:{name:'🥒 Pickles',type:'food',val:1,desc:'嘎嘣脆！'},
  popcorn:{name:'🍿 Popcorn',type:'food',val:1,desc:'看电影必备！'},
  cottonCandy:{name:'🍭 Cotton Candy',type:'food',val:1,desc:'甜甜的云朵！'},
  cheerios:{name:'🥣 Cheerios',type:'food',val:1,desc:'早餐经典！'},
  macCheese:{name:'🧀 Mac & Cheese',type:'food',val:2,desc:'奶酪拉丝！超浓郁！'},
  cookieDough:{name:'🍪 Cookie Dough',type:'food',val:2,desc:'生面团最好吃！'},
  iceCream:{name:'🍦 Ice Cream',type:'food',val:2,desc:'会化在Taco里！'},
  hotDog:{name:'🌭 Hot Dog',type:'food',val:2,desc:'Taco里放热狗？Why not！'},
  pizza:{name:'🍕 Pizza',type:'food',val:2,desc:'Pizza让一切更美味！'},
  pancakes:{name:'🥞 Pancakes',type:'food',val:2,desc:'早餐Taco！'},
  cupcake:{name:'🧁 Cupcake',type:'food',val:2,desc:'奶油撒满Burrito！'},
  frenchFries:{name:'🍟 French Fries',type:'food',val:2,desc:'薯条万岁！'},
  monthOldSushi:{name:'🍣 Month Old Sushi',type:'food',val:3,desc:'放了一个月的寿司…勇者才敢吃！'},
  wasabi:{name:'🌶️ Wasabi',type:'food',val:3,desc:'鼻子要喷火了！！'},
  lobster:{name:'🦞 Lobster',type:'food',val:3,desc:'龙虾Taco？高级！'},
  wagyuBeef:{name:'🥩 Wagyu Beef',type:'food',val:3,desc:'A5和牛，奢华之选！'},
  chocFondue:{name:'🍫 Choco Fondue',type:'food',val:3,desc:'巧克力瀑布流下来了！'},
  friedSquid:{name:'🦑 Fried Squid',type:'food',val:3,desc:'触手料理！'},
  truffleButter:{name:'🧈 Truffle Butter',type:'food',val:3,desc:'松露黄油，米其林级！'},
  birthdayCake:{name:'🎂 Birthday Cake',type:'food',val:3,desc:'许个愿吧！'},
  tummyAche1:{name:'🤢 Tummy Ache',type:'tummy',val:-1,desc:'肚子有点不舒服…'},
  tummyAche2:{name:'🤮 Tummy Ache',type:'tummy',val:-2,desc:'不太妙！快找厕所！'},
  tummyAche3:{name:'💀 Tummy Ache',type:'tummy',val:-3,desc:'食物中毒等级的痛苦！'},
  hotSauceBoss:{name:'🔥 Hot Sauce Boss',type:'hotsauce',val:0,desc:'整份餐 ×2！两张=×4！'},
  healthInspector:{name:'🏥 Health Inspector',type:'health',val:0,desc:'抽到立即清空你的餐！不可阻挡！'},
  orderEnvy:{name:'😈 Order Envy',type:'action',val:0,action:'orderEnvy',desc:'和别人交换餐+手牌！'},
  craftyCrow:{name:'🐦‍⬛ Crafty Crow',type:'action',val:0,action:'craftyCrow',desc:'从别人餐中偷一张卡到你的餐！'},
  trashPanda:{name:'🦝 Trash Panda',type:'action',val:0,action:'trashPanda',desc:'从弃牌堆捡一张加入手牌！'},
  foodFight:{name:'🥊 Food Fight',type:'action',val:0,action:'foodFight',desc:'所有人翻牌比大小！'},
  noBueno:{name:'🚫 No Bueno',type:'action',val:0,action:'noBueno',desc:'阻挡别人打出的牌！'},
};

function buildDeck(n) {
  const c = {
    gummyBears:1,goldfish:1,candyCorn:1,jellyBeans:1,pickles:1,popcorn:1,cottonCandy:1,cheerios:1,
    macCheese:1,cookieDough:1,iceCream:1,hotDog:1,pizza:1,pancakes:1,cupcake:1,frenchFries:1,
    monthOldSushi:1,wasabi:1,lobster:1,wagyuBeef:1,chocFondue:1,friedSquid:1,truffleButter:1,birthdayCake:1,
    tummyAche1:4,tummyAche2:3,tummyAche3:2,hotSauceBoss:4,healthInspector:2,
    orderEnvy:2,craftyCrow:4,trashPanda:3,foodFight:2,noBueno:6,
  };
  if(n>=3){c.gummyBears++;c.goldfish++;c.macCheese++;c.cookieDough++;c.monthOldSushi++;c.wasabi++;c.tummyAche1+=2;c.tummyAche2++;c.hotSauceBoss++;c.craftyCrow++;c.noBueno+=2;c.foodFight++;}
  if(n>=4){c.candyCorn++;c.pizza++;c.lobster++;c.wagyuBeef++;c.tummyAche1++;c.hotSauceBoss++;c.trashPanda++;c.noBueno++;}
  const deck=[];
  for(const[id,cnt]of Object.entries(c))for(let i=0;i<cnt;i++)deck.push({...CARDS[id],uid:id+'_'+i,cid:id});
  return shuffle(deck);
}

function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function mealScore(meal){let s=0,hs=0;for(const c of meal){if(c.type==='food')s+=c.val;else if(c.type==='tummy')s+=c.val;else if(c.type==='hotsauce')hs++;}return s*Math.pow(2,hs);}

const CN_S={'Order Envy':'嫉妒交换','Crafty Crow':'狡猾乌鸦','Trash Panda':'浣熊翻垃圾','Food Fight':'美食大战','No Bueno':'阻挡','Health Inspector':'卫生检查员','Hot Sauce Boss':'辣酱王','Tummy Ache':'胃痛','Gummy Bears':'小熊软糖','Goldfish':'小金鱼饼干','Candy Corn':'玉米糖','Jelly Beans':'果冻豆','Pickles':'泡菜','Popcorn':'爆米花','Cotton Candy':'棉花糖','Cheerios':'麦圈','Mac & Cheese':'芝士通心粉','Cookie Dough':'曲奇面团','Ice Cream':'冰淇淋','Hot Dog':'热狗','Pizza':'披萨','Pancakes':'松饼','Cupcake':'纸杯蛋糕','French Fries':'薯条','Month Old Sushi':'过期寿司','Wasabi':'芥末','Lobster':'龙虾','Wagyu Beef':'和牛','Choco Fondue':'巧克力锅','Fried Squid':'炸鱿鱼','Truffle Butter':'松露黄油','Birthday Cake':'生日蛋糕'};
function broadcastCardPlayed(card) {
  const en = card.name.split(' ').slice(1).join(' ');
  const cnName = CN_S[en] || en;
  const emoji = card.name.split(' ')[0];
  const effectMap = {hotsauce:'🔥',tummy:'🤢',action:emoji};
  const effect = card.type==='food'?null:effectMap[card.type]||null;
  const msg = {type:'cardPlayed', cardName: cnName, cardEmoji: emoji, effect};
  game.players.forEach(p => send(p.ws, msg));
  send(tableWs, msg);
}
function broadcastAction(text) {
  const msg = {type:'cardPlayed', cardName: text};
  game.players.forEach(p => send(p.ws, msg));
  send(tableWs, msg);
}
function broadcastEffect(type, data) {
  const msg = {type, ...data};
  game.players.forEach(p => send(p.ws, msg));
  send(tableWs, msg);
}

// ============================================================
//  GAME STATE
// ============================================================
let game = null;   // null = lobby
let lobby = [];    // [{ws, id, name, mealType, mealEmoji}]
let tableWs = null;
let idCounter = 0;

function getLocalIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return '127.0.0.1';
}

// ============================================================
//  HTTP SERVER
// ============================================================
const MIME = {
  '.html':'text/html',
  '.js':'application/javascript',
  '.css':'text/css',
  '.json':'application/json',
  '.png':'image/png',
  '.jpg':'image/jpeg',
  '.jpeg':'image/jpeg',
  '.webp':'image/webp',
  '.mp3':'audio/mpeg'
};
const server = http.createServer((req, res) => {
  if (req.url === '/info') {
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end(JSON.stringify({ip: getLocalIP(), port: PORT}));
    return;
  }
  let reqPath = req.url === '/' ? '/table.html' : req.url;
  let fp = path.join(__dirname, 'public', reqPath);
  const ext = path.extname(fp);
  fs.readFile(fp, (err, data) => {
    if (err) {
      const base = path.basename(reqPath);
      if (base === 'taco.png' || base === 'pimp-bao.mp3') {
        const alt = path.join(__dirname, '..', base);
        return fs.readFile(alt, (err2, data2) => {
          if (err2) { res.writeHead(404); res.end('Not found'); return; }
          res.writeHead(200, {'Content-Type': MIME[path.extname(alt)] || 'application/octet-stream'});
          res.end(data2);
        });
      }
      res.writeHead(404); res.end('Not found'); return;
    }
    res.writeHead(200, {'Content-Type': MIME[ext]||'text/plain'});
    res.end(data);
  });
});

// ============================================================
//  WEBSOCKET
// ============================================================
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  ws.playerId = null;
  ws.isTable = false;

  ws.on('message', (raw) => {
    let data;
    try { data = JSON.parse(raw); } catch { return; }
    handleMsg(ws, data);
  });

  ws.on('close', () => {
    if (ws.isTable) { tableWs = null; }
    if (ws.playerId && game) {
      const p = game.players.find(p => p.id === ws.playerId);
      if (p) { p.ws = null; p.connected = false; broadcastState(); }
    }
    if (ws.playerId && !game) {
      lobby = lobby.filter(l => l.id !== ws.playerId);
      broadcastLobby();
    }
  });
});

function send(ws, data) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(data));
}

// ============================================================
//  MESSAGE HANDLER
// ============================================================
const BOT_NAMES = ['小辣椒🤖','墨西哥卷🤖','玉米片🤖','仙人掌🤖'];

function handleMsg(ws, d) {
  switch(d.type) {
    case 'registerTable':
      tableWs = ws;
      ws.isTable = true;
      send(ws, {type:'config', ip: getLocalIP(), port: PORT});
      if (game) broadcastState();
      else broadcastLobby();
      break;

    case 'addBot': {
      if (game) { send(ws, {type:'error', msg:'游戏已开始'}); break; }
      if (lobby.length >= 4) { send(ws, {type:'error', msg:'最多4人'}); break; }
      const botIdx = lobby.filter(l => l.isBot).length;
      const botName = BOT_NAMES[botIdx] || ('Bot'+(botIdx+1));
      const botMeal = Math.random() < 0.5 ? 'taco' : 'burrito';
      const id = 'bot'+(++idCounter);
      lobby.push({ws:null, id, name:botName, mealType:botMeal, mealEmoji:botMeal==='taco'?'🌮':'🌯', isBot:true});
      broadcastLobby();
      break;
    }

    case 'removeBot': {
      if (game) break;
      const bi = lobby.findIndex(l => l.isBot);
      if (bi !== -1) lobby.splice(bi, 1);
      broadcastLobby();
      break;
    }

    case 'join': {
      const name = (d.name||'').replace(/[<>"'&]/g,'').slice(0,10)||'Player';
      const mealType = d.mealType === 'burrito' ? 'burrito' : 'taco';
      const id = 'p'+(++idCounter);
      ws.playerId = id;

      if (game) {
        // Try reconnect
        const dc = game.players.find(p => !p.connected && p.name === name);
        if (dc) { dc.ws = ws; dc.connected = true; ws.playerId = dc.id; sendPlayerState(dc); broadcastState(); break; }
        send(ws, {type:'error', msg:'游戏已开始，无法加入'}); break;
      }
      if (lobby.length >= 4) { send(ws, {type:'error', msg:'最多4人'}); break; }
      lobby.push({ws, id, name, mealType, mealEmoji: mealType==='taco'?'🌮':'🌯'});
      send(ws, {type:'joined', id, name});
      broadcastLobby();
      break;
    }

    case 'rejoin': {
      if (!game) { send(ws, {type:'error', msg:'没有进行中的游戏'}); break; }
      const p = game.players.find(p => p.id === d.playerId);
      if (p) { p.ws = ws; p.connected = true; ws.playerId = p.id; sendPlayerState(p); broadcastState(); }
      else send(ws, {type:'error', msg:'找不到玩家'});
      break;
    }

    case 'startGame':
      if (lobby.length < 2) { send(ws, {type:'error', msg:'至少需要2人'}); break; }
      initGame();
      break;

    case 'draw': doDraw(ws); break;
    case 'playCard': doPlayCard(ws, d); break;
    case 'selectTarget': doSelectTarget(ws, d); break;
    case 'discard': doDiscard(ws, d); break;
    case 'noBuenoBlock': doNoBuenoBlock(ws); break;
    case 'noBuenoPass': doNoBuenoPass(ws); break;
    case 'pickTrash': doPickTrash(ws, d); break;
    case 'pickCrow': doPickCrow(ws, d); break;
    case 'foodFightPick': doFoodFightPick(ws, d); break;
    case 'cancelAction': cancelAction(ws); break;
    case 'newGame': resetToLobby(); break;
    case 'endGame': resetToLobby(); break;
  }
}

// ============================================================
//  LOBBY
// ============================================================
function broadcastLobby() {
  const data = {type:'lobby', players: lobby.map(l => ({id:l.id, name:l.name, mealType:l.mealType, mealEmoji:l.mealEmoji, isBot:!!l.isBot}))};
  send(tableWs, data);
  lobby.forEach(l => send(l.ws, data));
}

// ============================================================
//  INIT GAME
// ============================================================
function initGame() {
  const n = lobby.length;
  const deck = buildDeck(n);
  game = {
    deck,
    trash: [],
    players: lobby.map((l, i) => ({
      id: l.id, ws: l.ws, name: l.name, index: i,
      mealType: l.mealType, mealEmoji: l.mealEmoji,
      hand: [], meal: [], connected: true, isBot: !!l.isBot,
    })),
    currentPlayer: 0,
    phase: 'draw',       // draw|play|target|noBueno|craftyCrowPick|trashPandaPick|foodFightPick|end
    targetAction: null,
    selectedCardIdx: null,
    noBueno: null,       // {card, action, onSuccess, responses:{}, timer}
    foodFight: null,     // {flipped:[], winnerId}
    log: [],
    finalRound: false,
  };

  // Deal 5, re-deal Health Inspectors
  for (const p of game.players) {
    let dealt = 0;
    while (dealt < 5 && game.deck.length > 0) {
      const c = game.deck.pop();
      if (c.type === 'health') { game.deck.unshift(c); shuffle(game.deck); }
      else { p.hand.push(c); dealt++; }
    }
  }

  addLog('🎮 游戏开始！');
  addLog(`轮到 ${cur().name} 抽牌`);
  lobby = [];
  broadcastState();
  game.players.forEach(p => sendPlayerState(p));
  scheduleBotTurn();
}

function cur() { return game.players[game.currentPlayer]; }

// ============================================================
//  DRAW
// ============================================================
function doDraw(ws) {
  if (!game || game.phase !== 'draw') return;
  const p = findPlayer(ws);
  if (!p || p.index !== game.currentPlayer) return;

  if (game.deck.length === 0) {
    game.finalRound = true;
    game.phase = 'play';
    broadcastState();
    sendPlayerState(p);
    return;
  }

  const c = game.deck.pop();
  if (c.type === 'health') {
    addLog(`⚠️ ${p.name} 抽到了 Health Inspector！`);
    const trashed = p.meal.splice(0, p.meal.length);
    trashed.forEach(t => game.trash.push(t));
    game.trash.push(c);
    addLog(`💥 ${p.name} 的 ${p.mealEmoji} 被清空了！`);
    nextTurn();
    return;
  }

  p.hand.push(c);
  addLog(`${p.name} 抽了一张牌`);
  game.phase = 'play';
  broadcastState();
  sendPlayerState(p);
}

// ============================================================
//  PLAY CARD — select from hand
// ============================================================
function doPlayCard(ws, d) {
  if (!game || game.phase !== 'play') return;
  const p = findPlayer(ws);
  if (!p || p.index !== game.currentPlayer) return;
  const idx = d.cardIndex;
  if (idx < 0 || idx >= p.hand.length) return;

  const c = p.hand[idx];

  if (c.type === 'food' || c.type === 'tummy' || c.type === 'hotsauce') {
    game.phase = 'target';
    game.targetAction = 'placeMeal';
    game.selectedCardIdx = idx;
    broadcastState();
    sendPlayerState(p);
  } else if (c.type === 'action') {
    if (c.action === 'noBueno') {
      send(ws, {type:'toast', msg:'No Bueno 只能在别人出牌时使用！'});
      return;
    }
    if (c.action === 'orderEnvy') {
      game.phase = 'target';
      game.targetAction = 'orderEnvy';
      game.selectedCardIdx = idx;
      broadcastState();
      sendPlayerState(p);
    } else if (c.action === 'craftyCrow') {
      const others = game.players.filter(q => q.index !== p.index && q.meal.length > 0);
      if (others.length === 0) { send(ws, {type:'toast', msg:'没有可偷的卡！'}); return; }
      game.phase = 'target';
      game.targetAction = 'craftyCrow';
      game.selectedCardIdx = idx;
      broadcastState();
      sendPlayerState(p);
    } else if (c.action === 'trashPanda') {
      if (game.trash.length === 0) { send(ws, {type:'toast', msg:'弃牌堆是空的！'}); return; }
      game.phase = 'trashPandaPick';
      game.selectedCardIdx = idx;
      broadcastState();
      send(ws, {type:'pickTrash', trash: game.trash.map(sanitizeCard)});
    } else if (c.action === 'foodFight') {
      executeFoodFight(p, idx);
    }
  }
}

// ============================================================
//  SELECT TARGET (player)
// ============================================================
function doSelectTarget(ws, d) {
  if (!game || game.phase !== 'target') return;
  const p = findPlayer(ws);
  if (!p || p.index !== game.currentPlayer) return;
  const targetIdx = d.playerIndex;
  const target = game.players[targetIdx];
  if (!target) return;
  const c = p.hand[game.selectedCardIdx];
  if (!c) return;

  if (game.targetAction === 'placeMeal') {
    tryWithNoBueno(p, c, `${p.name} 把 ${c.name} 放入 ${target.name} 的 ${target.mealEmoji}`, () => {
      target.meal.push({...c});
      p.hand.splice(game.selectedCardIdx, 1);
      const vs = c.val > 0 ? `+${c.val}` : c.val < 0 ? `${c.val}` : '×2';
      addLog(`${p.name} 把 ${c.name} (${vs}) 放入了 ${target.name} 的 ${target.mealEmoji}`);
      const cnName = CN_S[c.name.split(' ').slice(1).join(' ')] || c.name;
      if(c.type==='food') broadcastAction(`${p.name}给${target.name}加了${c.val}分`);
      else if(c.type==='tummy') broadcastAction(`${p.name}给${target.name}减了${Math.abs(c.val)}分`);
      else if(c.type==='hotsauce') broadcastAction(`${p.name}给${target.name}上了辣酱，翻倍！`);
      finishTurn(p);
    });
  } else if (game.targetAction === 'orderEnvy') {
    if (targetIdx === p.index) { send(ws, {type:'toast', msg:'不能和自己交换！'}); return; }
    tryWithNoBueno(p, c, `${p.name} 对 ${target.name} 使用 Order Envy`, () => {
      p.hand.splice(game.selectedCardIdx, 1);
      game.trash.push(c);
      const tmpMeal = p.meal; p.meal = target.meal; target.meal = tmpMeal;
      const tmpHand = p.hand; p.hand = target.hand; target.hand = tmpHand;
      addLog(`😈 ${p.name} 和 ${target.name} 交换了餐与手牌！`);
      broadcastEffect('orderEnvySwap', {name1: p.name, name2: target.name});
      broadcastAction(`${p.name}和${target.name}交换了餐和手牌`);
      finishTurn(p);
    });
  } else if (game.targetAction === 'craftyCrow') {
    if (targetIdx === p.index) { send(ws, {type:'toast', msg:'不能偷自己的！'}); return; }
    if (target.meal.length === 0) { send(ws, {type:'toast', msg:'该玩家餐中没有卡！'}); return; }
    // Show meal cards to pick
    game.phase = 'craftyCrowPick';
    game._crowTarget = targetIdx;
    send(ws, {type:'pickCrow', targetName: target.name, meal: target.meal.map(sanitizeCard)});
    broadcastState();
  }
}

// ============================================================
//  CRAFTY CROW PICK
// ============================================================
function doPickCrow(ws, d) {
  if (!game || game.phase !== 'craftyCrowPick') return;
  const p = findPlayer(ws);
  if (!p || p.index !== game.currentPlayer) return;
  const target = game.players[game._crowTarget];
  const ci = d.cardIndex;
  if (!target || ci < 0 || ci >= target.meal.length) return;
  const actionCard = p.hand[game.selectedCardIdx];
  const stolen = target.meal[ci];

  tryWithNoBueno(p, actionCard, `${p.name} 用 Crafty Crow 从 ${target.name} 偷卡`, () => {
    target.meal.splice(ci, 1);
    p.meal.push(stolen);
    p.hand.splice(game.selectedCardIdx, 1);
    game.trash.push(actionCard);
    addLog(`🐦‍⬛ ${p.name} 从 ${target.name} 的餐中偷走了 ${stolen.name}！`);
    const stolenCn = CN_S[stolen.name.split(' ').slice(1).join(' ')] || stolen.name;
    broadcastAction(`${p.name}从${target.name}偷走了${stolenCn}`);
    finishTurn(p);
  });
}

// ============================================================
//  TRASH PANDA PICK
// ============================================================
function doPickTrash(ws, d) {
  if (!game || game.phase !== 'trashPandaPick') return;
  const p = findPlayer(ws);
  if (!p || p.index !== game.currentPlayer) return;
  const ti = d.cardIndex;
  if (ti < 0 || ti >= game.trash.length) return;
  const actionCard = p.hand[game.selectedCardIdx];
  const picked = game.trash[ti];

  if (picked.type === 'health') {
    // Immediately triggers
    game.trash.splice(ti, 1);
    p.hand.splice(game.selectedCardIdx, 1);
    game.trash.push(actionCard);
    const trashed = p.meal.splice(0, p.meal.length);
    trashed.forEach(t => game.trash.push(t));
    game.trash.push(picked);
    addLog(`🦝 ${p.name} 用 Trash Panda 捡了 Health Inspector！💥 餐被清空！`);
    finishTurn(p);
    return;
  }

  tryWithNoBueno(p, actionCard, `${p.name} 使用 Trash Panda`, () => {
    game.trash.splice(ti, 1);
    p.hand.push(picked);
    p.hand.splice(game.selectedCardIdx, 1);
    game.trash.push(actionCard);
    addLog(`🦝 ${p.name} 从弃牌堆捡了一张牌`);
    broadcastEffect('trashPandaPicked', {});
    broadcastAction(`${p.name}从垃圾堆捡了一张牌`);
    finishTurn(p);
  });
}

// ============================================================
//  FOOD FIGHT
// ============================================================
function executeFoodFight(p, cardIdx) {
  const c = p.hand[cardIdx];
  broadcastCardPlayed(c);
  if (game.deck.length < game.players.length) {
    if (p.isBot) {
      // Bot can't do food fight, discard instead
      p.hand.splice(cardIdx, 1);
      game.trash.push(c);
      addLog(`${p.name} 弃掉了一张牌`);
      finishTurn(p);
      return;
    }
    send(p.ws, {type:'toast', msg:'牌堆不够 Food Fight！'});
    return;
  }

  p.hand.splice(cardIdx, 1);
  game.trash.push(c);

  const flipped = [];
  for (let i = 0; i < game.players.length; i++) {
    const pi = (p.index + i) % game.players.length;
    const card = game.deck.pop();
    flipped.push({playerIndex: pi, playerName: game.players[pi].name, card: sanitizeCard(card), _card: card, foodVal: card.type === 'food' ? card.val : 0});
  }

  let maxVal = Math.max(...flipped.map(f => f.foodVal));
  if (maxVal === 0) {
    addLog('🥊 Food Fight！没人翻到食材，平局！');
    flipped.forEach(f => game.deck.push(f._card));
    shuffle(game.deck);
    finishTurn(p);
    return;
  }

  const winner = flipped.find(f => f.foodVal === maxVal);
  game.foodFight = {flipped, winnerIndex: winner.playerIndex};
  game.phase = 'foodFightPick';

  addLog(`🥊 Food Fight！${game.players[winner.playerIndex].name} 翻到最高分！`);
  broadcastState();

  // Send pick prompt to winner
  const w = game.players[winner.playerIndex];
  send(w.ws, {type:'foodFightResult', flipped: flipped.map(f => ({...f, _card:undefined})), winnerIndex: winner.playerIndex});
  game.players.forEach(q => {
    if (q.index !== winner.playerIndex) {
      send(q.ws, {type:'foodFightResult', flipped: flipped.map(f => ({...f, _card:undefined})), winnerIndex: winner.playerIndex, viewOnly: true});
    }
  });
  send(tableWs, {type:'foodFightResult', flipped: flipped.map(f => ({...f, _card:undefined})), winnerIndex: winner.playerIndex});

  // If winner is a bot, auto-pick
  if (w.isBot) {
    setTimeout(() => botDoFoodFightPick(w), 1000 + Math.floor(Math.random() * 1000));
  }
}

function doFoodFightPick(ws, d) {
  if (!game || game.phase !== 'foodFightPick' || !game.foodFight) return;
  const p = findPlayer(ws);
  if (!p || p.index !== game.foodFight.winnerIndex) return;

  const idx = d.cardIndex;
  const ff = game.foodFight;
  if (idx < 0 || idx >= ff.flipped.length) return;

  const picked = ff.flipped[idx]._card;
  p.hand.push(picked);
  addLog(`${p.name} 选了 ${picked.name}`);

  // Rest go back to deck
  ff.flipped.forEach((f, i) => { if (i !== idx) game.deck.push(f._card); });
  shuffle(game.deck);

  game.foodFight = null;
  // Winner takes next turn
  game.currentPlayer = p.index;
  game.phase = 'draw';
  game.selectedCardIdx = null;
  game.targetAction = null;
  broadcastState();
  game.players.forEach(q => sendPlayerState(q));
}

// ============================================================
//  DISCARD
// ============================================================
function doDiscard(ws, d) {
  if (!game || (game.phase !== 'play' && game.phase !== 'target')) return;
  const p = findPlayer(ws);
  if (!p || p.index !== game.currentPlayer) return;
  const idx = d.cardIndex ?? game.selectedCardIdx;
  if (idx == null || idx < 0 || idx >= p.hand.length) return;
  const c = p.hand.splice(idx, 1)[0];
  game.trash.push(c);
  addLog(`${p.name} 弃掉了一张牌`);
  finishTurn(p);
}

// ============================================================
//  NO BUENO FLOW
// ============================================================
function tryWithNoBueno(player, card, desc, onSuccess) {
  // Broadcast TTS for the card
  broadcastCardPlayed(card);
  
  // Check if any other player has No Bueno
  const others = game.players.filter(q => q.index !== player.index && q.hand.some(h => h.action === 'noBueno') && q.connected);
  if (others.length === 0) { onSuccess(); return; }

  // Check if this is the player's last card — can't be blocked
  if (player.hand.length <= 1) { onSuccess(); return; }

  game.phase = 'noBueno';
  game.noBueno = {
    card, desc, onSuccess,
    responses: {},  // playerId -> 'pass' | 'block'
    eligibleIds: others.map(q => q.id),
    timer: setTimeout(() => resolveNoBueno(), 15000),
  };

  addLog(`⏳ ${desc} — 等待 No Bueno…`);
  broadcastState();

  // Send prompt to eligible players
  others.forEach(q => {
    if (q.isBot) {
      botNoBuenoDecide(q, card);
    } else {
      send(q.ws, {type:'noBuenoPrompt', card: sanitizeCard(card), playerName: player.name, desc});
    }
  });
}

function doNoBuenoBlock(ws) {
  if (!game || game.phase !== 'noBueno' || !game.noBueno) return;
  const p = findPlayer(ws);
  if (!p || !game.noBueno.eligibleIds.includes(p.id)) return;

  const nb = p.hand.find(h => h.action === 'noBueno');
  if (!nb) { send(ws, {type:'toast', msg:'你没有 No Bueno！'}); return; }

  clearTimeout(game.noBueno.timer);
  p.hand.splice(p.hand.indexOf(nb), 1);
  game.trash.push(nb);

  // Block: trash the played card too
  const curP = cur();
  if (game.selectedCardIdx != null && curP.hand[game.selectedCardIdx]) {
    const blocked = curP.hand.splice(game.selectedCardIdx, 1)[0];
    game.trash.push(blocked);
  }

  addLog(`🚫 ${p.name} 用 No Bueno 阻挡了！`);
  broadcastEffect('noBuenoBlocked', {blockerName: p.name});
  game.noBueno = null;
  finishTurn(curP);
}

function doNoBuenoPass(ws) {
  if (!game || game.phase !== 'noBueno' || !game.noBueno) return;
  const p = findPlayer(ws);
  if (!p) return;
  game.noBueno.responses[p.id] = 'pass';

  // Check if all eligible responded
  const allResponded = game.noBueno.eligibleIds.every(id => game.noBueno.responses[id]);
  if (allResponded) resolveNoBueno();
}

function resolveNoBueno() {
  if (!game || !game.noBueno) return;
  clearTimeout(game.noBueno.timer);
  const onSuccess = game.noBueno.onSuccess;
  game.noBueno = null;
  onSuccess();
}

// ============================================================
//  CANCEL / BACK
// ============================================================
function cancelAction(ws) {
  if (!game) return;
  game.phase = 'play';
  game.selectedCardIdx = null;
  game.targetAction = null;
  broadcastState();
  const p = findPlayer(ws);
  if (p) sendPlayerState(p);
}

// ============================================================
//  TURN MANAGEMENT
// ============================================================
function finishTurn(player) {
  game.selectedCardIdx = null;
  game.targetAction = null;
  game.noBueno = null;

  if (player.hand.length === 0) {
    addLog(`🏁 ${player.name} 打出了最后一张牌！游戏结束！`);
    endGame();
    return;
  }
  nextTurn();
}

function nextTurn() {
  game.currentPlayer = (game.currentPlayer + 1) % game.players.length;

  if (game.deck.length === 0) game.finalRound = true;

  if (game.finalRound) {
    let checked = 0;
    while (cur().hand.length === 0 && checked < game.players.length) {
      game.currentPlayer = (game.currentPlayer + 1) % game.players.length;
      checked++;
    }
    if (checked >= game.players.length) { endGame(); return; }
  }

  game.phase = game.deck.length > 0 ? 'draw' : 'play';
  addLog(`轮到 ${cur().name}${game.phase==='draw'?' 抽牌':' 出牌'}`);
  broadcastState();
  game.players.forEach(p => sendPlayerState(p));
  scheduleBotTurn();
}

function endGame() {
  game.phase = 'end';
  const ranked = [...game.players].sort((a, b) => mealScore(b.meal) - mealScore(a.meal));
  const top = mealScore(ranked[0].meal);
  const result = {
    type: 'gameOver',
    rankings: ranked.map((p, i) => ({
      name: p.name, index: p.index, mealEmoji: p.mealEmoji,
      score: mealScore(p.meal),
      meal: p.meal.map(sanitizeCard),
      rank: i,
      isWinner: mealScore(p.meal) === top,
    })),
  };
  send(tableWs, result);
  game.players.forEach(p => send(p.ws, result));
  broadcastState();
}

function resetToLobby() {
  if (game) {
    game.players.forEach(p => {
      if (p.isBot) {
        lobby.push({ws:null, id:p.id, name:p.name, mealType:p.mealType, mealEmoji:p.mealEmoji, isBot:true});
      } else if (p.ws && p.connected) {
        lobby.push({ws:p.ws, id:p.id, name:p.name, mealType:p.mealType, mealEmoji:p.mealEmoji});
      }
    });
  }
  game = null;
  broadcastLobby();
}

// ============================================================
//  BROADCAST HELPERS
// ============================================================
function broadcastState() {
  if (!game) return;
  const state = {
    type: 'state',
    players: game.players.map(p => ({
      name: p.name, index: p.index, mealEmoji: p.mealEmoji,
      meal: p.meal.map(sanitizeCard),
      score: mealScore(p.meal),
      handCount: p.hand.length,
      connected: p.connected,
    })),
    currentPlayer: game.currentPlayer,
    phase: game.phase,
    targetAction: game.targetAction,
    deckCount: game.deck.length,
    trashCount: game.trash.length,
    finalRound: game.finalRound,
    log: game.log.slice(0, 20),
  };
  send(tableWs, state);
  // Also send to players (they see the shared state)
  game.players.forEach(p => send(p.ws, state));
}

function sendPlayerState(p) {
  if (!p.ws || !p.connected || p.isBot) return;
  const isMyTurn = p.index === game.currentPlayer;
  send(p.ws, {
    type: 'yourState',
    hand: p.hand.map(sanitizeCard),
    isMyTurn,
    phase: game.phase,
    targetAction: isMyTurn ? game.targetAction : null,
    selectedCardIdx: isMyTurn ? game.selectedCardIdx : null,
    myIndex: p.index,
    myMeal: p.meal.map(sanitizeCard),
    myScore: mealScore(p.meal),
  });
}

function sanitizeCard(c) {
  return {name:c.name, type:c.type, val:c.val, desc:c.desc, action:c.action, cid:c.cid};
}

function findPlayer(ws) {
  return game ? game.players.find(p => p.id === ws.playerId) : null;
}

function addLog(msg) {
  if (game) { game.log.unshift(msg); if (game.log.length > 40) game.log.pop(); }
}

// ============================================================
//  BOT AI LOGIC
// ============================================================
function scheduleBotTurn() {
  if (!game) return;
  const p = cur();
  if (!p.isBot) return;

  const delay = 800 + Math.floor(Math.random() * 1200);
  setTimeout(() => {
    if (!game || cur() !== p) return;
    botAct(p);
  }, delay);
}

function botAct(p) {
  if (!game) return;
  const phase = game.phase;

  if (phase === 'draw') {
    botDoDraw(p);
  } else if (phase === 'play') {
    botDoPlay(p);
  } else if (phase === 'target') {
    botDoTarget(p);
  } else if (phase === 'trashPandaPick') {
    botDoTrashPick(p);
  } else if (phase === 'craftyCrowPick') {
    botDoCrowPick(p);
  } else if (phase === 'foodFightPick') {
    botDoFoodFightPick(p);
  }
}

function botDoDraw(p) {
  if (!game || game.phase !== 'draw' || p.index !== game.currentPlayer) return;

  if (game.deck.length === 0) {
    game.finalRound = true;
    game.phase = 'play';
    broadcastState();
    // re-trigger bot play
    setTimeout(() => { if (game && cur() === p) botDoPlay(p); }, 600);
    return;
  }

  const c = game.deck.pop();
  if (c.type === 'health') {
    addLog(`⚠️ ${p.name} 抽到了 Health Inspector！`);
    const trashed = p.meal.splice(0, p.meal.length);
    trashed.forEach(t => game.trash.push(t));
    game.trash.push(c);
    addLog(`💥 ${p.name} 的 ${p.mealEmoji} 被清空了！`);
    nextTurn();
    return;
  }

  p.hand.push(c);
  addLog(`${p.name} 抽了一张牌`);
  game.phase = 'play';
  broadcastState();
  setTimeout(() => { if (game && cur() === p && game.phase === 'play') botDoPlay(p); }, 600 + Math.floor(Math.random() * 800));
}

function botDoPlay(p) {
  if (!game || game.phase !== 'play' || p.index !== game.currentPlayer) return;

  // Strategy: prefer placing high-value food on self, tummy on others, action cards, discard no-bueno or low-value
  const hand = p.hand;
  if (hand.length === 0) { nextTurn(); return; }

  // Find best card to play
  let bestIdx = -1, bestPriority = -100;
  for (let i = 0; i < hand.length; i++) {
    const c = hand[i];
    let pri = 0;
    if (c.type === 'food') pri = c.val + 5;           // food is good (+6 to +8)
    else if (c.type === 'hotsauce') pri = 9;           // hotsauce is great
    else if (c.type === 'tummy') pri = 3;              // can put on others
    else if (c.action === 'foodFight') pri = 7;
    else if (c.action === 'orderEnvy') pri = 4;
    else if (c.action === 'craftyCrow') {
      const others = game.players.filter(q => q.index !== p.index && q.meal.length > 0);
      pri = others.length > 0 ? 5 : -10;
    }
    else if (c.action === 'trashPanda') pri = game.trash.length > 0 ? 3 : -10;
    else if (c.action === 'noBueno') pri = -5;         // can't play, low priority, will discard
    if (pri > bestPriority) { bestPriority = pri; bestIdx = i; }
  }

  if (bestIdx === -1) bestIdx = 0;
  const c = hand[bestIdx];

  // If best option is noBueno (can't play), discard worst card
  if (c.action === 'noBueno' || bestPriority < 0) {
    // Discard least useful card
    let worstIdx = 0, worstPri = 999;
    for (let i = 0; i < hand.length; i++) {
      let pri = 0;
      if (hand[i].type === 'food') pri = hand[i].val + 5;
      else if (hand[i].type === 'hotsauce') pri = 9;
      else if (hand[i].type === 'tummy') pri = 3;
      else if (hand[i].action === 'noBueno') pri = 1;
      else if (hand[i].action === 'trashPanda' && game.trash.length === 0) pri = 0;
      else pri = 4;
      if (pri < worstPri) { worstPri = pri; worstIdx = i; }
    }
    const disc = hand.splice(worstIdx, 1)[0];
    game.trash.push(disc);
    addLog(`${p.name} 弃掉了一张牌`);
    finishTurn(p);
    return;
  }

  if (c.type === 'food' || c.type === 'tummy' || c.type === 'hotsauce') {
    game.phase = 'target';
    game.targetAction = 'placeMeal';
    game.selectedCardIdx = bestIdx;
    broadcastState();
    setTimeout(() => { if (game && cur() === p) botDoTarget(p); }, 500 + Math.floor(Math.random() * 500));
  } else if (c.action === 'orderEnvy') {
    game.phase = 'target';
    game.targetAction = 'orderEnvy';
    game.selectedCardIdx = bestIdx;
    broadcastState();
    setTimeout(() => { if (game && cur() === p) botDoTarget(p); }, 500 + Math.floor(Math.random() * 500));
  } else if (c.action === 'craftyCrow') {
    const others = game.players.filter(q => q.index !== p.index && q.meal.length > 0);
    if (others.length === 0) {
      const disc = hand.splice(bestIdx, 1)[0];
      game.trash.push(disc);
      addLog(`${p.name} 弃掉了一张牌`);
      finishTurn(p);
    } else {
      game.phase = 'target';
      game.targetAction = 'craftyCrow';
      game.selectedCardIdx = bestIdx;
      broadcastState();
      setTimeout(() => { if (game && cur() === p) botDoTarget(p); }, 500 + Math.floor(Math.random() * 500));
    }
  } else if (c.action === 'trashPanda') {
    if (game.trash.length === 0) {
      const disc = hand.splice(bestIdx, 1)[0];
      game.trash.push(disc);
      addLog(`${p.name} 弃掉了一张牌`);
      finishTurn(p);
    } else {
      game.phase = 'trashPandaPick';
      game.selectedCardIdx = bestIdx;
      broadcastState();
      setTimeout(() => { if (game && cur() === p) botDoTrashPick(p); }, 500 + Math.floor(Math.random() * 500));
    }
  } else if (c.action === 'foodFight') {
    executeFoodFight(p, bestIdx);
  }
}

function botDoTarget(p) {
  if (!game || game.phase !== 'target' || p.index !== game.currentPlayer) return;
  const c = p.hand[game.selectedCardIdx];
  if (!c) return;

  if (game.targetAction === 'placeMeal') {
    if (c.type === 'food' || c.type === 'hotsauce') {
      // Place on self (or self if hotsauce and self has highest score)
      botSelectTarget(p, p.index);
    } else if (c.type === 'tummy') {
      // Place on opponent with highest score
      const others = game.players.filter(q => q.index !== p.index);
      const target = others.reduce((best, q) => mealScore(q.meal) > mealScore(best.meal) ? q : best, others[0]);
      botSelectTarget(p, target.index);
    }
  } else if (game.targetAction === 'orderEnvy') {
    // Swap with player who has best meal
    const others = game.players.filter(q => q.index !== p.index);
    const target = others.reduce((best, q) => mealScore(q.meal) > mealScore(best.meal) ? q : best, others[0]);
    if (mealScore(target.meal) > mealScore(p.meal)) {
      botSelectTarget(p, target.index);
    } else {
      // Not worth swapping, discard
      cancelBotAction(p);
    }
  } else if (game.targetAction === 'craftyCrow') {
    // Target player with best meal items
    const others = game.players.filter(q => q.index !== p.index && q.meal.length > 0);
    if (others.length === 0) { cancelBotAction(p); return; }
    const target = others.reduce((best, q) => mealScore(q.meal) > mealScore(best.meal) ? q : best, others[0]);
    // Move to crow pick phase
    game.phase = 'craftyCrowPick';
    game._crowTarget = target.index;
    broadcastState();
    setTimeout(() => { if (game) botDoCrowPick(p); }, 500 + Math.floor(Math.random() * 500));
  }
}

function cancelBotAction(p) {
  const idx = game.selectedCardIdx;
  if (idx != null && p.hand[idx]) {
    const disc = p.hand.splice(idx, 1)[0];
    game.trash.push(disc);
    addLog(`${p.name} 弃掉了一张牌`);
  }
  game.selectedCardIdx = null;
  game.targetAction = null;
  finishTurn(p);
}

function botSelectTarget(p, targetIdx) {
  // Simulate doSelectTarget
  const fakeWs = {playerId: p.id};
  doSelectTarget(fakeWs, {playerIndex: targetIdx});
}

function botDoTrashPick(p) {
  if (!game || game.phase !== 'trashPandaPick' || p.index !== game.currentPlayer) return;
  // Pick the best card from trash
  let bestIdx = 0, bestVal = -999;
  for (let i = 0; i < game.trash.length; i++) {
    const c = game.trash[i];
    let v = 0;
    if (c.type === 'food') v = c.val + 3;
    else if (c.type === 'hotsauce') v = 6;
    else if (c.type === 'health') v = -20;
    else if (c.type === 'tummy') v = -1;
    else v = 2;
    if (v > bestVal) { bestVal = v; bestIdx = i; }
  }
  const fakeWs = {playerId: p.id};
  doPickTrash(fakeWs, {cardIndex: bestIdx});
}

function botDoCrowPick(p) {
  if (!game || game.phase !== 'craftyCrowPick' || p.index !== game.currentPlayer) return;
  const target = game.players[game._crowTarget];
  if (!target || target.meal.length === 0) { cancelBotAction(p); return; }
  // Steal the highest-value card
  let bestIdx = 0, bestVal = -999;
  for (let i = 0; i < target.meal.length; i++) {
    const c = target.meal[i];
    let v = c.type === 'food' ? c.val : c.type === 'hotsauce' ? 5 : c.type === 'tummy' ? -5 : 0;
    if (v > bestVal) { bestVal = v; bestIdx = i; }
  }
  const fakeWs = {playerId: p.id};
  doPickCrow(fakeWs, {cardIndex: bestIdx});
}

function botDoFoodFightPick(p) {
  if (!game || game.phase !== 'foodFightPick' || !game.foodFight) return;
  if (p.index !== game.foodFight.winnerIndex) return;
  // Pick the highest-value food card
  const ff = game.foodFight;
  let bestIdx = 0, bestVal = -999;
  for (let i = 0; i < ff.flipped.length; i++) {
    const c = ff.flipped[i]._card;
    let v = c.type === 'food' ? c.val : 0;
    if (v > bestVal) { bestVal = v; bestIdx = i; }
  }
  const fakeWs = {playerId: p.id};
  doFoodFightPick(fakeWs, {cardIndex: bestIdx});
}

function botNoBuenoDecide(p, card) {
  // Bot decides whether to block with No Bueno
  // Block if the card is high-value and targeting them or if action is very harmful
  const delay = 1000 + Math.floor(Math.random() * 2000);
  setTimeout(() => {
    if (!game || game.phase !== 'noBueno' || !game.noBueno) return;
    if (!game.noBueno.eligibleIds.includes(p.id)) return;
    // 30% chance to block, higher for high-value cards
    const blockChance = card.type === 'hotsauce' ? 0.15 : card.val >= 3 ? 0.4 : card.action === 'orderEnvy' ? 0.5 : 0.2;
    if (Math.random() < blockChance) {
      const fakeWs = {playerId: p.id};
      doNoBuenoBlock(fakeWs);
    } else {
      game.noBueno.responses[p.id] = 'pass';
      const allResponded = game.noBueno.eligibleIds.every(id => game.noBueno.responses[id]);
      if (allResponded) resolveNoBueno();
    }
  }, delay);
}

// ============================================================
//  START
// ============================================================
server.listen(PORT, '0.0.0.0', () => {
  const ip = getLocalIP();
  console.log('');
  console.log('  🌮 Taco vs Burrito Online 🌯');
  console.log('  ─────────────────────────────');
  console.log(`  桌面显示: http://${ip}:${PORT}`);
  console.log(`  玩家加入: http://${ip}:${PORT}/player.html`);
  console.log('');
  console.log('  在电脑上打开桌面显示，手机扫QR码加入！');
  console.log('');
});
