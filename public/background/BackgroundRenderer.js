export default class BackgroundRenderer {

    constructor(scene, board) {

        this.scene = scene;
        this.board = board;
    }

    render() {

        const camera = this.scene.cameras.main;

        const TILE_WIDTH = 72;
        const TILE_HEIGHT = 54;

        const ORIGINAL_WIDTH =
            TILE_WIDTH * this.board.cols;

        const ORIGINAL_HEIGHT =
            TILE_HEIGHT * this.board.rows;

        const scale = Math.min(
            camera.width / ORIGINAL_WIDTH,
            camera.height / ORIGINAL_HEIGHT
        );

        const offsetX =
            (camera.width - ORIGINAL_WIDTH * scale) / 2;

        const offsetY =
            (camera.height - ORIGINAL_HEIGHT * scale) / 2;

        this.board.cells.forEach(cell => {

            const sprite = this.scene.add.image(

                offsetX +
                cell.col * TILE_WIDTH * scale +
                TILE_WIDTH * scale / 2,

                offsetY +
                cell.row * TILE_HEIGHT * scale +
                TILE_HEIGHT * scale / 2,

                cell.key
            );

            sprite.setOrigin(0.5);

            sprite.setScale(scale);

            cell.background = sprite;
        });

    }

}