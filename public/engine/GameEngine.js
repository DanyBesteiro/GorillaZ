import TurnManager from "./TurnManager.js";
import MovementManager from "./MovementManager.js";
import EffectResolver from "./EffectResolver.js";
import { CELLS } from "../config/cells.js";
import { addItem, removeItem } from "../models/Inventory.js";

/**
 * Orquesta el estado de la partida: jugadores, turno actual, movimiento tras la
 * tirada y resolución del efecto de la casilla en la que se aterriza. No dibuja
 * nada; notifica a la UI mediante callbacks (onEvent) y le pide resolver las
 * tareas interactivas (askTask).
 */
export default class GameEngine {

    constructor(boardPath, players, { cells = CELLS } = {}) {

        this.boardPath = boardPath;
        this.players = players;
        this.cells = cells;

        this.currentPlayerIndex = 0;
        this.turn = 0;

        // isBusy evita tiradas mientras una pieza se mueve / se resuelve una casilla.
        this.isBusy = false;

        this.finished = false;
        this.winner = null;

        this.turnManager = new TurnManager(this);
        this.movementManager = new MovementManager(this, boardPath);
        this.effectResolver = new EffectResolver();
    }

    getCurrentPlayer() {
        return this.players[this.currentPlayerIndex];
    }

    /** Definición (número + efecto) de la casilla en una posición dada. */
    cellFor(position) {
        const clamped = Math.max(0, Math.min(position, this.cells.length - 1));
        return this.cells[clamped];
    }

    remainingPlayers() {
        return this.players.filter((p) => !p.eliminated);
    }

    /**
     * Mueve al jugador de turno `steps` casillas y resuelve la casilla en la que
     * cae. Cadena: mover → resolver efecto (con posibles tareas/movimientos
     * extra) → decidir turno (repetir, pasar, ganar o eliminar).
     *
     * @param {number} steps
     * @param {{ onEvent?: Function, askTask?: Function, onComplete?: Function }} opts
     * @returns {boolean} false si no se pudo jugar (ocupado o partida terminada)
     */
    play(steps, { onEvent = () => { }, askTask = null, onComplete } = {}) {

        if (this.isBusy || this.finished) {
            return false;
        }

        this.isBusy = true;

        const player = this.getCurrentPlayer();
        const ctx = { onEvent, askTask };

        this.movementManager.moveCurrentPlayer(steps, () => {
            this.resolveLanding(player, ctx, (flags) => {
                this.finishTurn(player, flags, onEvent, onComplete);
            });
        });

        return true;
    }

    /** Resuelve el efecto de la casilla donde ha caído `player`. */
    resolveLanding(player, ctx, done) {

        const cell = this.cellFor(player.position);
        ctx.onEvent({ type: "land", player, cell });

        const steps = this.effectResolver.plan(player, cell.effect);
        this.runSteps(steps, player, ctx, { extraRoll: false, win: false }, done);
    }

    /** Ejecuta una lista de pasos en secuencia (respetando los asíncronos). */
    runSteps(steps, player, ctx, flags, done) {

        let i = 0;

        const next = () => {
            if (i >= steps.length) {
                return done(flags);
            }
            this.execStep(steps[i++], player, ctx, flags, next);
        };

        next();
    }

    execStep(step, player, ctx, flags, next) {

        switch (step.kind) {

            case "message":
                if (step.text) {
                    ctx.onEvent({ type: "message", player, text: step.text });
                }
                return next();

            case "life": {
                player.lives += step.delta;
                ctx.onEvent({ type: "life", player, delta: step.delta, lives: player.lives });

                if (player.lives <= 0) {
                    player.eliminated = true;
                    ctx.onEvent({ type: "eliminated", player });
                }
                return next();
            }

            case "grant":
                step.ids.forEach((id) => addItem(player, id));
                ctx.onEvent({ type: "grant", player, ids: step.ids });
                return next();

            case "consume":
                removeItem(player, step.id);
                ctx.onEvent({ type: "consume", player, id: step.id, text: step.text });
                return next();

            case "skip":
                player.skipTurns = (player.skipTurns || 0) + step.turns;
                ctx.onEvent({ type: "skip", player, turns: step.turns });
                return next();

            case "extraRoll":
                flags.extraRoll = true;
                ctx.onEvent({ type: "extraRoll", player });
                return next();

            case "win":
                flags.win = true;
                return next();

            case "move": {
                const target = this.clampIndex(player.position + step.steps);
                if (step.text) {
                    ctx.onEvent({ type: "message", player, text: step.text });
                }
                this.movementManager.animateMove(player, target, () => {
                    if (target >= this.boardPath.lastIndex) flags.win = true;
                    next();
                });
                return;
            }

            case "moveTo": {
                const target = this.clampIndex(step.index);
                if (step.text) {
                    ctx.onEvent({ type: "message", player, text: step.text });
                }
                this.movementManager.animateMove(player, target, () => {
                    if (target >= this.boardPath.lastIndex) flags.win = true;
                    next();
                }, { direct: step.direct });
                return;
            }

            case "task": {
                ctx.onEvent({ type: "task", player, task: step });

                const resolveTask = (success) => {
                    const outcome = success ? step.onSuccess : step.onFail;
                    const outSteps = outcome ? this.effectResolver.plan(player, outcome) : [];
                    ctx.onEvent({ type: "taskResult", player, success });
                    this.runSteps(outSteps, player, ctx, flags, next);
                };

                if (!step.canAttempt) {
                    // Le falta el objeto requerido: cuenta como fallo.
                    ctx.onEvent({ type: "taskBlocked", player, task: step });
                    return resolveTask(false);
                }

                if (ctx.askTask) {
                    ctx.askTask(step, (success) => resolveTask(!!success));
                    return;
                }

                // Fallback temporal hasta tener el MessageModal (paso 6).
                const success = (typeof window !== "undefined" && window.confirm)
                    ? window.confirm(`${step.text}\n\n¿Lo has conseguido?`)
                    : false;
                return resolveTask(success);
            }

            default:
                return next();
        }
    }

    clampIndex(index) {
        return Math.max(0, Math.min(index, this.boardPath.lastIndex));
    }

    /** Decide qué pasa al terminar de resolver la casilla. */
    finishTurn(player, flags, onEvent, onComplete) {

        const survivors = this.remainingPlayers();

        if (flags.win && !player.eliminated) {
            this.finished = true;
            this.winner = player;
            onEvent({ type: "win", player });
        } else if (this.players.length > 1 && survivors.length <= 1) {
            this.finished = true;
            this.winner = survivors[0] ?? null;
            onEvent({ type: "win", player: this.winner, byElimination: true });
        } else if (flags.extraRoll && !player.eliminated) {
            // Repite el mismo jugador: no se pasa el turno.
            onEvent({ type: "extraTurn", player });
        } else {
            this.turnManager.nextTurn();
        }

        this.isBusy = false;

        if (onComplete) {
            onComplete({
                player,
                finished: this.finished,
                winner: this.winner,
                extraRoll: flags.extraRoll && !this.finished,
            });
        }
    }
}
