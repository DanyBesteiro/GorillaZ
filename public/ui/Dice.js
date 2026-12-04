/**
 * Dado dibujado por código (placeholder hasta tener arte propio).
 *
 * Es un contenedor de Phaser con un cuadrado redondeado y los puntos (pips) de
 * la cara. Se puede colocar sobre una casilla del tablero, escuchar el clic y
 * animar una tirada que termina en un valor concreto.
 */
export default class Dice {

    constructor(scene, { size = 60, x = 0, y = 0 } = {}) {
        this.scene = scene;
        this.size = size;
        this.value = 1;
        this.rolling = false;

        this.container = scene.add.container(x, y);

        this.bg = scene.add.graphics();
        this.pips = scene.add.graphics();

        this.container.add([this.bg, this.pips]);

        this.drawBackground();
        this.setFace(1);

        // Zona clicable que cubre todo el dado.
        this.hitArea = scene.add.rectangle(
            0,
            0,
            size * 1.3,
            size * 1.3,
            0xffffff,
            0
        );

        this.hitArea.setInteractive({
            useHandCursor: true
        });

        this.container.add(this.hitArea);

        this.hitArea.on(
            "pointerdown",
            () => {
                if (this.clickCallback) {
                    this.clickCallback();
                }
            }
        );
    }

    drawBackground() {

        const s = this.size;
        const r = s * 0.18;

        this.bg.clear();
        this.bg.fillStyle(0xffffff, 1);
        this.bg.lineStyle(Math.max(2, s * 0.05), 0x222222, 1);
        this.bg.fillRoundedRect(-s / 2, -s / 2, s, s, r);
        this.bg.strokeRoundedRect(-s / 2, -s / 2, s, s, r);
    }

    /** Dibuja los puntos correspondientes a una cara (1-6). */
    setFace(value) {

        console.log("DADO CAMBIA A:", value);
        this.value = value;

        const s = this.size;
        const off = s * 0.26;   // separación de los puntos respecto al centro
        const pr = s * 0.09;    // radio de cada punto

        const L = -off, M = 0, R = off;   // ejes X: izquierda, medio, derecha
        const T = -off, C = 0, B = off;   // ejes Y: arriba, centro, abajo

        const layouts = {
            1: [[M, C]],
            2: [[L, T], [R, B]],
            3: [[L, T], [M, C], [R, B]],
            4: [[L, T], [R, T], [L, B], [R, B]],
            5: [[L, T], [R, T], [M, C], [L, B], [R, B]],
            6: [[L, T], [R, T], [L, C], [R, C], [L, B], [R, B]],
        };

        this.pips.clear();
        this.pips.fillStyle(0x222222, 1);

        (layouts[value] || layouts[1]).forEach(([px, py]) => {
            this.pips.fillCircle(px, py, pr);
        });
    }

    /**
     * Anima la tirada: cambia de cara rápidamente varias veces y termina en
     * `finalValue`. Llama a onDone(finalValue) al acabar.
     */
    roll(onDone) {

        if (this.rolling) {
            return;
        }

        this.rolling = true;

        const finalValue = Phaser.Math.Between(1, 6);

        const totalTicks = 10;
        let ticks = 0;

        this.scene.tweens.add({
            targets: this.container,
            scale: 1.15,
            duration: 120,
            yoyo: true,
        });


        this.timer = this.scene.time.addEvent({

            delay: 70,

            repeat: totalTicks - 1,

            callback: () => {

                ticks++;

                if (ticks >= totalTicks) {

                    //this.setFace(finalValue);
                    this.setFace(1);

                    this.rolling = false;

                    if (onDone) {
                        //onDone(finalValue);
                        onDone(1);
                    }

                } else {

                    this.setFace(
                        //Phaser.Math.Between(1, 6)
                        1
                    );

                }
            },
        });
    }

    setPosition(x, y) {
        this.container.setPosition(x, y);
    }

    onClick(callback) {
        this.clickCallback = callback;
    }

    destroy() {
        if (this.timer) {
            this.timer.remove();
        }
        this.container.destroy(true);
    }
}
