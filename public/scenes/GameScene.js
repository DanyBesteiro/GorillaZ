import Board from "../board/Board.js";
import BoardPath from "../board/BoardPath.js";
import BoardRenderer from "../board/BoardRenderer.js";
import Dice from "../ui/Dice.js";
import GameEngine from "../engine/GameEngine.js";
import GameMessage from "../ui/GameMessage.js";
import PlayerRenderer from "../player/PlayerRenderer.js";

import { createPlayers } from "../models/CreatePlayers.js";
import { DICE_ANCHOR } from "../board/pathData.js";

export default class GameScene extends Phaser.Scene {

    constructor() {
        super("GameScene");
    }

    create() {

        // El estado (jugadores, posiciones, turno) se crea UNA vez y sobrevive a
        // los resize; solo se recrean los sprites en buildVisuals().
        const players = createPlayers(this.readRoster());

        this.board = new Board();
        this.boardPath = new BoardPath();
        this.boardRenderer = new BoardRenderer(this, this.board);
        this.engine = new GameEngine(this.boardPath, players);

        this.playerNamePositionX = this.cameras.main.centerX - 30;
        this.playerNamePositionY = 35;

        this.message = new GameMessage(this);
        this.buildVisuals();

        //this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
        this.events.once("shutdown", () => {
            this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
        });
    }

    /** Lee los jugadores del registry (los define PlayerSetupScene). */
    readRoster() {

        const data = this.game.registry.get("engine");

        if (data && Array.isArray(data.players) && data.players.length) {
            return data.players.map((p) => ({ name: p.name }));
        }

        return [{ name: "Jugador 1" }, { name: "Jugador 2" }];
    }

    /**
     * (Re)dibuja tablero, piezas y dado. render() destruye el contenedor
     * anterior (y sus hijos), así que las piezas y el dado se recrean aquí en la
     * posición actual de cada jugador.
     */
    buildVisuals() {

        this.boardRenderer.render();

        this.boardPath.computePositions(
            this.boardRenderer
        );

        this.playerRenderer = new PlayerRenderer(
            this,
            this.engine,
            this.boardPath,
            this.boardRenderer
        );

        this.playerRenderer.render();

        this.createDice();

        this.refreshStatusText();
    }

    createDice() {
        const box = this.diceBox();

        this.dice = new Dice(this, {
            size: box.size,
            x: box.x,
            y: box.y,
        });

        // Dentro del contenedor para que escale/posicione con el tablero.
        this.boardRenderer.container.add(this.dice.container);

        this.dice.onClick(() => {
            this.onDiceClick()
        });
    }

    /**
     * Centro y tamaño del dado a partir de DICE_ANCHOR (coordenadas normalizadas
     * sobre la imagen base), convertidas a coordenadas locales del contenedor.
     */
    diceBox() {

        const width = this.boardRenderer.board.cols * this.boardRenderer.tileWidth;
        const height = this.boardRenderer.board.rows * this.boardRenderer.tileHeight;

        return {
            x: DICE_ANCHOR.nx * width,
            y: DICE_ANCHOR.ny * height,
            size: DICE_ANCHOR.size * width,
        };
    }

    onDiceClick() {

        if (
            this.engine.isBusy ||
            this.engine.finished ||
            this.dice.rolling
        ) {
            return;
        }


        this.dice.roll((rolled) => {

            this.engine.play(
                rolled,
                {
                    onEvent: (event) => {
                        this.handleEngineEvent(event);
                    },

                    askTask: (task, callback) => {
                        this.message.showTask(task, callback);
                    },

                    onComplete: ({ finished, winner }) => {

                        if (finished) {
                            this.showWinner(winner);
                        } else {
                            this.refreshStatusText();
                        }
                    },
                }
            );

        });
    }
    handleEngineEvent(event) {
        switch (event.type) {


            case "life":

                if (event.delta < 0) {

                    this.message.show(
                        `${event.player.name} pierde una vida`,
                        "danger"
                    );

                } else {

                    this.message.show(
                        `${event.player.name} gana una vida`,
                        "life"
                    );

                }

                break;


            case "land":

                this.message.show(
                    `${event.player.name} llega a una casilla`,
                    "info"
                );

                break;


            case "reward":

                this.message.show(
                    `${event.player.name} consigue un premio`,
                    "reward"
                );

                break;

        }
    }

    refreshStatusText() {
        const player = this.engine.getCurrentPlayer();
        this.setStatusText(`${player.name}`);
    }

    showWinner(winner) {
        this.setStatusText(`🏆 ${winner.name} ha ganado`);
    }

    /** Texto de estado anclado a la parte superior de la cámara. */
    setStatusText(message) {

        if (!this.statusText) {
            this.statusText = this.add.text(
                this.playerNamePositionX,
                this.playerNamePositionY,
                message,
                {
                    fontFamily: "Comic Sans MS",
                    fontSize: "20px",
                    color: "#ffffff",

                }
            )
                .setOrigin(0.5, 0)
                .setScrollFactor(0)
                .setDepth(1000);
        } else {
            this.statusText
                .setText(message)
                .setPosition(this.playerNamePositionX, this.playerNamePositionY);
        }
    }

    handleResize() {
        if (this.message) {

            this.message.container.setPosition(
                this.cameras.main.centerX,
                this.cameras.main.centerY - 100
            );

        }


        this.buildVisuals();
    }
}
