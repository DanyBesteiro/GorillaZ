export default class Board {

    constructor(rows = 20, cols = 20) {

        this.rows = rows;
        this.cols = cols;

        this.tiles = this.generateTiles();
    }

    generateTiles() {

        const tiles = [];

        for (let row = 1; row <= this.rows; row++) {

            for (let col = 1; col <= this.cols; col++) {

                tiles.push({

                    row,
                    col,

                    key: `r${row}_c${col}`

                });

            }

        }

        return tiles;
    }

}