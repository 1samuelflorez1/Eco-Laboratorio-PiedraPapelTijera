export type Player = {
    id: string;
    alias: string;
    choice: string | null;
}

export type Room = {
    id: string;
    players: Player[];
    status: "waiting" | "playing" | "results";
}
