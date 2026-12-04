import { hasItem } from "../models/Inventory.js";

/**
 * Traduce el `effect` de una casilla a una lista de PASOS (steps) que GameEngine
 * sabe ejecutar. Es lógica pura y sin estado: no muta al jugador ni dibuja nada;
 * solo decide qué hay que hacer. GameEngine ejecuta los pasos (algunos son
 * asíncronos: animaciones de movimiento y tareas interactivas).
 *
 * Los pasos posibles (kind):
 *   - message   { text }
 *   - life      { delta }
 *   - grant     { ids: [itemId] }
 *   - consume   { id, text }
 *   - skip      { turns }
 *   - extraRoll {}
 *   - move      { steps, text? }         movimiento relativo (±), animado
 *   - moveTo    { index, direct?, text? } movimiento a un índice absoluto
 *   - task      { text, requires, canAttempt, onSuccess, onFail }
 *   - win       {}
 */
export default class EffectResolver {

    /** @returns {Array<object>} pasos a ejecutar para este efecto. */
    plan(player, effect) {

        switch (effect.type) {

            case "none":
                return [];

            case "life":
                return [{ kind: "life", delta: effect.delta }];

            case "skip":
                return [{ kind: "skip", turns: effect.turns ?? 1 }];

            case "extraRoll":
                return [{ kind: "extraRoll" }];

            case "move":
                return [{ kind: "move", steps: effect.steps, text: effect.text }];

            case "jump":
                return [{ kind: "moveTo", index: effect.to - 1, text: effect.text }];

            case "item":
                return [{ kind: "grant", ids: effect.grant ?? [] }];

            case "win":
                return [{ kind: "win" }];

            case "guard":
                if (hasItem(player, effect.item)) {
                    return [{ kind: "message", text: effect.okText ?? "" }];
                }
                return this.plan(player, effect.else);

            case "death":
                if (effect.savedBy && hasItem(player, effect.savedBy)) {
                    return [{
                        kind: "consume",
                        id: effect.savedBy,
                        text: "Entregas el amuleto y te salvas de la muerte.",
                    }];
                }
                return [{
                    kind: "moveTo",
                    index: (effect.to ?? 1) - 1,
                    direct: true,
                    text: "¡Muerte! Vuelves a la casilla de salida.",
                }];

            case "task": {
                const steps = [];

                if (effect.grant?.length) {
                    steps.push({ kind: "grant", ids: effect.grant });
                }

                const canAttempt = !effect.requires || hasItem(player, effect.requires);

                steps.push({
                    kind: "task",
                    text: effect.text,
                    requires: effect.requires,
                    canAttempt,
                    onSuccess: effect.onSuccess,
                    onFail: effect.onFail,
                });

                return steps;
            }

            default:
                return [];
        }
    }
}
