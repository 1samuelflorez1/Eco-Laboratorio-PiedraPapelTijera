import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { socket } from "../services/socket";
import type { Room } from "../types/game";

function SelectionPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const { roomId, alias } = location.state || {};

    const [room, setRoom] = useState<Room | null>(null);
    const [choice, setChoice] = useState<string | null>(null);
    const [results, setResults] = useState<{ room: Room; winnerId: string } | null>(null);
    const [countdown, setCountdown] = useState<number | null>(null);

    useEffect(() => {
        if (!roomId || !alias) {
            navigate("/");
            return;
        }

        socket.emit("join-room", { roomId, alias });

        socket.on("room-status", (updatedRoom: Room) => {
            setRoom(updatedRoom);
            if (updatedRoom.status === "playing") {
                setResults(null);
                setChoice(null);
                setCountdown(null);
            }
        });

        socket.on("game-results", (data: { room: Room; winnerId: string }) => {
            setCountdown(3);
            let timer = 3;
            const interval = setInterval(() => {
                timer -= 1;
                if (timer <= 0) {
                    clearInterval(interval);
                    setCountdown(null);
                    setResults(data);
                } else {
                    setCountdown(timer);
                }
            }, 1000);
        });

        socket.on("error", (msg) => {
            alert(msg);
            navigate("/");
        });

        return () => {
            socket.off("room-status");
            socket.off("game-results");
            socket.off("error");
        };
    }, [roomId, alias, navigate]);

    const handleChoice = (selectedChoice: string) => {
        if (choice || results) return;
        setChoice(selectedChoice);
        socket.emit("make-choice", { roomId, choice: selectedChoice });
    };

    const handleRestart = () => {
        socket.emit("restart-game", roomId);
    };

    const handleBack = () => {
        navigate("/");
    };

    if (!room) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;

    const myPlayer = room.players.find(p => p.alias === alias);
    const opponent = room.players.find(p => p.alias !== alias);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-white text-gray-800">
            <div className="text-center mb-12">
                <h1 className="text-4xl mb-5">The <span className="font-bold text-red-600">Rock</span> 
                <span className="font-bold text-red-700"> Paper</span> 
                <span className="font-bold text-red-800"> Scissors</span> Game</h1>
                <p className="text-sm text-gray-400 mt-2">Room: {roomId}</p>
            </div>

            {countdown !== null ? (
                <div className="flex flex-col items-center animate-pulse">
                    <span className="text-8xl font-black text-red-600">{countdown}</span>
                    <p className="mt-4 text-xl font-medium">Revealing choices...</p>
                </div>
            ) : results ? (
                <div className="flex flex-col items-center w-full max-w-2xl">
                    <div className="flex justify-around w-full mb-8">
                        <div className="flex flex-col items-center">
                            <span className="text-lg font-medium text-gray-500">{alias} (You)</span>
                            <span className="text-6xl mt-2">
                                {results.room.players.find(p => p.id === myPlayer?.id)?.choice === "Rock" ? "🪨" :
                                    results.room.players.find(p => p.id === myPlayer?.id)?.choice === "Paper" ? "🗞️" : "✂️"}
                            </span>
                        </div>
                        <div className="text-4xl font-bold flex items-center">VS</div>
                        <div className="flex flex-col items-center">
                            <span className="text-lg font-medium text-gray-500">{opponent?.alias || "Opponent"}</span>
                            <span className="text-6xl mt-2">
                                {results.room.players.find(p => p.id === opponent?.id)?.choice === "Rock" ? "🪨" :
                                    results.room.players.find(p => p.id === opponent?.id)?.choice === "Paper" ? "🗞️" : "✂️"}
                            </span>
                        </div>
                    </div>

                    <div className="text-3xl font-bold mb-8 py-2 px-6 bg-purple-50 rounded-full border border-purple-100">
                        {results.winnerId === "draw" ? "It's a Draw!" :
                            results.winnerId === socket.id ? "You Won!" : `${opponent?.alias} Won!`}
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={handleRestart}
                            className="px-6 py-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-all font-medium"
                        >
                            Restart Game
                        </button>
                        <button
                            onClick={handleBack}
                            className="px-6 py-2 border border-gray-300 rounded-full hover:bg-gray-50 transition-all font-medium"
                        >
                            Return to Landing
                        </button>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center">
                    {room.status === "waiting" ? (
                        <div className="flex flex-col items-center">
                            <div className="w-12 h-12 border-4 border-red-200 border-t-red-600 rounded-full animate-spin mb-4"></div>
                            <p className="text-lg font-medium text-gray-500">Waiting for an opponent to join...</p>
                        </div>
                    ) : (
                        <>
                            <p className="text-lg mb-6 font-medium">Make your selection, {alias}:</p>
                            <div className="flex gap-6 mb-8">
                                <button
                                    onClick={() => handleChoice("Rock")}
                                    disabled={choice !== null}
                                    className={`text-5xl p-6 rounded-2xl border-2 transition-all cursor-pointer ${choice === "Rock" ? "border-red-600 bg-red-50" : "border-gray-100 hover:border-red-200 hover:bg-gray-50"}`}
                                >
                                    🪨
                                </button>
                                <button
                                    onClick={() => handleChoice("Paper")}
                                    disabled={choice !== null}
                                    className={`text-5xl p-6 rounded-2xl border-2 transition-all cursor-pointer ${choice === "Paper" ? "border-red-600 bg-red-50" : "border-gray-100 hover:border-red-200 hover:bg-gray-50"}`}
                                >
                                    🗞️
                                </button>
                                <button
                                    onClick={() => handleChoice("Scissors")}
                                    disabled={choice !== null}
                                    className={`text-5xl p-6 rounded-2xl border-2 transition-all cursor-pointer ${choice === "Scissors" ? "border-red-600 bg-red-50" : "border-gray-100 hover:border-red-200 hover:bg-gray-50"}`}
                                >
                                    ✂️
                                </button>
                            </div>

                            {choice && (
                                <div className="text-center animate-pulse">
                                    <p className="text-purple-600 font-medium">You selected {choice}.</p>
                                    <p className="text-gray-400 text-sm">Waiting for opponent to choose...</p>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export default SelectionPage;
