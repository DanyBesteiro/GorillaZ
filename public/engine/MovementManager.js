export default class MovementManager {

    constructor(engine, boardPath) {
        this.engine = engine;
        this.boardPath = boardPath;
    }

    /**
     * Mueve al jugador de turno `steps` casillas hacia delante, sin pasarse
     * del final del recorrido.
     */
    moveCurrentPlayer(steps, onComplete) {

        const player = this.engine.getCurrentPlayer();

        const target = Math.min(
            player.position + steps,
            this.boardPath.lastIndex
        );

        this.animateMove(player, target, onComplete);
    }

    /**
     * Anima la pieza hasta targetIndex. Por defecto avanza casilla a casilla en
     * la dirección correcta (adelante o atrás). Con `{ direct: true }` hace un
     * único tween directo (útil para saltos grandes, p.ej. la Muerte). Cada
     * jugador lleva un pequeño offset para que varias piezas no se solapen.
     */
    animateMove(player, targetIndex, onComplete, { direct = false } = {}) {

        const cells = this.boardPath.getCells();

        const offsetX = player.offset ? player.offset.dx : 0;
        const offsetY = player.offset ? player.offset.dy : 0;

        const finish = () => {
            player.position = targetIndex;
            if (onComplete) onComplete(player);
        };

        if (targetIndex === player.position) {
            return finish();
        }

        if (direct) {
            const cell = cells[targetIndex];
            player.sprite.scene.tweens.add({
                targets: player.sprite,
                x: cell.x + offsetX,
                y: cell.y + offsetY,
                duration: 450,
                ease: "Quad.easeInOut",
                onComplete: finish,
            });
            return;
        }

        const dir = targetIndex > player.position ? 1 : -1;

        const moveStep = (index) => {

            if ((dir > 0 && index > targetIndex) || (dir < 0 && index < targetIndex)) {
                return finish();
            }

            const cell = cells[index];

            player.sprite.scene.tweens.add({
                targets: player.sprite,
                x: cell.x + offsetX,
                y: cell.y + offsetY,
                duration: 220,
                ease: "Quad.easeInOut",
                onComplete: () => moveStep(index + dir),
            });
        };

        moveStep(player.position + dir);
    }
}
