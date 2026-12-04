/**
 * RECORRIDO DEL TABLERO
 * =====================
 *
 * Lista ORDENADA de las 21 casillas (1 = SALIDA … 21 = META), cada una con su
 * centro en coordenadas NORMALIZADAS (0..1) sobre la imagen base del tablero
 * (1440x1080). BoardPath las convierte a coordenadas locales del contenedor.
 *
 * Estas coordenadas se derivaron del arte corregido (_board_fixed.png):
 * detección de los discos + orden del camino físico de SALIDA a META.
 * Para reajustar una ficha, mueve su { nx, ny } aquí.
 */
export const PATH = [
    { nx: 0.1299, ny: 0.8731 },   //  1 · SALIDA / Principio
    { nx: 0.2847, ny: 0.8731 },   //  2 · Corazón (+1 vida)
    { nx: 0.3826, ny: 0.8657 },   //  3 · GorilaZ (-1 vida)
    { nx: 0.4833, ny: 0.8611 },   //  4 · Desafío (T-Rex)
    { nx: 0.5812, ny: 0.8389 },   //  5 · Normal
    { nx: 0.6729, ny: 0.7667 },   //  6 · Monstruo
    { nx: 0.6986, ny: 0.6667 },   //  7 · Coche (salta a la 11)
    { nx: 0.6618, ny: 0.5741 },   //  8 · Normal
    { nx: 0.3944, ny: 0.6343 },   //  9 · Desafío (fútbol)
    { nx: 0.3104, ny: 0.6102 },   // 10 · Linterna
    { nx: 0.2340, ny: 0.5685 },   // 11 · Oscuridad
    { nx: 0.1819, ny: 0.4926 },   // 12 · Hueso roto
    { nx: 0.1625, ny: 0.3954 },   // 13 · Normal
    { nx: 0.1861, ny: 0.2898 },   // 14 · Desafío (espada / oso)
    { nx: 0.2660, ny: 0.2139 },   // 15 · Desafío (pringaos)
    { nx: 0.3465, ny: 0.2204 },   // 16 · Normal
    { nx: 0.4139, ny: 0.2824 },   // 17 · Tesoro (oro + amuleto)
    { nx: 0.4861, ny: 0.3361 },   // 18 · Muerte
    { nx: 0.5604, ny: 0.3481 },   // 19 · Desafío (baile)
    { nx: 0.6271, ny: 0.3287 },   // 20 · Normal
    { nx: 0.6951, ny: 0.2444 },   // 21 · Fin / META (ganas)
];

/**
 * Zona del DADO (caja de "TIRAR DADO", esquina inferior derecha), centro y
 * tamaño en coordenadas normalizadas sobre la imagen base.
 */
export const DICE_ANCHOR = { nx: 0.8948, ny: 0.89, size: 0.09 };
