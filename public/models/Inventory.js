/**
 * Inventario del jugador: mapa { itemId: cantidad }. Funciones puras que operan
 * sobre `player.items`.
 */
export function addItem(player, id, qty = 1) {
    player.items[id] = (player.items[id] || 0) + qty;
    return player.items[id];
}

export function hasItem(player, id) {
    return (player.items[id] || 0) > 0;
}

export function countItem(player, id) {
    return player.items[id] || 0;
}

export function removeItem(player, id, qty = 1) {
    if (!hasItem(player, id)) {
        return false;
    }

    player.items[id] -= qty;

    if (player.items[id] <= 0) {
        delete player.items[id];
    }

    return true;
}

export function itemIds(player) {
    return Object.keys(player.items);
}
