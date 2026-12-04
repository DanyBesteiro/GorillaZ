/**
 * Convierte la clave de un tile ("r18_c3") en sus índices { row, col }.
 */
export function parseTileKey(key) {

    const match = /^r(\d+)_c(\d+)$/.exec(key);

    if (!match) {
        throw new Error(`Clave de tile inválida: ${key}`);
    }

    return {
        row: Number(match[1]),
        col: Number(match[2]),
    };
}
