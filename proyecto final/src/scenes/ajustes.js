export default class Ajustes extends Phaser.Scene {
    constructor() {
        super({ key: "Ajustes" });

        this.volumenMusica = 0.4;
        this.volumenEfectos = 0.8;
    }

    preload() {
        this.load.image("fondo_ajustes", "assets/fondo_ajustes.jpg");
    }

    create() {
        const { width, height } = this.scale;

        // Fondo
        const fondo = this.add.image(width / 2, height / 2, "fondo_ajustes");
        const scaleX = width / fondo.width;
        const scaleY = height / fondo.height;
        const scale = Math.max(scaleX, scaleY);
        fondo.setScale(scale).setScrollFactor(0);

        // Título
        this.add.text(width / 2, height * 0.15, "Ajustes", {
            font: `${Math.round(height / 10)}px Arial`,
            fill: "#ffffff",
            stroke: "#000000",
            strokeThickness: 4
        }).setOrigin(0.5);

        // Botones principales
        const estiloBoton = { font: `${Math.round(height / 18)}px Arial`, fill: "#00ffff" };
        const espacio = height * 0.12;
        let posicionY = height * 0.35;

        const botones = [
            { texto: "Cambiar controles", accion: () => this.cambiarControles() },
            { texto: "Volumen de música", accion: null },
            { texto: "Efectos de sonido", accion: null },
            { texto: "↩Volver al menú", accion: () => this.volverAlMenu() }
        ];

        botones.forEach(({ texto, accion }) => {
            const boton = this.add.text(width / 2, posicionY, texto, estiloBoton)
                .setOrigin(0.5)
                .setInteractive({ useHandCursor: true });

            boton.on("pointerover", () => boton.setStyle({ fill: "#ffff00" }));
            boton.on("pointerout", () => boton.setStyle({ fill: "#00ffff" }));
            if (accion) boton.on("pointerdown", accion);

            posicionY += espacio;
        });

        // --- Botones de volumen para configurar ---
        this.txtVolumenMusica = this.add.text(width / 2, height * 0.35 + 30, `Vol: ${Math.round(this.volumenMusica*100)}%`, { font: "20px Arial", fill: "#ffffff" }).setOrigin(0.5);
        this.crearBotonVolumen(width / 2 - 100, height * 0.46, "-", "musica", -0.05, this.txtVolumenMusica);
        this.crearBotonVolumen(width / 2 + 105, height * 0.46, "+", "musica", 0.05, this.txtVolumenMusica);

        this.txtVolumenEfectos = this.add.text(width / 2, height * 0.35 + espacio + 30, `Vol: ${Math.round(this.volumenEfectos*100)}%`, { font: "20px Arial", fill: "#ffffff" }).setOrigin(0.5);
        this.crearBotonVolumen(width / 2 - 100, height * 0.48 + espacio, "-", "efectos", -0.05, this.txtVolumenEfectos);
        this.crearBotonVolumen(width / 2 + 105, height * 0.48 + espacio, "+", "efectos", 0.05, this.txtVolumenEfectos);
    }

    // Agregamos parámetro `txt` para actualizar el texto del volumen relativo al botón
    crearBotonVolumen(x, y, texto, tipo, cambio, txt) {
        const boton = this.add.text(x, y, texto, { font: "40px Arial", fill: "#ff0000" })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        boton.on("pointerover", () => boton.setStyle({ fill: "#ffff00" }));
        boton.on("pointerout", () => boton.setStyle({ fill: "#ff0000" }));
        boton.on("pointerdown", () => {
            if (tipo === "musica") {
                this.volumenMusica = Phaser.Math.Clamp(this.volumenMusica + cambio, 0, 1);
                txt.setText(`Vol: ${Math.round(this.volumenMusica*100)}%`);
                const menu = this.scene.get("Menu");
                if (menu && menu.musica) menu.musica.setVolume(this.volumenMusica);
            } else if (tipo === "efectos") {
                this.volumenEfectos = Phaser.Math.Clamp(this.volumenEfectos + cambio, 0, 1);
                txt.setText(`Vol: ${Math.round(this.volumenEfectos*100)}%`);
                const menu = this.scene.get("Menu");
                if (menu) {
                    if (menu.sonidoHover) menu.sonidoHover.setVolume(this.volumenEfectos);
                    if (menu.sonidoClick) menu.sonidoClick.setVolume(this.volumenEfectos);
                }
            }
        });
    }

    cambiarControles() {
        this.mostrarMensaje("Menú de controles (en desarrollo)");
    }

    volverAlMenu() {
        this.scene.start("Menu");
    }

    mostrarMensaje(texto) {
        const { width, height } = this.scale;
        const msg = this.add.text(width / 2, height * 0.9, texto, {
            font: `${Math.round(height / 30)}px Arial`,
            fill: "#ffffff",
            backgroundColor: "rgba(0,0,0,0.5)",
            padding: { x: 10, y: 5 }
        }).setOrigin(0.5);

        this.tweens.add({
            targets: msg,
            alpha: 0,
            duration: 2000,
            ease: "Power1",
            onComplete: () => msg.destroy()
        });
    }
}
