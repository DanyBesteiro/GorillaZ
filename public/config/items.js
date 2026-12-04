/**
 * CATÁLOGO DE OBJETOS
 * ===================
 *
 * Objetos concretos con uso definido. `sprite` es la clave del sprite sheet que
 * cargará PreloadScene (ver config/assets.js); mientras no exista el fichero se
 * usa un placeholder.
 */
export const ITEMS = {
    linterna: {
        id: "linterna",
        name: "Linterna",
        sprite: "linterna",
        description: "Te protege en la casilla de Oscuridad.",
    },
    espada: {
        id: "espada",
        name: "Espada",
        sprite: "espada",
        description: "Necesaria para el desafío de los pringaos (casilla 15).",
    },
    amuleto: {
        id: "amuleto",
        name: "Amuleto",
        sprite: "amuleto",
        description: "En la Muerte lo entregas y no vuelves a la salida (se consume).",
    },
    oro: {
        id: "oro",
        name: "Oro",
        sprite: "oro",
        description: "Monedas de oro. Cuentan como puntuación.",
        stackable: true,
    },
};

export function getItem(id) {
    return ITEMS[id] || null;
}
