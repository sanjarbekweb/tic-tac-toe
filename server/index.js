import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*' }
});

const PORT = process.env.PORT || 3001;

let waiting = null;  
const rooms = new Map(); 

function createInitialState() {
    return {
        board: Array(9).fill(null),
        turn: 'X',
        players: {}, 
        winner: null,
        draw: false
    };
}

function checkWinner(b) {
    const lines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];
    for (const [a, c, d] of lines) {
        if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    }
    return null;
}

function getRoomIdBySocket(socket) {
    for (const r of socket.rooms) {
        if (r !== socket.id) return r; 
    }
    return null;
}

io.on('connection', (socket) => {
 
    socket.on('findGame', () => {
        if (getRoomIdBySocket(socket)) return; 

        if (waiting && waiting.id !== socket.id) {
 
            const roomId = Math.random().toString(36).slice(2, 8);
            const state = createInitialState();

 
            const assign = Math.random() < 0.5 ? ['X', 'O'] : ['O', 'X'];

            waiting.join(roomId);
            socket.join(roomId);

            state.players[waiting.id] = assign[0];
            state.players[socket.id] = assign[1];

            rooms.set(roomId, state);

            io.to(roomId).emit('matched', {
                roomId,
                markById: state.players
            });
            io.to(roomId).emit('gameState', state);

            waiting = null;
        } else {
            waiting = socket;
            socket.emit('waiting');
        }
    });

 
    socket.on('makeMove', ({ index }) => {
        const roomId = getRoomIdBySocket(socket);
        if (roomId == null) return;

        const state = rooms.get(roomId);
        if (!state || state.winner || state.draw) return;

        const mark = state.players[socket.id];
        if (!mark) return; 

        if (state.turn !== mark) return;  
        if (index < 0 || index > 8) return;
        if (state.board[index] !== null) return; 
        state.board[index] = mark;

        const w = checkWinner(state.board);
        if (w) {
            state.winner = w;
        } else if (state.board.every(Boolean)) {
            state.draw = true;
        } else {
            state.turn = state.turn === 'X' ? 'O' : 'X';
        }

        io.to(roomId).emit('gameState', state);
    });

 
    socket.on('restart', () => {
        const roomId = getRoomIdBySocket(socket);
        if (!roomId) return;
        const prev = rooms.get(roomId);
        if (!prev) return;

        const next = createInitialState();
 
        next.players = { ...prev.players };

        rooms.set(roomId, next);
        io.to(roomId).emit('gameState', next);
    });

    socket.on('disconnect', () => {
 
        if (waiting && waiting.id === socket.id) {
            waiting = null;
        }

 
        const roomId = getRoomIdBySocket(socket);
        if (!roomId) return;
        const state = rooms.get(roomId);
        if (!state) return;

        io.to(roomId).emit('opponentLeft');
 
        rooms.delete(roomId);
        for (const id of Object.keys(state.players)) {
            const s = io.sockets.sockets.get(id);
            if (s) s.leave(roomId);
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});


