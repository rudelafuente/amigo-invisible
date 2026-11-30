// Los invitados y el sorteo vienen ofuscados en datos.js para que no se lean
// a simple vista en el repositorio.
const CLAVE_DATOS = "t9#Lq7vX!mZ2pR8w";

function decodificar(datos) {
  const bin = atob(datos);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i) ^ CLAVE_DATOS.charCodeAt(i % CLAVE_DATOS.length);
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

function normalizar(s) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

if (typeof module !== "undefined") {
  module.exports = { CLAVE_DATOS, decodificar, normalizar };
}

// ---------- Interfaz ----------
if (typeof document !== "undefined") {
  const canvas = document.getElementById("ruleta");
  const form = document.getElementById("form");
  const input = document.getElementById("nombre");
  const boton = document.getElementById("girar");
  const aviso = document.getElementById("aviso");
  const resultado = document.getElementById("resultado");
  const resNombre = document.getElementById("res-nombre");
  const resQuien = document.getElementById("res-quien");
  const ocultar = document.getElementById("ocultar");
  const resExtra = document.getElementById("res-extra");

  // Se puede girar las veces que se quiera, pero siempre sale lo mismo.
  const FRASES = [
    "Por mucho que gires, la suerte está echada 🎲",
    "¿Otra vez? La ruleta no cambia de opinión 😏",
    "Ni girando hasta Reyes te va a salir otro 👑",
    "La IA lo ha dicho y no acepta sobornos 🤖",
    "Sigue, sigue… que el regalo lo vas a comprar igual 🎁",
    "A la ruleta no se la marea: es lo que hay 🎅",
  ];
  let nFrase = -1;

  const { invitados: INVITADOS, asignacion } = decodificar(DATOS);
  const N = INVITADOS.length;
  const SEG = 360 / N;
  let rotacion = 0;
  let girando = false;

  function dibujar() {
    const ctx = canvas.getContext("2d");
    const R = canvas.width / 2;
    const ARO = 34; // grosor del aro dorado
    const r = R - ARO;
    const seg = (2 * Math.PI) / N;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Aro dorado
    const oro = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    oro.addColorStop(0, "#ffe8a3");
    oro.addColorStop(0.45, "#f2c14e");
    oro.addColorStop(1, "#b8860b");
    ctx.beginPath();
    ctx.arc(R, R, R - 2, 0, 2 * Math.PI);
    ctx.fillStyle = oro;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#8a6510";
    ctx.stroke();

    // Sectores
    INVITADOS.forEach((inv, i) => {
      ctx.beginPath();
      ctx.moveTo(R, R);
      ctx.arc(R, R, r, i * seg, (i + 1) * seg);
      ctx.closePath();
      ctx.fillStyle = inv.color;
      ctx.fill();
    });

    // Brillo: más claro en el centro, más oscuro hacia el borde
    const brillo = ctx.createRadialGradient(R, R, 0, R, R, r);
    brillo.addColorStop(0, "rgba(255,255,255,.28)");
    brillo.addColorStop(0.55, "rgba(255,255,255,0)");
    brillo.addColorStop(1, "rgba(0,0,0,.22)");
    ctx.beginPath();
    ctx.arc(R, R, r, 0, 2 * Math.PI);
    ctx.fillStyle = brillo;
    ctx.fill();

    // Separadores y nombres
    INVITADOS.forEach((inv, i) => {
      ctx.save();
      ctx.translate(R, R);
      ctx.rotate(i * seg);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r, 0);
      ctx.strokeStyle = "rgba(255,248,231,.85)";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.rotate(seg / 2);
      ctx.font = '800 33px "Nunito", system-ui, -apple-system, sans-serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.shadowColor = inv.texto === "#fff" ? "rgba(0,0,0,.45)" : "rgba(255,255,255,.45)";
      ctx.shadowBlur = 4;
      ctx.fillStyle = inv.texto;
      ctx.fillText(inv.nombre, r - 22, 0);
      ctx.restore();
    });

    // Borde interior del aro y bombillas
    ctx.beginPath();
    ctx.arc(R, R, r, 0, 2 * Math.PI);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#8a6510";
    ctx.stroke();
    const BOMBILLAS = N * 2;
    for (let k = 0; k < BOMBILLAS; k++) {
      const ang = (k * 2 * Math.PI) / BOMBILLAS;
      const x = R + (R - ARO / 2 - 1) * Math.cos(ang);
      const y = R + (R - ARO / 2 - 1) * Math.sin(ang);
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, 2 * Math.PI);
      ctx.fillStyle = k % 2 ? "#c1121f" : "#fff8e7";
      ctx.shadowColor = k % 2 ? "rgba(193,18,31,.9)" : "rgba(255,255,255,.9)";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(90,60,5,.6)";
      ctx.stroke();
    }

    // Centro
    ctx.beginPath();
    ctx.arc(R, R, 46, 0, 2 * Math.PI);
    ctx.fillStyle = oro;
    ctx.shadowColor = "rgba(0,0,0,.45)";
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#8a6510";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(R, R, 34, 0, 2 * Math.PI);
    ctx.fillStyle = "#fff8e7";
    ctx.fill();
    ctx.font = "40px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🎄", R, R + 2);
  }

  function celebrar() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colores = ["#c1121f", "#f2c14e", "#58d68d", "#fff8e7", "#5dade2", "#ff70a6"];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement("span");
      c.className = "confeti";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = colores[i % colores.length];
      c.style.setProperty("--deriva", Math.random() * 30 - 15 + "vw");
      c.style.setProperty("--giro", Math.random() * 1080 - 540 + "deg");
      c.style.animationDuration = 1.8 + Math.random() * 1.8 + "s";
      c.style.animationDelay = Math.random() * 0.5 + "s";
      c.addEventListener("animationend", () => c.remove());
      document.body.appendChild(c);
    }
  }

  function girarHasta(indice, alTerminar) {
    const margen = (Math.random() - 0.5) * SEG * 0.7;
    const objetivo = (((270 - (indice + 0.5) * SEG + margen) % 360) + 360) % 360;
    rotacion = rotacion - (rotacion % 360) + 360 * 6 + objetivo;
    canvas.style.transform = `rotate(${rotacion}deg)`;
    if (alTerminar) canvas.addEventListener("transitionend", alTerminar, { once: true });
  }

  // Recuerda en este navegador quién ha girado ya (puede fallar en modo privado).
  // La clave depende de los datos: si cambia el sorteo, todos vuelven a girar.
  const CLAVE = `amigo-invisible:${DATOS.slice(-12)}:`;
  const giradosAhora = new Set(); // por si el navegador no deja guardar nada
  function yaGiro(i) {
    if (giradosAhora.has(i)) return true;
    try { return localStorage.getItem(CLAVE + i) === "1"; }
    catch { return false; }
  }
  function recordarGiro(i) {
    giradosAhora.add(i);
    try { localStorage.setItem(CLAVE + i, "1"); }
    catch { /* sin almacenamiento: se recuerda solo mientras la página siga abierta */ }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (girando) return;
    if (input.value === "") {
      aviso.textContent = "Elige tu nombre para girar la ruleta.";
      return;
    }
    const yo = Number(input.value);
    aviso.textContent = "";
    resultado.hidden = true;
    girando = true;
    boton.disabled = true;
    input.blur();

    const elegido = INVITADOS[asignacion[yo]];
    const mostrar = () => {
      resNombre.textContent = INVITADOS[yo].nombre;
      resQuien.textContent = elegido.nombre;
      resQuien.style.background = elegido.color;
      resQuien.style.color = elegido.texto;
      resultado.hidden = false;
      resultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
      girando = false;
      boton.disabled = false;
    };

    const repetido = yaGiro(yo);
    canvas.scrollIntoView({ behavior: "smooth", block: "center" });
    girarHasta(asignacion[yo], () => {
      recordarGiro(yo);
      mostrar();
      if (repetido) {
        // Frase al azar, sin repetir la anterior
        let k;
        do { k = Math.floor(Math.random() * FRASES.length); } while (k === nFrase);
        nFrase = k;
        resExtra.textContent = FRASES[k];
      } else {
        resExtra.textContent = "";
        celebrar();
      }
    });
  });

  ocultar.addEventListener("click", () => {
    resultado.hidden = true;
    if (!input.disabled) input.value = "";
    boton.disabled = false;
    aviso.textContent = "";
  });

  INVITADOS.forEach((inv, i) => input.add(new Option(inv.nombre, i)));

  // Enlace personal: ?nombre=... deja el nombre ya elegido y bloqueado.
  const param = new URLSearchParams(location.search).get("nombre");
  if (param) {
    const i = INVITADOS.findIndex((inv) => normalizar(inv.nombre) === normalizar(param));
    if (i === -1) {
      aviso.textContent = `«${param}» no está en la lista. Elige tu nombre.`;
    } else {
      input.value = i;
      input.disabled = true;
    }
  }

  dibujar();
  // Redibuja cuando termine de cargar la tipografía de los nombres.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(dibujar);
}
