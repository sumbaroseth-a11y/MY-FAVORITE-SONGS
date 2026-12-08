// 1. Selección de elementos del DOM
const canvas = document.getElementById("miCanvas");
const ctx = canvas.getContext("2d");
const hero = document.getElementById("experiencia");
const btnAura = document.getElementById("btnAura");
const btnPausa = document.getElementById("btnPausa");

// 2. Variables de estado
let elementosGalaxia = [];
let chispasMagicas = [];
const TOTAL_OBJETOS = 65; // Supera el mínimo de 20 objetos animados
let auraActiva = false;
let pausado = false;
let ancho = 0;
let alto = 0;
let tiempoAnterior = null;
let mouse = { x: null, y: null };

// Paleta exacta del brief: vino, azul marino, beige, café, gris y dorado
const paletaColores = [
    "#d4af37", // Dorado antiguo
    "#f5ebd6", // Beige crema
    "#881337", // Vino profundo
    "#38bdf8", // Azul bioluminiscente
    "#94a3b8", // Gris etéreo
    "#78350f"  // Café tinta
];

// 3. Utilidad de aleatoriedad controlada
function aleatorio(min, max) {
    return Math.random() * (max - min) + min;
}

// 4. Función generadora de objetos (estrellas, burbujas y salpicaduras)
function crearObjetoGalaxia() {
    const tipos = ["estrella", "burbuja", "salpicadura"];
    const tipoElegido = tipos[Math.floor(Math.random() * tipos.length)];
    const radio = tipoElegido === "burbuja" ? aleatorio(4, 11) : aleatorio(2, 6);

    return {
        x: aleatorio(radio, ancho - radio),
        y: aleatorio(radio, alto - radio),
        radio: radio,
        vx: aleatorio(-35, 35),
        vy: aleatorio(-35, 35),
        tipo: tipoElegido,
        color: paletaColores[Math.floor(Math.random() * paletaColores.length)],
        fase: aleatorio(0, Math.PI * 2)
    };
}

function inicializarGalaxia() {
    elementosGalaxia = [];
    for (let i = 0; i < TOTAL_OBJETOS; i++) {
        elementosGalaxia.push(crearObjetoGalaxia());
    }
}

// 5. Canvas adaptable con nitidez HD
function ajustarCanvas() {
    const rect = hero.getBoundingClientRect();
    ancho = Math.max(10, rect.width);
    alto = Math.max(10, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(ancho * dpr);
    canvas.height = Math.round(alto * dpr);
    ctx.setTransform(canvas.width / ancho, 0, 0, canvas.height / alto, 0, 0);
    inicializarGalaxia();
}
window.addEventListener("resize", ajustarCanvas);

// 6. Actualizar movimiento en ejes X e Y y rebote en los 4 límites
function actualizar(delta) {
    const multiplicadorVel = auraActiva ? 2.2 : 1;

    for (let obj of elementosGalaxia) {
        obj.x += obj.vx * multiplicadorVel * delta;
        obj.y += obj.vy * multiplicadorVel * delta;
        obj.fase += 2.5 * delta;

        // Rebote en bordes izquierdo y derecho
        if (obj.x + obj.radio > ancho) {
            obj.x = ancho - obj.radio;
            obj.vx = -Math.abs(obj.vx);
        }
        if (obj.x - obj.radio < 0) {
            obj.x = obj.radio;
            obj.vx = Math.abs(obj.vx);
        }

        // Rebote en bordes superior e inferior
        if (obj.y + obj.radio > alto) {
            obj.y = alto - obj.radio;
            obj.vy = -Math.abs(obj.vy);
        }
        if (obj.y - obj.radio < 0) {
            obj.y = obj.radio;
            obj.vy = Math.abs(obj.vy);
        }
    }

    // Actualizar chispas mágicas creadas por el puntero
    for (let i = chispasMagicas.length - 1; i >= 0; i--) {
        let c = chispasMagicas[i];
        c.x += c.vx * delta;
        c.y += c.vy * delta;
        c.vida -= 1.4 * delta;
        if (c.vida <= 0) {
            chispasMagicas.splice(i, 1);
        }
    }
}

// 7. Dibujar constelaciones entre objetos cercanos
function conectarConstelaciones() {
    const distanciaMax = auraActiva ? 145 : 105;

    for (let i = 0; i < elementosGalaxia.length; i++) {
        for (let j = i + 1; j < elementosGalaxia.length; j++) {
            const p1 = elementosGalaxia[i];
            const p2 = elementosGalaxia[j];
            const distancia = Math.hypot(p2.x - p1.x, p2.y - p1.y);

            if (distancia < distanciaMax) {
                const opacidad = (1 - distancia / distanciaMax) * 0.4;
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = auraActiva
                    ? `rgba(212, 175, 55, ${opacidad})`
                    : `rgba(245, 235, 214, ${opacidad * 0.7})`;
                ctx.lineWidth = 0.9;
                ctx.stroke();
            }
        }
    }
}

// 8. Dibujar cada elemento según su forma (estrella, burbuja, salpicadura)
function dibujar() {
    for (let obj of elementosGalaxia) {
        const brillo = (Math.sin(obj.fase) + 1) * 0.35 + 0.3;
        ctx.save();
        ctx.globalAlpha = brillo;

        if (obj.tipo === "estrella") {
            // Estrella etérea de 4 puntas
            ctx.fillStyle = auraActiva ? "#fef08a" : obj.color;
            ctx.beginPath();
            ctx.moveTo(obj.x, obj.y - obj.radio * 1.8);
            ctx.lineTo(obj.x + obj.radio * 0.5, obj.y - obj.radio * 0.5);
            ctx.lineTo(obj.x + obj.radio * 1.8, obj.y);
            ctx.lineTo(obj.x + obj.radio * 0.5, obj.y + obj.radio * 0.5);
            ctx.lineTo(obj.x, obj.y + obj.radio * 1.8);
            ctx.lineTo(obj.x - obj.radio * 0.5, obj.y + obj.radio * 0.5);
            ctx.lineTo(obj.x - obj.radio * 1.8, obj.y);
            ctx.lineTo(obj.x - obj.radio * 0.5, obj.y - obj.radio * 0.5);
            ctx.closePath();
            ctx.fill();
        } else if (obj.tipo === "burbuja") {
            // Burbuja bioluminiscente translúcida con borde brillante
            ctx.strokeStyle = auraActiva ? "#d4af37" : "#bae6fd";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(obj.x, obj.y, obj.radio, 0, Math.PI * 2);
            ctx.stroke();
        } else {
            // Salpicadura de vino / esmalte oscuro
            ctx.fillStyle = obj.color;
            ctx.beginPath();
            ctx.arc(obj.x, obj.y, obj.radio, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    // Dibujar chispas mágicas del cursor
    for (let c of chispasMagicas) {
        ctx.fillStyle = `rgba(212, 175, 55, ${c.vida})`;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.radio, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 9. Interacción con puntero: conectar constelaciones y soltar chispas mágicas
hero.addEventListener("pointermove", function(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;

    // Generar chispas mágicas al mover el mouse
    if (!pausado && chispasMagicas.length < 60) {
        chispasMagicas.push({
            x: mouse.x,
            y: mouse.y,
            vx: aleatorio(-40, 40),
            vy: aleatorio(-40, 40),
            radio: aleatorio(1.5, 3.5),
            vida: 1
        });
    }
});

hero.addEventListener("pointerleave", function() {
    mouse.x = null;
    mouse.y = null;
});

function conectarMouse() {
    if (mouse.x === null || mouse.y === null) return;
    for (let obj of elementosGalaxia) {
        const distancia = Math.hypot(obj.x - mouse.x, obj.y - mouse.y);
        if (distancia < 160) {
            const opacidad = (1 - distancia / 160) * 0.65;
            ctx.beginPath();
            ctx.moveTo(obj.x, obj.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(212, 175, 55, ${opacidad})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
        }
    }
}

// 10. Control integrado JS + CSS: Activar Aura Dorada
btnAura.addEventListener("click", function() {
    auraActiva = !auraActiva;
    hero.classList.toggle("aura-activa", auraActiva);
    btnAura.textContent = auraActiva ? "Desactivar Aura Dorada" : "Activar Aura Dorada";
    btnAura.setAttribute("aria-pressed", auraActiva);
});

// 11. Control integrado JS + CSS: Pausar / Reproducir movimiento continuo
btnPausa.addEventListener("click", function() {
    pausado = !pausado;
    hero.classList.toggle("pausado", pausado);
    btnPausa.textContent = pausado ? "Reproducir movimiento" : "Pausar movimiento";
    btnPausa.setAttribute("aria-pressed", pausado);
});

// 12. Bucle principal de animación con requestAnimationFrame
function animar(tiempoActual) {
    if (tiempoAnterior === null) tiempoAnterior = tiempoActual;
    const delta = Math.min((tiempoActual - tiempoAnterior) / 1000, 0.05);
    tiempoAnterior = tiempoActual;

    // Estela suave translúcida (mantiene atmósfera etérea)
    ctx.fillStyle = auraActiva ? "rgba(18, 8, 16, 0.22)" : "rgba(8, 10, 18, 0.22)";
    ctx.fillRect(0, 0, ancho, alto);

    if (!pausado) {
        actualizar(delta);
    }
    conectarConstelaciones();
    conectarMouse();
    dibujar();

    requestAnimationFrame(animar);
}

ajustarCanvas();
requestAnimationFrame(animar);