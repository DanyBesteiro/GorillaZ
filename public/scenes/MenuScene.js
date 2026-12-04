import { getLayout } from "../utils/Layout.js";

export default class MenuScene extends Phaser.Scene {

    constructor() {
        super("MenuScene");
    }

    create() {
        const layout = getLayout(this);

        this.players = 2;

        this.createLayers();
        this.createBackground(layout);
        this.createBottomPanel(layout);

        this.createMusic();

        this.scale.on("resize", this.onResize, this);

        this.events.once("shutdown", () => {
            this.scale.off("resize", this.onResize, this);
        });
    }

    createBackground(layout) {

        const texture = this.textures
            .get("menu-bg")
            .getSourceImage();

        const scale = Math.max(
            layout.width / texture.width,
            layout.topHeight / texture.height
        );

        this.bg = this.add.image(
            layout.centerX,
            layout.topHeight / 2,
            "menu-bg"
        );

        this.bg.setScale(scale);

        this.backgroundLayer.add(this.bg);
    }

    createBottomPanel(layout) {
        this.createPlayerSelector(layout);
        this.createStartButton(layout);
    }

    createLayers() {

        this.backgroundLayer = this.add.container(0, 0);
        this.topLayer = this.add.container(0, 0);
        this.bottomLayer = this.add.container(0, 0);
    }

    createMusic() {
        if (!this.sound.get("menu-music")) {
            const music = this.sound.add("menu-music", {
                volume: 0.4,
                loop: true
            });

            music.play();
        }
    }

    createPlayerSelector(layout) {

        this.add.text(
            layout.centerX,
            layout.topHeight + 50,
            "Número de jugadores",
            {
                fontFamily: "Comic Sans MS",
                fontSize: "40px",
                color: "#ffffff"
            }
        ).setOrigin(0.5);

        const options = [2, 3, 4];
        this.optionButtons = [];

        options.forEach((num, index) => {

            const spacing = 100;
            const startX = layout.centerX - (spacing * (options.length - 1)) / 2;

            const btn = this.add.text(
                startX + index * spacing,
                layout.topHeight + 75,
                `${num}`,
                {
                    fontFamily: "Comic Sans MS",
                    fontSize: "28px",
                    backgroundColor: "#333",
                    padding: { x: 15, y: 10 },
                    color: "#fff"
                }
            ).setInteractive();

            btn.on("pointerdown", () => {
                this.players = num;
                this.updateSelector(options);
            });

            btn.optionValue = num;
            this.optionButtons.push(btn);
        });

    }

    createStartButton(layout) {

        const start = this.add.text(
            layout.centerX,
            layout.bottom - 25,
            "EMPEZAR",
            {
                fontFamily: "Comic Sans MS",
                fontSize: "32px",
                backgroundColor: "#2ecc71",
                padding: { x: 20, y: 10 },
                color: "#000"
            }
        )
            .setOrigin(0.5)
            .setInteractive();

        start.on("pointerdown", () => {
            this.startGame();
        });
    }

    onResize(gameSize) {

        const layout = getLayout(this);

        if (!this.bg) {
            return;
        }

        this.bg.setPosition(
            layout.centerX,
            layout.topHeight / 2
        );

        this.bg.setDisplaySize(
            layout.width,
            layout.topHeight
        );
    }

    startGame() {
        this.scene.start("PlayerSetupScene", {
            players: this.players
        });
    }

    updateSelector(options) {
        this.optionButtons.forEach(btn => {
            if (btn.optionValue === this.players) {
                btn.setStyle({ backgroundColor: "#2ecc71" });
            } else {
                btn.setStyle({ backgroundColor: "#333" });
            }
        });
    }

}