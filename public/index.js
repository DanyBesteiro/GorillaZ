import PreloadScene from "./scenes/PreloadScene.js";
import MenuScene from "./scenes/MenuScene.js";
import PlayerSetupScene from "./scenes/PlayerSetupScene.js";
import GameScene from "./scenes/GameScene.js";

class BoardGameApp {
    constructor() {
        this.start();
    }

    start() {
        const config = {
            type: Phaser.AUTO,
            parent: "game-container",
            scale: {
                mode: Phaser.Scale.FIT,
                autoCenter: Phaser.Scale.CENTER_BOTH
            },
            dom: {
                createContainer: true
            },
            backgroundColor: "#1d1d1d",
            scene: [
                PreloadScene,
                MenuScene,
                PlayerSetupScene,
                GameScene
            ]
        };

        new Phaser.Game(config);
    }
}

window.addEventListener("load", () => {
    new BoardGameApp();
});