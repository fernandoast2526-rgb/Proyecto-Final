export default class Escena_2 extends Phaser.Scene {
    constructor() {
        super({ key: "Escena_2" });
        this.pausado = false;
    }

    preload() {
        const base = "assets/";

        // Fondo y piso
        this.load.image("fondo_escena2", base + "fondo_escena2.jpg");
        this.load.image("piso2", base + "piso2.png");

        // Plataformas
        this.load.image("plataforma1", base + "plataforma1.png");
        this.load.image("plataforma2", base + "plataforma2.png");

        // Niño con atlas
        this.load.atlas("nino", base + "niño_Sheet.png", base + "niño_Sheet_atlas.json");

        // Música
        this.load.audio("musica3", base + "sonidos/musica3.mp3");
    }

    create() {
        const { width, height } = this.scale;

        // Reproducir música3
        this.musica3 = this.sound.add("musica3", { volume: 0.4, loop: true });
        this.musica3.play();

        // Fondo
        const fondo = this.add.image(width / 2, height / 2, "fondo_escena2");
        const scale = Math.max(width / fondo.width, height / fondo.height);
        fondo.setScale(scale).setScrollFactor(0);

        // Piso físico
        this.pisoAncho = width;
        this.pisoAltura = 5;
        this.pisoOffsetY = 0;

        this.suelo = this.physics.add.staticImage(width / 2, height - this.pisoAltura / 2 + this.pisoOffsetY, "piso2")
            .setDisplaySize(this.pisoAncho, this.pisoAltura)
            .refreshBody();

        // Plataformas
        this.plataforma1 = this.physics.add.staticImage(width / 2 - 170, height - 25, "plataforma1")
            .setScale(1.0, 0.3)
            .refreshBody();

        this.plataforma2 = this.physics.add.staticImage(width / 2 + 170, height - 0.5, "plataforma2")
            .setScale(1, 1)
            .refreshBody();

        // Niño
        this.nino = this.physics.add.sprite(width / 2, height - this.pisoAltura - 36, "nino", "0")
            .setCollideWorldBounds(true)
            .setScale(2);
        this.nino.body.setSize(15, 36);

        // Colisiones con suelo y plataformas
        this.physics.add.collider(this.nino, this.suelo);
        this.physics.add.collider(this.nino, this.plataforma1);
        this.physics.add.collider(this.nino, this.plataforma2);

        // Animación de caminar
        this.anims.create({
            key: "caminar",
            frames: this.anims.generateFrameNames("nino", { start: 0, end: 6, zeroPad: 0, prefix: "", suffix: "" }),
            frameRate: 8,
            repeat: -1
        });

        // Controles
        this.keys = this.input.keyboard.addKeys({ w: "W", a: "A", s: "S", d: "D", esc: "ESC" });

        // ESC pausa/reanuda
        this.keys.esc.on("down", () => {
            if (!this.pausado) this.pausarJuego();
            else this.reanudarJuego();
        });

        // --- Contenedor de pausa ---
        this.menuPausa = this.add.container(0, 0).setDepth(2000).setVisible(false);
        const panel = this.add.rectangle(width / 2, height / 2, 200, 150, 0x000000, 0.7);
        const textoReanudar = this.add.text(width / 2, height / 2 - 30, "Reanudar", { font: "20px Arial", fill: "#ffffff" })
            .setOrigin(0.5)
            .setInteractive();
        const textoSalir = this.add.text(width / 2, height / 2 + 30, "Salir al menú", { font: "20px Arial", fill: "#ffffff" })
            .setOrigin(0.5)
            .setInteractive();

        textoReanudar.on("pointerdown", () => this.reanudarJuego());
        textoSalir.on("pointerdown", () => this.scene.start("Menu"));

        this.menuPausa.add([panel, textoReanudar, textoSalir]);
    }

    update() {
        if (this.pausado) return;

        const speed = 150;
        this.nino.setVelocityX(0);
        let moving = false;

        if (this.keys.a.isDown) { this.nino.setVelocityX(-speed); this.nino.flipX = true; moving = true; }
        else if (this.keys.d.isDown) { this.nino.setVelocityX(speed); this.nino.flipX = false; moving = true; }

        if (this.keys.w.isDown && this.nino.body.blocked.down) { this.nino.setVelocityY(-250); moving = true; }

        if (moving && (this.keys.a.isDown || this.keys.d.isDown)) this.nino.anims.play("caminar", true);
        else { this.nino.anims.stop(); this.nino.setFrame("0"); }
    }

    pausarJuego() {
        this.pausado = true;
        this.physics.world.isPaused = true;
        this.menuPausa.setVisible(true);
    }

    reanudarJuego() {
        this.pausado = false;
        this.physics.world.isPaused = false;
        this.menuPausa.setVisible(false);
    }
}
