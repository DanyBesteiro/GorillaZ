export const DEFAULT_LIVES = 3;

export function createPlayers(list, { lives = DEFAULT_LIVES } = {}) {
    return list.map((p, index) => ({
        id: `p${index}`,
        name: p.name,
        position: 0,
        skipTurns: 0,
        lives,
        items: {},        // inventario: { itemId: cantidad } (ver models/Inventory.js)
        eliminated: false,
    }));
}
