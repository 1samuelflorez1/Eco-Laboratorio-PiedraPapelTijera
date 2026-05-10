import express, { Request, Response } from "express"
import { createServer } from "http"
import { Server } from "socket.io"
import cors from "cors"
import "dotenv/config"
import type { Player, Room } from "./types/Player"

const app = express()
app.use(cors())
app.use(express.json())

app.get("/", (req: Request, res: Response) => {
    res.send("Funciona")
})

const rawServer = createServer(app)

const io = new Server(rawServer, {
    path: "/real-time",
    cors: {
        origin: "*"
    }
})
let rooms: Room[] = [];

const determineWinner = (p1: Player, p2: Player) => {
    if (p1.choice === p2.choice) return "draw";
    if (
        (p1.choice === "Rock" && p2.choice === "Scissors") ||
        (p1.choice === "Scissors" && p2.choice === "Paper") ||
        (p1.choice === "Paper" && p2.choice === "Rock")
    ) {
        return p1.id;
    }
    return p2.id;
}

io.on("connection", (socket) => {
    console.log("Connected:", socket.id);

    socket.emit("room-list", rooms);

    socket.on("join-room", ({ roomId, alias }) => {
        let room = rooms.find(r => r.id === roomId);

        if (!room) {
            room = { id: roomId, players: [], status: "waiting" };
            rooms.push(room);
        }

        if (room.players.length >= 2) {
            socket.emit("error", "Room is full");
            return;
        }

        const newPlayer: Player = { id: socket.id, alias, choice: null };
        room.players.push(newPlayer);
        socket.join(roomId);

        if (room.players.length === 2) {
            room.status = "playing";
        }

        io.emit("room-list", rooms);
        io.to(roomId).emit("room-status", room);
    });

    socket.on("make-choice", ({ roomId, choice }) => {
        const room = rooms.find(r => r.id === roomId);
        if (!room) return;

        const player = room.players.find(p => p.id === socket.id);
        if (player) {
            player.choice = choice;
        }

        const allSelected = room.players.every(p => p.choice !== null);
        if (allSelected && room.players.length === 2) {
            room.status = "results";
            const winnerId = determineWinner(room.players[0]!, room.players[1]!);
            io.to(roomId).emit("game-results", { room, winnerId });
        } else {
            io.to(roomId).emit("room-status", room);
        }
    });

    socket.on("restart-game", (roomId) => {
        const room = rooms.find(r => r.id === roomId);
        if (room) {
            room.players.forEach(p => p.choice = null);
            room.status = "playing";
            io.to(roomId).emit("room-status", room);
        }
    });

    socket.on("disconnect", () => {
        console.log("Disconnected:", socket.id);
        rooms.forEach(room => {
            const playerIndex = room.players.findIndex(p => p.id === socket.id);
            if (playerIndex !== -1) {
                room.players.splice(playerIndex, 1);
                room.status = "waiting";
                io.to(room.id).emit("room-status", room);
            }
        });
        rooms = rooms.filter(room => room.players.length > 0);
        io.emit("room-list", rooms);
    });
});

rawServer.listen(8080, () => {
    console.log("Server running on port 8080");
});
