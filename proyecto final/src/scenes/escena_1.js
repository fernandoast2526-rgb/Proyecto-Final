export default class Escena_1 extends Phaser.Scene {
    constructor() {
        super({ key: "Escena_1" });
        this.durmiendo = false;
        this.pausado = false;
        this.jalandoMueble = false;
    }

    preload() {
        const base = "assets/";

        // Imágenes
        this.load.image("fondo_escena1", base + "fondo_escena1.png");
        this.load.spritesheet("nino", base + "niño_Sheet.png", { frameWidth: 15, frameHeight: 36 });
        this.load.image("piso", base + "piso.png");
        this.load.image("cama", base + "cama.png");
        this.load.image("mueble", base + "mueble.png");
        this.load.image("dormir", base + "dormir.png");

        // Teclas visibles
        this.load.image("w", base + "w.png");
        this.load.image("a", base + "a.png");
        this.load.image("s", base + "s.png");
        this.load.image("d", base + "d.png");

        // Música y sonidos
        this.load.audio("musica2", base + "sonidos/musica2.mp3");
        this.load.audio("sonido4", base + "sonidos/sonido4.mp3");
    }

    create() {
        const { width, height } = this.scale;

        // Música de fondo
        this.musica = this.sound.add("musica2", { volume: 0.4, loop: true });
        this.musica.play();

        this.sonido4 = this.sound.add("sonido4", { volume: 0.8 });

        // Fondo
        const fondo = this.add.image(width / 2, height / 2, "fondo_escena1");
        fondo.setScale(Math.max(width / fondo.width, height / fondo.height)).setScrollFactor(0);

        // Mundo físico
        this.physics.world.setBounds(0, 0, width, height);

        const sueloAltura = 20;
        this.suelo = this.physics.add.staticImage(width / 2, height - sueloAltura / 2, "piso")
            .setDisplaySize(width, sueloAltura).refreshBody();

        this.cama = this.physics.add.staticImage(100, height - sueloAltura - 18, "cama")
            .setScale(0.7).refreshBody();

        this.mueble = this.physics.add.image(width - 150, height - sueloAltura - 35, "mueble")
            .setCollideWorldBounds(true)
            .setImmovable(false)
            .setBounce(0.05)
            .setDrag(1500, 0)
            .setMass(8)
            .setScale(0.8);

        this.nino = this.physics.add.sprite(width / 2, height - sueloAltura - 36, "nino", 0)
            .setCollideWorldBounds(true)
            .setScale(2);
        this.nino.body.setSize(15, 36);

        this.ninoDormido = this.add.image(this.nino.x, this.nino.y, "dormir").setVisible(false);

        // Colisiones
        this.physics.add.collider(this.nino, this.suelo);
        this.physics.add.collider(this.nino, this.cama);
        this.physics.add.collider(this.nino, this.mueble);
        this.physics.add.collider(this.mueble, this.suelo);

        // Animación caminar
        this.anims.create({
            key: "caminar",
            frames: this.anims.generateFrameNumbers("nino", { start: 0, end: 6 }),
            frameRate: 8,
            repeat: -1
        });

        // Teclas físicas
        this.keys = this.input.keyboard.addKeys({
            w: "W", a: "A", s: "S", d: "D", espacio: "SPACE", esc: "ESC", f: "F"
        });

        // ESC pausa/reanuda
        this.keys.esc.on("down", () => {
            if (!this.pausado) this.pausarJuego();
            else this.reanudarJuego();
        });

        // --- Teclas visuales en pantalla ---
        this.teclasVisuales = {};
        this.teclasVisuales.w = this.add.image(50, height - 200, "w").setScale(0.5).setDepth(1000);
        this.teclasVisuales.a = this.add.image(25, height - 180, "a").setScale(0.5).setDepth(1000);
        this.teclasVisuales.s = this.add.image(145, height - 85, "s").setScale(0.5).setDepth(1000);
        this.teclasVisuales.d = this.add.image(75, height - 180, "d").setScale(0.5).setDepth(1000);

        // --- Texto "Movimiento" arriba de las teclas ---
        this.add.text(50, height - 250, "Movimiento", {
            font: "18px Arial",
            fill: "#ffffff",
            fontStyle: "bold"
        }).setOrigin(0.5);

        // --- Flecha apuntando a las teclas ---
        this.add.triangle(50, height - 230, 0, 20, 10, 0, 20, 20, 0xffffff)
            .setOrigin(0.5)
            .setFillStyle(0xffffff, 1)
            .setDepth(1000);

        // --- Texto "Presiona F" sobre el mueble ---
        this.add.text(this.mueble.x, this.mueble.y - 50, "Presiona F", {
            font: "18px Arial",
            fill: "#ff0000",
            fontStyle: "bold"
        }).setOrigin(0.5);

        // --- Texto "Presiona S" sobre la cama ---
        this.add.text(this.cama.x, this.cama.y - 50, "Presiona S", {
            font: "18px Arial",
            fill: "#00ff00",
            fontStyle: "bold"
        }).setOrigin(0.5);

        // --- Contenedor de pausa ---
        this.menuPausa = this.add.container(0, 0).setDepth(2000).setVisible(false);

        const { width: w, height: h } = this.scale;
        const panel = this.add.rectangle(w / 2, h / 2, 200, 150, 0x000000, 0.7);
        const textoReanudar = this.add.text(w / 2, h / 2 - 30, "Reanudar", { font: "20px Arial", fill: "#ffffff" })
            .setOrigin(0.5)
            .setInteractive();
        const textoSalir = this.add.text(w / 2, h / 2 + 30, "Salir al menú", { font: "20px Arial", fill: "#ffffff" })
            .setOrigin(0.5)
            .setInteractive();

        textoReanudar.on("pointerdown", () => this.reanudarJuego());
        textoSalir.on("pointerdown", () => this.scene.start("Menu"));

        this.menuPausa.add([panel, textoReanudar, textoSalir]);
    }

    update() {
        if (this.pausado) return;

        const speed = 150;

        if (!this.durmiendo) {
            this.nino.setVelocityX(0);
            let moving = false;

            if (this.keys.a.isDown) { this.nino.setVelocityX(-speed); this.nino.flipX = true; moving = true; }
            else if (this.keys.d.isDown) { this.nino.setVelocityX(speed); this.nino.flipX = false; moving = true; }

            if (this.keys.w.isDown && this.nino.body.blocked.down) { this.nino.setVelocityY(-250); moving = true; }

            if (moving && (this.keys.a.isDown || this.keys.d.isDown)) this.nino.anims.play("caminar", true);
            else { this.nino.anims.stop(); this.nino.setFrame(0); }
        }

        const sobreCama = Phaser.Geom.Intersects.RectangleToRectangle(this.nino.getBounds(), this.cama.getBounds());
        if (sobreCama && Phaser.Input.Keyboard.JustDown(this.keys.s) && !this.durmiendo) this.dormir();
        if (this.durmiendo && Phaser.Input.Keyboard.JustDown(this.keys.espacio)) this.levantar();

        const tocandoMueble = Phaser.Geom.Intersects.RectangleToRectangle(this.nino.getBounds(), this.mueble.getBounds());
        if (this.keys.f.isDown && tocandoMueble) this.jalandoMueble = true;
        else if (Phaser.Input.Keyboard.JustUp(this.keys.f)) this.jalandoMueble = false;

        if (this.jalandoMueble) {
            const offset = this.nino.flipX ? -20 : 20;
            this.mueble.x = this.nino.x + offset;
        }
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

    dormir() {
        this.durmiendo = true;
        this.nino.setVisible(false);
        this.ninoDormido.setPosition(this.nino.x, this.nino.y + 10);
        this.ninoDormido.setVisible(true);
        this.sonido4.play();

        const { width, height } = this.scale;
        const fade = this.add.rectangle(0, 0, width, height, 0x000000)
            .setOrigin(0, 0)
            .setAlpha(0)
            .setDepth(9999)
            .setScrollFactor(0);

        if (this.musica && this.musica.isPlaying) this.musica.stop();

        this.tweens.add({
            targets: fade,
            alpha: 1,
            duration: 1500,
            ease: 'Linear',
            onComplete: () => {
                this.scene.start("Escena_2");
            }
        });
    }

    levantar() {
        this.durmiendo = false;
        this.nino.setPosition(this.ninoDormido.x, this.ninoDormido.y - 10);
        this.nino.setVisible(true);
        this.ninoDormido.setVisible(false);
        this.nino.body.enable = true;
    }
}
