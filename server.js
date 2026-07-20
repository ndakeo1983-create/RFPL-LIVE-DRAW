8const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Draw state
let drawState = {
  triggered: false,
  assignments: {}
};

// Dummy player pool for testing
const PLAYERS = {
  def: ['Trent Alexander-Arnold','Virgil van Dijk','William Saliba','Ruben Dias','Pedro Porro','Marc Guehi','Josko Gvardiol','Levi Colwill','Ezri Konsa','Gabriel Magalhaes'],
  mid1: ['Mohamed Salah','Phil Foden','Bukayo Saka','Cole Palmer','Bruno Fernandes','Martin Odegaard','James Maddison','Eberechi Eze','Jarrod Bowen','Marcus Rashford'],
  mid2: ['Pascal Gross','Matheus Cunha','Brennan Johnson','Noni Madueke','Harvey Barnes','Dwight McNeil','Emile Smith Rowe','Jacob Ramsey','Bryan Mbeumo','Andreas Pereira'],
  str: ['Erling Haaland','Ollie Watkins','Alexander Isak','Dominic Solanke','Chris Wood','Yoane Wissa','Jean-Philippe Mateta','Lyle Foster','Danny Welbeck','Evan Ferguson']
};

// Participants
const PARTICIPANTS = {};
for (let i = 1; i <= 40; i++) PARTICIPANTS[i] = 'Player ' + i;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// TRIGGER THE DRAW
app.post('/trigger', (req, res) => {
  if (drawState.triggered) {
    return res.json({ success: false, message: 'Draw already triggered' });
  }

  const defs = shuffle(PLAYERS.def);
  const mid1s = shuffle(PLAYERS.mid1);
  const mid2s = shuffle(PLAYERS.mid2);
  const strs = shuffle(PLAYERS.str);

  for (let i = 1; i <= 40; i++) {
    const idx = (i - 1) % 10;
    drawState.assignments[i] = [
      { pos: 'def', name: defs[idx], club: 'Club TBA' },
      { pos: 'mid', name: mid1s[idx], club: 'Club TBA' },
      { pos: 'mid', name: mid2s[idx], club: 'Club TBA' },
      { pos: 'str', name: strs[idx], club: 'Club TBA' }
    ];
  }

  drawState.triggered = true;
  res.json({ success: true, message: 'Draw triggered! 40 packs assigned.' });
});

// GET PACK
app.get('/pack/:num', (req, res) => {
  const num = parseInt(req.params.num);
  if (!drawState.triggered) {
    return res.json({ ready: false, message: 'Draw not triggered yet' });
  }
  if (!drawState.assignments[num]) {
    return res.json({ ready: false, message: 'Invalid number' });
  }
  res.json({
    ready: true,
    name: PARTICIPANTS[num],
    pack: drawState.assignments[num]
  });
});

// STATUS
app.get('/status', (req, res) => {
  res.json({ triggered: drawState.triggered });
});
// RESET (for testing only)
app.post('/reset', (req, res) => {
  drawState = { triggered: false, assignments: {} };
  res.json({ success: true, message: 'Draw reset' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('RFPL Draw server running on port ' + PORT));
