/**
 * DEFINICIÓN DE LAS 20 CASILLAS
 * =============================
 *
 * Cada casilla tiene un número (n, 1..20) y un `effect` que describe qué pasa
 * cuando un jugador cae en ella. Los efectos los interpreta EffectResolver y los
 * ejecuta GameEngine.
 *
 * Referencias de `jump.to` / `death.to`: NÚMERO de casilla (1..20), no índice.
 *
 * Este fichero NO depende de las coordenadas del tablero: la posición visual de
 * cada casilla vive en board/pathData.js y se derivará del arte corregido.
 */
export const CELLS = [
    { n: 1, name: "Principio", effect: { type: "none" } },

    { n: 2, name: "Corazón", effect: { type: "life", delta: +1 } },

    { n: 3, name: "GorilaZ", effect: { type: "life", delta: -1 } },

    {
        n: 4, name: "Desafío", effect: {
            type: "task",
            text: "¡Desafío! Haz el sonido de un 🦖 T-Rex para asustar al GorilaZ. Si lo asustas, vuelves a tirar.",
            onSuccess: { type: "extraRoll" },
            onFail: { type: "skip", turns: 1 },
        },
    },

    { n: 5, name: "Normal", effect: { type: "none" } },

    { n: 6, name: "Monstruo", effect: { type: "skip", turns: 1 } },

    { n: 7, name: "Coche de supervivencia", effect: { type: "jump", to: 11 } },

    { n: 8, name: "Normal", effect: { type: "none" } },

    {
        n: 9, name: "Desafío", effect: {
            type: "task",
            text: "¡Desafío! Haz como si jugaras al fútbol. Si le pegas un pelotazo al GorilaZ, vuelves a tirar.",
            onSuccess: { type: "extraRoll" },
            onFail: { type: "skip", turns: 1 },
        },
    },

    { n: 10, name: "Linterna", effect: { type: "item", grant: ["linterna"] } },

    {
        n: 11, name: "Oscuridad", effect: {
            type: "guard",
            item: "linterna",
            okText: "Enciendes la linterna y sigues tu camino.",
            else: { type: "skip", turns: 1 },
        },
    },

    { n: 12, name: "Hueso roto", effect: { type: "skip", turns: 1 } },

    { n: 13, name: "Normal", effect: { type: "none" } },

    {
        n: 14, name: "Desafío", effect: {
            type: "task",
            text: "El GorilaZ llama al oso polar y te da una espada. Si le das al oso polar con la espada, vuelves a tirar.",
            grant: ["espada"],
            onSuccess: { type: "extraRoll" },
            onFail: { type: "skip", turns: 1 },
        },
    },

    {
        n: 15, name: "Desafío", effect: {
            type: "task",
            text: "El GorilaZ llama a una panda de pringaos. Si les tocas con la espada, vuelves a tirar. Si te tocan ellos antes, pierdes un turno.",
            requires: "espada",
            onSuccess: { type: "extraRoll" },
            onFail: { type: "skip", turns: 1 },
        },
    },

    { n: 16, name: "Normal", effect: { type: "none" } },

    { n: 17, name: "Tesoro", effect: { type: "item", grant: ["oro", "amuleto"] } },

    {
        n: 18, name: "Muerte", effect: {
            type: "death",
            to: 1,
            savedBy: "amuleto",
        },
    },

    {
        n: 19, name: "Desafío", effect: {
            type: "task",
            text: "¡Baila como un GorilaZ! Si le gusta el baile a tu GorilaZ, avanzas una casilla. Si no, retrocedes.",
            onSuccess: { type: "move", steps: +1 },
            onFail: { type: "move", steps: -1 },
        },
    },

    { n: 20, name: "Normal", effect: { type: "none" } },

    { n: 21, name: "Fin", effect: { type: "win" } },
];
