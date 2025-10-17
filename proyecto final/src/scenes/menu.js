export default class Menu extends Phaser.Scene {
    constructor() {
        super({ key: "Menu" });
    }

    preload() {
        // Imágenes
        this.load.image("fondo", "assets/fondo_menu.png");
        this.load.image("boton_jugar", "assets/boton_jugar.png");
        this.load.image("boton_ajustes", "assets/boton_ajustes.png");
        this.load.image("boton_salir", "assets/boton_salir.png");

        // Sonidos en assets/sonidos
        this.load.audio("musica1", "assets/sonidos/musica1.mp3");
        this.load.audio("sonido1", "assets/sonidos/sonido1.mp3"); // Hover
        this.load.audio("sonido2", "assets/sonidos/sonido2.mp3"); // Click
        this.load.audio("sonido3", "assets/sonidos/sonido3.mp3"); // Salir
    }

    create() {
        const { width, height } = this.scale;

        // Música de fondo
        this.musica = this.sound.add("musica1", { volume: 0.4, loop: true });
        this.musica.play();

        // Sonidos de botones
        this.sonidoHover = this.sound.add("sonido1", { volume: 0.6 });
        this.sonidoClick = this.sound.add("sonido2", { volume: 0.8 });
        this.sonidoSalir = this.sound.add("sonido3", { volume: 1, detune: 100 });

        // Fondo
        const fondo = this.add.image(width / 2, height / 2, "fondo");
        const scaleX = width / fondo.width;
        const scaleY = height / fondo.height;
        const scale = Math.max(scaleX, scaleY);
        fondo.setScale(scale).setScrollFactor(0);

        // Rectángulo oscuro
        const oscurecer = this.add.rectangle(0, 0, width * 2, height * 2, 0x000000, 0.5).setOrigin(0);

        // los dos círculos de luz
        const radio = Math.min(width, height) * 0.25;
        const circulo1 = this.make.graphics({ x: 0, y: 0, add: false });
        const circulo2 = this.make.graphics({ x: 0, y: 0, add: false });

        let luz1 = { x: width / 3, y: height / 2, vx: 0.8 + Math.random() * 0.6, vy: 0.5 + Math.random() * 0.4 };
        let luz2 = { x: width * 2 / 3, y: height / 2, vx: -0.8 - Math.random() * 0.6, vy: 0.5 + Math.random() * 0.4 };

        circulo1.fillCircle(luz1.x, luz1.y, radio);
        circulo2.fillCircle(luz2.x, luz2.y, radio);

        const mask = this.make.graphics({ x: 0, y: 0, add: false });
        mask.fillStyle(0xffffff);
        mask.fillCircle(luz1.x, luz1.y, radio);
        mask.fillCircle(luz2.x, luz2.y, radio);

        const combinedMask = mask.createGeometryMask();
        combinedMask.invertAlpha = true;
        oscurecer.setMask(combinedMask);

        this.circulos = [
            { gfx: circulo1, luz: luz1 },
            { gfx: circulo2, luz: luz2 }
        ];
        this.radio = radio;
        this.width = width;
        this.height = height;
        this.oscurecer = oscurecer;

        // Posiciones de los botones
        const posiciones = {
            jugar: { x: width * 0.4, y: height * 0.75 },
            ajustes: { x: width * 0.6, y: height * 0.75 },
            salir: { x: width * 0.5, y: height * 0.9 }
        };
        const escalaBotones = 0.6;

        // Botón para Jugar
        const botonJugar = this.add.image(posiciones.jugar.x, posiciones.jugar.y, "boton_jugar")
            .setScale(escalaBotones)
            .setInteractive();
        botonJugar.on("pointerover", () => {
            botonJugar.setScale(escalaBotones * 1.3);
            this.sonidoHover.play();
        });
        botonJugar.on("pointerout", () => botonJugar.setScale(escalaBotones));
        botonJugar.on("pointerdown", () => {
            this.sonidoClick.play();
            this.animarTransicion("Escena_1", 2000);
        });

        // Botón de Ajustes
        const botonAjustes = this.add.image(posiciones.ajustes.x, posiciones.ajustes.y, "boton_ajustes")
            .setScale(escalaBotones)
            .setInteractive();
        botonAjustes.on("pointerover", () => {
            botonAjustes.setScale(escalaBotones * 1.3);
            this.sonidoHover.play();
        });
        botonAjustes.on("pointerout", () => botonAjustes.setScale(escalaBotones));
        botonAjustes.on("pointerdown", () => {
            this.sonidoClick.play();
            this.animarTransicion("Ajustes", 1000);
        });

        // Botón para Salir
        const botonSalir = this.add.image(posiciones.salir.x, posiciones.salir.y, "boton_salir")
            .setScale(escalaBotones)
            .setInteractive();
        botonSalir.on("pointerover", () => {
            botonSalir.setScale(escalaBotones * 1.3);
            this.sonidoHover.play();
        });
        botonSalir.on("pointerout", () => botonSalir.setScale(escalaBotones));
        botonSalir.on("pointerdown", () => {
            // Detenemos la música de fondo
            if (this.musica && this.musica.isPlaying) this.musica.stop();
            this.sonidoSalir.play();
            this.salirDelJuego();
        });

        // Versión
        this.add.text(10, height - 20, "Versión 1.0.0", {
            font: `${Math.round(height / 40)}px Arial`,
            fill: "#ffffff"
        });
    }

    update() {
        const mask = this.make.graphics({ x: 0, y: 0, add: false });
        mask.fillStyle(0xffffff);

        this.circulos.forEach(c => {
            c.luz.x += c.luz.vx;
            c.luz.y += c.luz.vy;

            if (c.luz.x - this.radio < 0 || c.luz.x + this.radio > this.width) c.luz.vx *= -1;
            if (c.luz.y - this.radio < 0 || c.luz.y + this.radio > this.height) c.luz.vy *= -1;

            mask.fillCircle(c.luz.x, c.luz.y, this.radio);
        });

        const newMask = mask.createGeometryMask();
        newMask.invertAlpha = true;
        this.oscurecer.setMask(newMask);
    }

    animarTransicion(nombreEscena, duracion) {
        // Detener música si está sonando
        if (this.musica && this.musica.isPlaying) this.musica.stop();

        const { width, height } = this.scale;
        const overlay = this.add.rectangle(0, 0, width * 2, height * 2, 0x000000)
            .setOrigin(0)
            .setAlpha(0)
            .setDepth(1000); // Siempre al frente

        this.tweens.add({
            targets: overlay,
            alpha: 1,
            duration: duracion,
            ease: "Linear",
            onComplete: () => this.scene.start(nombreEscena)
        });
    }

    salirDelJuego() {
        this.add.text(this.scale.width / 2, this.scale.height / 2, "Despierta...", {
            font: "24px Arial",
            fill: "#fff"
        }).setOrigin(0.5);

        // Esperar 10 segundos antes de cerrar
        this.time.delayedCall(10000, () => window.close());
    }
}
