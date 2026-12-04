export default class GameMessage {

    constructor(scene) {

        this.scene = scene;

        this.container = scene.add.container(
            scene.cameras.main.centerX,
            scene.cameras.main.centerY - 100
        );

        this.container
            .setDepth(2000)
            .setScrollFactor(0);


        this.background = scene.add.graphics();

        this.icon = scene.add.text(
            0,
            -35,
            "",
            {
                fontSize: "48px"
            }
        )
            .setOrigin(0.5);


        this.message = scene.add.text(
            0,
            25,
            "",
            {
                fontSize: "26px",
                color: "#ffffff",
                align: "center",
                wordWrap: {
                    width: 400
                }
            }
        )
            .setOrigin(0.5);


        this.container.add([
            this.background,
            this.icon,
            this.message
        ]);


        this.container.setVisible(false);
    }


    show(text, type = "info") {

        const config = this.getConfig(type);


        this.drawBackground(config.color);


        this.icon
            .setText(config.icon);


        this.message
            .setText(text);


        this.container
            .setScale(0)
            .setAlpha(1)
            .setVisible(true);


        this.scene.tweens.add({

            targets: this.container,

            scale: 1,

            duration: 250,

            ease: "Back.Out"

        });


        this.scene.time.delayedCall(2500, () => {

            this.hide();

        });
    }

    showTask(task, callback) {

        this.drawBackground(0x8844aa);

        this.icon.setText("🎯");

        this.message.setText(task.text);

        this.container
            .setScale(0)
            .setAlpha(1)
            .setVisible(true);


        this.scene.tweens.add({
            targets: this.container,
            scale: 1,
            duration: 400,
            ease: "Back.Out"
        });

        this.scene.time.delayedCall(7000, () => {

            const success = Phaser.Math.Between(0, 1) === 1;

            this.showTaskResult(success, callback);

        });
    }

    hide() {

        this.scene.tweens.add({

            targets: this.container,

            alpha: 0,

            scale: 0.8,

            duration: 300,

            onComplete: () => {

                this.container.setVisible(false);

            }

        });
    }


    drawBackground(color) {

        this.background.clear();


        this.background.fillStyle(
            color,
            0.95
        );


        this.background.fillRoundedRect(
            -230,
            -90,
            460,
            180,
            25
        );


        this.background.lineStyle(
            5,
            0xffffff,
            0.8
        );


        this.background.strokeRoundedRect(
            -230,
            -90,
            460,
            180,
            25
        );
    }


    getConfig(type) {

        const types = {

            danger: {
                icon: "🦍",
                color: 0xcc2222
            },

            life: {
                icon: "❤️",
                color: 0x228822
            },

            reward: {
                icon: "⭐",
                color: 0xddaa00
            },

            info: {
                icon: "🎲",
                color: 0x333399
            }

        };


        return types[type] ?? types.info;
    }
}