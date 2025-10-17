import Menu from "./scenes/menu.js";
import Escena_1 from "./scenes/escena_1.js";
import Escena_2 from "./scenes/escena_2.js";
import Ajustes from "./scenes/ajustes.js";

const config = {
    title: "Curso Phaser",
    type: Phaser.AUTO,
    width: 640,
    height: 360,
    parent: "contenedor",
    pixelArt: true,
    backgroundColor: "#34495e",
    physics: {
        default: "arcade",
        arcade: { gravity: { y: 500 }, debug: true }
    },
    scene: [Menu, Escena_1, Escena_2, Ajustes],
};

const game = new Phaser.Game(config);
