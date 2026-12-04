import { getLayout } from "../utils/Layout.js";

export default class PlayerSetupScene extends Phaser.Scene {
    constructor() {
        super("PlayerSetupScene");
    }

    init(data) {
        this.playersCount = data.players;
        this.playerNames = Array(this.playersCount).fill("");
    }

    create() {
        const layout = getLayout(this);

        this.add.text(
            layout.centerX,
            layout.firstSectionBottom / 2,
            "¿Quienes juegan? 🦍",
            {
                fontFamily: "Comic Sans MS",
                fontSize: "32px",
                color: "#ffffff"
            }).setOrigin(0.5);

        this.createInputs();
        this.createStartButton();
    }

    createInputs() {

        const layout = getLayout(this);

        this.inputs = [];

        const labelX = layout.centerX - 220;
        const inputX = layout.centerX + 80;

        const startY = layout.firstSectionBottom;
        const rowHeight = (layout.thirdSectionBottom - layout.firstSectionBottom) / this.playersCount;

        for (let i = 0; i < this.playersCount; i++) {

            const y = startY + i * rowHeight;

            this.add.text(labelX, y, `Jugador ${i + 1}`, {
                fontFamily: "Comic Sans MS",
                fontSize: "20px",
                color: "#ffffff"
            }).setOrigin(0, 0.5);

            const domElement = this.add.dom(inputX, y).createFromHTML(`
            <input
                type="text"
                placeholder="Jugador ${i + 1}"
                style="
                    width:220px;
                    height:32px;
                    font-size:18px;
                    padding:4px 8px;
                    border-radius:6px;
                    border:1px solid #999;
                    box-sizing:border-box;
                "
            />
        `);

            this.inputs.push(domElement.node.querySelector("input"));
        }
    }

    createStartButton() {
        const layout = getLayout(this);

        const btn = this.add.text(
            layout.centerX,
            layout.thirdSectionBottom,
            "Comenzar",
            {
                fontFamily: "Comic Sans MS",
                fontSize: "28px",
                backgroundColor: "#2ecc71",
                padding: { x: 20, y: 10 },
                color: "#000"
            }).setOrigin(0.5).setInteractive();

        btn.on("pointerdown", () => {
            const names = this.inputs.map((input, index) => {
                const value = input.value.trim();
                return value || `Jugador ${index + 1}`;
            });

            const engine = {
                players: names.map((name, index) => ({
                    id: index,
                    name,
                    position: 0
                })),
                currentPlayerIndex: 0
            };

            this.game.registry.set("engine", engine);

            this.scene.start("GameScene");
        });
    }
}