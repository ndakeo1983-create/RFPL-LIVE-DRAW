const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// ══════════════════════════════════════
// STATE
// ══════════════════════════════════════
let state = {
  drawTriggered: false,
  packs: [],        // 40 pre-made packs loaded by admin
  pool: [],         // unclaimed pack indices
  claims: {},       // { sessionId: { pack, claimedAt, order } }
  claimOrder: 0
};

// ══════════════════════════════════════
// 40 RANDOM TEST PACKS
// Replace with real packs before August draw
// Each pack: { def, mid1, mid2, str }
// ══════════════════════════════════════
const TEST_PACKS = [
  {def:{name:'Trent Alexander-Arnold',club:'Liverpool'},mid1:{name:'Mohamed Salah',club:'Liverpool'},mid2:{name:'Pascal Gross',club:'Brighton'},str:{name:'Erling Haaland',club:'Man City'}},
  {def:{name:'Virgil van Dijk',club:'Liverpool'},mid1:{name:'Phil Foden',club:'Man City'},mid2:{name:'Matheus Cunha',club:'Wolves'},str:{name:'Ollie Watkins',club:'Aston Villa'}},
  {def:{name:'William Saliba',club:'Arsenal'},mid1:{name:'Bukayo Saka',club:'Arsenal'},mid2:{name:'Brennan Johnson',club:'Spurs'},str:{name:'Alexander Isak',club:'Newcastle'}},
  {def:{name:'Ruben Dias',club:'Man City'},mid1:{name:'Cole Palmer',club:'Chelsea'},mid2:{name:'Noni Madueke',club:'Chelsea'},str:{name:'Dominic Solanke',club:'Spurs'}},
  {def:{name:'Pedro Porro',club:'Spurs'},mid1:{name:'Bruno Fernandes',club:'Man Utd'},mid2:{name:'Harvey Barnes',club:'Newcastle'},str:{name:'Chris Wood',club:'Nott\'m Forest'}},
  {def:{name:'Marc Guehi',club:'Crystal Palace'},mid1:{name:'Martin Odegaard',club:'Arsenal'},mid2:{name:'Dwight McNeil',club:'Everton'},str:{name:'Yoane Wissa',club:'Brentford'}},
  {def:{name:'Josko Gvardiol',club:'Man City'},mid1:{name:'James Maddison',club:'Spurs'},mid2:{name:'Emile Smith Rowe',club:'Fulham'},str:{name:'Jean-Philippe Mateta',club:'Crystal Palace'}},
  {def:{name:'Levi Colwill',club:'Chelsea'},mid1:{name:'Eberechi Eze',club:'Crystal Palace'},mid2:{name:'Jacob Ramsey',club:'Aston Villa'},str:{name:'Lyle Foster',club:'Burnley'}},
  {def:{name:'Ezri Konsa',club:'Aston Villa'},mid1:{name:'Jarrod Bowen',club:'West Ham'},mid2:{name:'Bryan Mbeumo',club:'Brentford'},str:{name:'Danny Welbeck',club:'Brighton'}},
  {def:{name:'Gabriel Magalhaes',club:'Arsenal'},mid1:{name:'Marcus Rashford',club:'Man Utd'},mid2:{name:'Andreas Pereira',club:'Fulham'},str:{name:'Evan Ferguson',club:'Brighton'}},
  {def:{name:'Trent Alexander-Arnold',club:'Liverpool'},mid1:{name:'Cole Palmer',club:'Chelsea'},mid2:{name:'Harvey Barnes',club:'Newcastle'},str:{name:'Alexander Isak',club:'Newcastle'}},
  {def:{name:'William Saliba',club:'Arsenal'},mid1:{name:'Bukayo Saka',club:'Arsenal'},mid2:{name:'Bryan Mbeumo',club:'Brentford'},str:{name:'Ollie Watkins',club:'Aston Villa'}},
  {def:{name:'Ruben Dias',club:'Man City'},mid1:{name:'Mohamed Salah',club:'Liverpool'},mid2:{name:'Matheus Cunha',club:'Wolves'},str:{name:'Chris Wood',club:'Nott\'m Forest'}},
  {def:{name:'Virgil van Dijk',club:'Liverpool'},mid1:{name:'Martin Odegaard',club:'Arsenal'},mid2:{name:'Brennan Johnson',club:'Spurs'},str:{name:'Erling Haaland',club:'Man City'}},
  {def:{name:'Josko Gvardiol',club:'Man City'},mid1:{name:'Phil Foden',club:'Man City'},mid2:{name:'Jacob Ramsey',club:'Aston Villa'},str:{name:'Dominic Solanke',club:'Spurs'}},
  {def:{name:'Marc Guehi',club:'Crystal Palace'},mid1:{name:'Bruno Fernandes',club:'Man Utd'},mid2:{name:'Pascal Gross',club:'Brighton'},str:{name:'Yoane Wissa',club:'Brentford'}},
  {def:{name:'Pedro Porro',club:'Spurs'},mid1:{name:'Eberechi Eze',club:'Crystal Palace'},mid2:{name:'Dwight McNeil',club:'Everton'},str:{name:'Jean-Philippe Mateta',club:'Crystal Palace'}},
  {def:{name:'Gabriel Magalhaes',club:'Arsenal'},mid1:{name:'James Maddison',club:'Spurs'},mid2:{name:'Noni Madueke',club:'Chelsea'},str:{name:'Danny Welbeck',club:'Brighton'}},
  {def:{name:'Levi Colwill',club:'Chelsea'},mid1:{name:'Jarrod Bowen',club:'West Ham'},mid2:{name:'Emile Smith Rowe',club:'Fulham'},str:{name:'Evan Ferguson',club:'Brighton'}},
  {def:{name:'Ezri Konsa',club:'Aston Villa'},mid1:{name:'Marcus Rashford',club:'Man Utd'},mid2:{name:'Andreas Pereira',club:'Fulham'},str:{name:'Lyle Foster',club:'Burnley'}},
  {def:{name:'Trent Alexander-Arnold',club:'Liverpool'},mid1:{name:'Jarrod Bowen',club:'West Ham'},mid2:{name:'Brennan Johnson',club:'Spurs'},str:{name:'Ollie Watkins',club:'Aston Villa'}},
  {def:{name:'William Saliba',club:'Arsenal'},mid1:{name:'Phil Foden',club:'Man City'},mid2:{name:'Andreas Pereira',club:'Fulham'},str:{name:'Erling Haaland',club:'Man City'}},
  {def:{name:'Virgil van Dijk',club:'Liverpool'},mid1:{name:'Bukayo Saka',club:'Arsenal'},mid2:{name:'Pascal Gross',club:'Brighton'},str:{name:'Alexander Isak',club:'Newcastle'}},
  {def:{name:'Ruben Dias',club:'Man City'},mid1:{name:'Eberechi Eze',club:'Crystal Palace'},mid2:{name:'Harvey Barnes',club:'Newcastle'},str:{name:'Chris Wood',club:'Nott\'m Forest'}},
  {def:{name:'Pedro Porro',club:'Spurs'},mid1:{name:'Cole Palmer',club:'Chelsea'},mid2:{name:'Jacob Ramsey',club:'Aston Villa'},str:{name:'Dominic Solanke',club:'Spurs'}},
  {def:{name:'Marc Guehi',club:'Crystal Palace'},mid1:{name:'Mohamed Salah',club:'Liverpool'},mid2:{name:'Matheus Cunha',club:'Wolves'},str:{name:'Yoane Wissa',club:'Brentford'}},
  {def:{name:'Josko Gvardiol',club:'Man City'},mid1:{name:'Martin Odegaard',club:'Arsenal'},mid2:{name:'Dwight McNeil',club:'Everton'},str:{name:'Jean-Philippe Mateta',club:'Crystal Palace'}},
  {def:{name:'Gabriel Magalhaes',club:'Arsenal'},mid1:{name:'Bruno Fernandes',club:'Man Utd'},mid2:{name:'Noni Madueke',club:'Chelsea'},str:{name:'Danny Welbeck',club:'Brighton'}},
  {def:{name:'Levi Colwill',club:'Chelsea'},mid1:{name:'James Maddison',club:'Spurs'},mid2:{name:'Emile Smith Rowe',club:'Fulham'},str:{name:'Evan Ferguson',club:'Brighton'}},
  {def:{name:'Ezri Konsa',club:'Aston Villa'},mid1:{name:'Marcus Rashford',club:'Man Utd'},mid2:{name:'Bryan Mbeumo',club:'Brentford'},str:{name:'Lyle Foster',club:'Burnley'}},
  {def:{name:'Trent Alexander-Arnold',club:'Liverpool'},mid1:{name:'Martin Odegaard',club:'Arsenal'},mid2:{name:'Emile Smith Rowe',club:'Fulham'},str:{name:'Chris Wood',club:'Nott\'m Forest'}},
  {def:{name:'Virgil van Dijk',club:'Liverpool'},mid1:{name:'Cole Palmer',club:'Chelsea'},mid2:{name:'Jacob Ramsey',club:'Aston Villa'},str:{name:'Ollie Watkins',club:'Aston Villa'}},
  {def:{name:'William Saliba',club:'Arsenal'},mid1:{name:'Marcus Rashford',club:'Man Utd'},mid2:{name:'Andreas Pereira',club:'Fulham'},str:{name:'Alexander Isak',club:'Newcastle'}},
  {def:{name:'Ruben Dias',club:'Man City'},mid1:{name:'Jarrod Bowen',club:'West Ham'},mid2:{name:'Pascal Gross',club:'Brighton'},str:{name:'Erling Haaland',club:'Man City'}},
  {def:{name:'Pedro Porro',club:'Spurs'},mid1:{name:'Phil Foden',club:'Man City'},mid2:{name:'Matheus Cunha',club:'Wolves'},str:{name:'Dominic Solanke',club:'Spurs'}},
  {def:{name:'Marc Guehi',club:'Crystal Palace'},mid1:{name:'Bukayo Saka',club:'Arsenal'},mid2:{name:'Harvey Barnes',club:'Newcastle'},str:{name:'Yoane Wissa',club:'Brentford'}},
  {def:{name:'Josko Gvardiol',club:'Man City'},mid1:{name:'Eberechi Eze',club:'Crystal Palace'},mid2:{name:'Noni Madueke',club:'Chelsea'},str:{name:'Jean-Philippe Mateta',club:'Crystal Palace'}},
  {def:{name:'Gabriel Magalhaes',club:'Arsenal'},mid1:{name:'Bruno Fernandes',club:'Man Utd'},mid2:{name:'Dwight McNeil',club:'Everton'},str:{name:'Danny Welbeck',club:'Brighton'}},
  {def:{name:'Levi Colwill',club:'Chelsea'},mid1:{name:'Mohamed Salah',club:'Liverpool'},mid2:{name:'Brennan Johnson',club:'Spurs'},str:{name:'Evan Ferguson',club:'Brighton'}},
  {def:{name:'Ezri Konsa',club:'Aston Villa'},mid1:{name:'James Maddison',club:'Spurs'},mid2:{name:'Bryan Mbeumo',club:'Brentford'},str:{name:'Lyle Foster',club:'Burnley'}}
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ══════════════════════════════════════
// LOAD PACKS (admin loads before draw)
// ══════════════════════════════════════
app.post('/load-packs', (req, res) => {
  const { packs } = req.body;
  if (!packs || packs.length !== 40) {
    return res.json({ success: false, message: 'Must provide exactly 40 packs' });
  }
  state.packs = packs;
  state.pool = shuffle([...Array(40).keys()]);
  state.claims = {};
  state.claimOrder = 0;
  state.drawTriggered = false;
  res.json({ success: true, message: '40 packs loaded and shuffled into pool' });
});

// ══════════════════════════════════════
// TRIGGER DRAW (opens the link for claims)
// ══════════════════════════════════════
app.post('/trigger', (req, res) => {
  if (state.packs.length !== 40) {
    return res.json({ success: false, message: 'Load 40 packs first' });
  }
  if (state.drawTriggered) {
    return res.json({ success: false, message: 'Draw already triggered' });
  }
  state.drawTriggered = true;
  res.json({ success: true, message: 'Draw is LIVE! Share the link now.' });
});

// ══════════════════════════════════════
// CLAIM PACK (participant taps link)
// ══════════════════════════════════════
app.post('/claim', (req, res) => {
  const { sessionId, name } = req.body;
  if (!state.drawTriggered) {
    return res.json({ ready: false, message: 'Draw not live yet' });
  }
  // Already claimed
  if (state.claims[sessionId]) {
    return res.json({ ready: true, claimed: true, pack: state.claims[sessionId].pack, order: state.claims[sessionId].order });
  }
  // Pool empty
  if (state.pool.length === 0) {
    return res.json({ ready: false, message: 'All packs claimed' });
  }
  // Assign random pack from pool
  const packIdx = state.pool.shift();
  state.claimOrder++;
  state.claims[sessionId] = {
    pack: state.packs[packIdx],
    name: name || 'Unknown',
    claimedAt: new Date().toISOString(),
    order: state.claimOrder
  };
  res.json({ ready: true, claimed: true, pack: state.claims[sessionId].pack, order: state.claimOrder });
});

// ══════════════════════════════════════
// STATUS
// ══════════════════════════════════════
app.get('/status', (req, res) => {
  res.json({
    packsLoaded: state.packs.length,
    drawTriggered: state.drawTriggered,
    claimed: Object.keys(state.claims).length,
    remaining: state.pool.length
  });
});

// ══════════════════════════════════════
// RESULTS (admin sees all claims)
// ══════════════════════════════════════
app.get('/results', (req, res) => {
  const results = Object.entries(state.claims)
    .map(([sid, c]) => ({
      order: c.order,
      name: c.name,
      claimedAt: c.claimedAt,
      def: c.pack.def.name + ' (' + c.pack.def.club + ')',
      mid1: c.pack.mid1.name + ' (' + c.pack.mid1.club + ')',
      mid2: c.pack.mid2.name + ' (' + c.pack.mid2.club + ')',
      str: c.pack.str.name + ' (' + c.pack.str.club + ')'
    }))
    .sort((a, b) => a.order - b.order);
  res.json({ total: results.length, results });
});

// ══════════════════════════════════════
// RESET
// ══════════════════════════════════════
app.post('/reset', (req, res) => {
  state = { drawTriggered: false, packs: [], pool: [], claims: {}, claimOrder: 0 };
  res.json({ success: true, message: 'Draw reset' });
});

// ══════════════════════════════════════
// LOAD TEST PACKS SHORTCUT
// ══════════════════════════════════════
app.post('/load-test', (req, res) => {
  state.packs = TEST_PACKS;
  state.pool = shuffle([...Array(40).keys()]);
  state.claims = {};
  state.claimOrder = 0;
  state.drawTriggered = false;
  res.json({ success: true, message: '40 test packs loaded and ready' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('RFPL Draw v2 running on port ' + PORT));
