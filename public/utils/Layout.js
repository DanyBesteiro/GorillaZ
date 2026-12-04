export function getLayout(scene) {

    const camera = scene.cameras.main;

    return {
        width: camera.width,
        height: camera.height,

        centerX: camera.centerX,
        centerY: camera.centerY,

        left: 0,
        top: 0,

        right: camera.width,
        bottom: camera.height,

        topHeight: camera.height * 0.75,

        firstSectionBottom: camera.height * 0.25,
        secondSectionBottom: camera.height * 0.50,
        thirdSectionBottom: camera.height * 0.75
    };

}