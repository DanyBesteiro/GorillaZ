export default class PreloadScene extends Phaser.Scene {
    constructor() {
        super("PreloadScene");
    }

    preload() {
        this.createLoadingBar();

        this.load.image("menu-bg", "/img/gorillaz_game/logo.png");
        this.load.audio("menu-music", ["/js/gorillaz/audio/song.ogg",]);

        this.load.image("player-0", "/img/gorillaz_game/pieces/blue.png");
        this.load.image("player-1", "/img/gorillaz_game/pieces/red.png");
        this.load.image("player-2", "/img/gorillaz_game/pieces/green.png");
        this.load.image("player-3", "/img/gorillaz_game/pieces/yellow.png");

        this.createBoardGame();
    }

    create() {
        this.scene.start("MenuScene");
    }

    createBoardGame() {
        const boardPath = "/img/gorillaz_game/board/";

        for (let r = 1; r <= 20; r++) {
            for (let c = 1; c <= 20; c++) {

                this.load.image(
                    `r${r}_c${c}`,
                    `${boardPath}r${r}_c${c}.png`
                );
            }
        }
    }

    createLoadingBar() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const bar = this.add.graphics();
        const box = this.add.graphics();

        box.fillStyle(0x222222, 0.8);
        box.fillRect(width / 4, height / 2 - 30, width / 2, 50);

        this.load.on("progress", (value) => {
            bar.clear();
            bar.fillStyle(0x2ecc71, 1);
            bar.fillRect(width / 4, height / 2 - 30, (width / 2) * value, 50);
        });

        this.load.on("complete", () => {
            bar.destroy();
            box.destroy();
        });
    }
}