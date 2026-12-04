export default class TurnManager {

    constructor(engine) {
        this.engine = engine;
    }

    getCurrentPlayer() {
        return this.engine.players[this.engine.currentPlayerIndex];
    }

    /**
     * Pasa el turno al siguiente jugador. Salta a los eliminados y a los que
     * tengan turnos que perder (skipTurns), consumiéndolos por el camino.
     */
    nextTurn() {

        const total = this.engine.players.length;
        let guard = 0;

        do {
            this.engine.currentPlayerIndex =
                (this.engine.currentPlayerIndex + 1) % total;

            this.engine.turn++;

            const player = this.getCurrentPlayer();

            if (player.eliminated) {
                guard++;
                continue;
            }

            if (player.skipTurns && player.skipTurns > 0) {
                player.skipTurns--;
                guard++;
                continue;
            }

            break;
        } while (guard < total * 2);

        return this.getCurrentPlayer();
    }
}
