import { PATH } from "./pathData.js";

/**
 * Recorrido del tablero como lista ordenada de casillas. Cada casilla tiene su
 * centro en coordenadas normalizadas (nx, ny); computePositions las convierte a
 * coordenadas locales del contenedor del tablero (las piezas viven dentro de él
 * y heredan su escalado/posición).
 */
export default class BoardPath {

    constructor(casillas = PATH) {

        this.cells = casillas.map((c, index) => ({
            index,
            nx: c.nx,
            ny: c.ny,
            x: 0,
            y: 0,
        }));
    }

    /**
     * Convierte las coordenadas normalizadas de cada casilla a coordenadas
     * locales del contenedor (base = rejilla completa de tiles). Debe llamarse
     * después de boardRenderer.render().
     */
    computePositions(boardRenderer) {

        const width = boardRenderer.board.cols * boardRenderer.tileWidth;
        const height = boardRenderer.board.rows * boardRenderer.tileHeight;

        this.cells.forEach((cell) => {
            cell.x = cell.nx * width;
            cell.y = cell.ny * height;
        });

        return this;
    }

    getCells() {
        return this.cells;
    }

    /** Devuelve una casilla por índice, acotado a los límites del recorrido. */
    getCell(index) {
        const clamped = Math.max(0, Math.min(index, this.lastIndex));
        return this.cells[clamped];
    }

    get start() {
        return this.cells[0];
    }

    get lastIndex() {
        return this.cells.length - 1;
    }

    get length() {
        return this.cells.length;
    }
}
