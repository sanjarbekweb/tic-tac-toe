const name = prompt("Ismingizni kiriting", "Mehmon");


import { io } from 'socket.io-client';

const socket = io('http://localhost:3001', { transports: ['websocket'] });

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const roomEl = document.getElementById('room');
const matchBtn = document.getElementById('match');
const restartBtn = document.getElementById('restart');

let myMark = null;
let state = {
  board: Array(9).fill(null),
  turn: 'X',
  winner: null,
  draw: false
};


function renderBoard() {
  boardEl.innerHTML = '';
  state.board.forEach((val, idx) => {
    const cell = document.createElement('button');
    cell.className = 'cell';
    cell.textContent = val || '';


    const canMove = !state.winner && !state.draw && myMark && state.turn === myMark && !val;
    if (!canMove) cell.setAttribute('disabled', '');


    cell.addEventListener('click', () => {
      if (canMove) {
        socket.emit('makeMove', { index: idx });
      }
    });


    boardEl.appendChild(cell);
  });
}

function setStatus(text, cls) {
  statusEl.className = 'status ' + (cls || '');
  statusEl.textContent = text;
}


socket.on('connect', () => {
});


socket.on('waiting', () => {
  myMark = null;
  setStatus('Raqib kutilyapti... Ulanishi bilan boshlaysiz.', 'muted');
  roomEl.textContent = '';
});


socket.on('matched', ({ roomId, markById }) => {
  myMark = markById[socket.id];
  roomEl.innerHTML = `Room: ${roomId} | Siz: ${myMark}`;
});


socket.on('gameState', (next) => {
  state = next;
  if (state.winner) {
    if (state.winner === myMark) setStatus('G‘alaba!');
    else setStatus('Yutqazdingiz.');
  } else if (state.draw) {
    setStatus('Durang!');
  } else {
    if (!myMark) setStatus('Kuting');
    else if (state.turn === myMark) setStatus(`Sizning navbatingiz — ${myMark}`);
    else setStatus(`Raqib navbatda — ${state.turn}`);
  }
  renderBoard();
});


socket.on('opponentLeft', () => {
  setStatus('Raqib chiqib ketdi. Qaytadan Quick Match bosing.', 'danger');
});


matchBtn.addEventListener('click', () => {
  socket.emit('findGame');
});


restartBtn.addEventListener('click', () => {
  socket.emit('restart');
});


renderBoard();
setStatus('Boshlash uchun “Quick Match”.');