import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { socket } from "../services/socket";
import type { Room } from "../types/game";

function InitialPage() {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [alias, setAlias] = useState("");
    const [newRoomId, setNewRoomId] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        socket.on("room-list", (roomList: Room[]) => {
            setRooms(roomList);
        });

        return () => {
            socket.off("room-list");
        };
    }, []);

    const handleJoin = (roomId: string) => {
        if (!alias) {
            alert("Please enter an alias");
            return;
        }
        navigate("/seleccion", { state: { roomId, alias } });
    };

    const handleCreate = () => {
        if (!alias || !newRoomId) {
            alert("Please enter both alias and room name");
            return;
        }
        navigate("/seleccion", { state: { roomId: newRoomId, alias } });
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-white">
            <h1 className="text-4xl mb-5">The <span className="font-bold text-red-600">Rock</span> 
            <span className="font-bold text-red-700"> Paper</span> 
             <span className="font-bold text-red-800"> Scissors</span> Game</h1>

            <div className="w-full max-w-md p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                <input
                    type="text"
                    placeholder="Enter your alias"
                    value={alias}
                    onChange={(e) => setAlias(e.target.value)}
                    className="w-full p-2 mb-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                />

                <div className="flex gap-2 mb-6">
                    <input
                        type="text"
                        placeholder="New Room Name"
                        value={newRoomId}
                        onChange={(e) => setNewRoomId(e.target.value)}
                        className="flex-1 p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                        onClick={handleCreate}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                    >
                        Create
                    </button>
                </div>

                <h2 className="text-xl font-semibold mb-4 text-left">Available Rooms</h2>
                <div className="space-y-2">
                    {rooms.length === 0 ? (
                        <p className="text-gray-500 italic">No rooms available. Create one!</p>
                    ) : (
                        rooms.map((room) => (
                            <div key={room.id} className="flex justify-between items-center p-3 border border-gray-100 rounded bg-gray-50">
                                <div>
                                    <span className="font-medium">{room.id}</span>
                                    <span className={`ml-2 text-xs px-2 py-1 rounded ${room.players.length >= 2 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                                        {room.players.length}/2 {room.players.length >= 2 ? 'Full' : 'Waiting'}
                                    </span>
                                </div>
                                <button
                                    onClick={() => handleJoin(room.id)}
                                    disabled={room.players.length >= 2}
                                    className={`px-3 py-1 rounded text-sm font-medium transition-colors ${room.players.length >= 2
                                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        : 'bg-red-100 text-red-700 hover:bg-purple-200'
                                        }`}
                                >
                                    Join
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default InitialPage;
