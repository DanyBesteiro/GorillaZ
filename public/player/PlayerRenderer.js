export default class PlayerRenderer {

    constructor(scene, engine, boardPath, boardRenderer) {
        this.scene = scene;
        this.engine = engine;
        this.boardPath = boardPath;
        this.boardRenderer = boardRenderer;
    }

    /**
     * Crea (o recrea) la pieza de cada jugador dentro del contenedor del
     * tablero, en su casilla actual. Al vivir dentro del contenedor, las piezas
     * heredan el escalado/posición del tablero.
     */
    render() {

        const container = this.boardRenderer.container;
        const cellSize = this.boardRenderer.getCellSize();
        const radius = cellSize * 0.28;

        const players = this.engine.players;

        players.forEach((player, index) => {

            const offset = this.computeOffset(index, players.length, cellSize);
            player.offset = offset;

            const cell = this.boardPath.getCell(player.position);

            const sprite = this.scene.add.image(
                cell.x + offset.dx,
                cell.y + offset.dy,
                `player-${index}`
            );
            sprite.setDisplaySize(
                cellSize * 3,
                cellSize * 3
            );

            sprite.setOrigin(0.5);
            container.add(sprite);

            player.sprite = sprite;
        });
    }

    /**
     * Reparte las piezas de una misma casilla en un pequeño círculo para que no
     * se solapen completamente.
     */
    computeOffset(index, count, cellSize) {

        if (count <= 1) {
            return { dx: 0, dy: 0 };
        }

        const radius = cellSize * 0.22;
        const angle = (index / count) * Math.PI * 2;

        return {
            dx: Math.cos(angle) * radius,
            dy: Math.sin(angle) * radius,
        };
    }

    getColor(index) {
        return [0xff0000, 0x00ff00, 0x0000ff, 0xffa500, 0xff00ff][index % 5];
    }
}
