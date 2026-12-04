export default class BoardRenderer {

    constructor(scene, board) {
        this.scene = scene;
        this.board = board;

        this.container = null;

        // Tamaño de la imagen del tablero (20x20 tiles de 72x54)
        this.baseWidth = 1440;
        this.baseHeight = 1080;

        // Tamaño de cada casilla (tile) en píxeles de la imagen original.
        // El tablero es una rejilla uniforme de rows x cols tiles de este tamaño.
        this.tileWidth = 72;
        this.tileHeight = 54;
    }

    /**
     * Devuelve el centro de una casilla en coordenadas LOCALES del contenedor
     * del tablero (antes de aplicar escala/posición). Las piezas y el dado se
     * añaden como hijos de `this.container`, por lo que usan estas coordenadas
     * y heredan automáticamente el escalado del tablero.
     */
    getCellPosition(row, col) {
        return {
            x: (col - 1) * this.tileWidth + this.tileWidth / 2,
            y: (row - 1) * this.tileHeight + this.tileHeight / 2,
        };
    }

    /** Tamaño (lado menor) de una casilla en coordenadas locales. */
    getCellSize() {
        return Math.min(this.tileWidth, this.tileHeight);
    }

    render() {

        if (this.container) {
            this.container.destroy(true);
        }

        this.container = this.scene.add.container(0, 0);

        let currentY = 0;

        for (let row = 1; row <= this.board.rows; row++) {

            let currentX = 0;
            let maxHeight = 0;

            for (let col = 1; col <= this.board.cols; col++) {

                const key = `r${row}_c${col}`;

                const texture = this.scene.textures.get(key);

                if (!texture) {
                    console.warn(`No existe la textura ${key}`);
                    continue;
                }

                const frame = texture.getSourceImage();

                const sprite = this.scene.add.image(
                    currentX,
                    currentY,
                    key
                );

                sprite.setOrigin(0, 0);

                this.container.add(sprite);

                currentX += frame.width;
                maxHeight = Math.max(maxHeight, frame.height);
            }

            currentY += maxHeight;
        }

        this.fitToScreen();
    }

    fitToScreen() {

        const camera = this.scene.cameras.main;

        const scale = Math.min(
            camera.width / this.baseWidth,
            camera.height / this.baseHeight
        );

        this.container.setScale(scale);

        const width = this.baseWidth * scale;
        const height = this.baseHeight * scale;

        this.container.setPosition(
            (camera.width - width) / 2,
            (camera.height - height) / 2
        );
    }

    resize() {
        this.fitToScreen();
    }

}