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

  const { invitados: INVITADOS, asignacion } = decodificar(DATOS);
  const N = INVITADOS.length;
  const SEG = 360 / N;
  let rotacion = 0;
  let girando = false;

  function dibujar() {
    const ctx = canvas.getContext("2d");
    const R = canvas.width / 2;
    const seg = (2 * Math.PI) / N;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    INVITADOS.forEach((inv, i) => {
      ctx.beginPath();
      ctx.moveTo(R, R);
      ctx.arc(R, R, R - 6, i * seg, (i + 1) * seg);
      ctx.closePath();
      ctx.fillStyle = inv.color;
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.save();
      ctx.translate(R, R);
      ctx.rotate((i + 0.5) * seg);
      ctx.fillStyle = inv.texto;
      ctx.font = "bold 34px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(inv.nombre, R - 28, 0);
      ctx.restore();
    });
    ctx.beginPath();
    ctx.arc(R, R, 34, 0, 2 * Math.PI);
    ctx.fillStyle = "#fff8e7";
    ctx.fill();
    ctx.strokeStyle = "#f2c14e";
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.font = "40px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🎄", R, R + 2);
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
  function yaGiro(i) {
    try { return localStorage.getItem(CLAVE + i) === "1"; }
    catch { return false; }
  }
  function recordarGiro(i) {
    try { localStorage.setItem(CLAVE + i, "1"); }
    catch { /* sin almacenamiento: simplemente volverá a girar */ }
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
    };

    if (yaGiro(yo)) {
      // Ya giró en este dispositivo: se enseña directamente, sin animación.
      canvas.style.transition = "none";
      girarHasta(asignacion[yo]);
      canvas.offsetWidth; // aplica el cambio antes de reactivar la transición
      canvas.style.transition = "";
      aviso.textContent = "Ya habías girado: este es tu amigo invisible.";
      mostrar();
      return;
    }
    canvas.scrollIntoView({ behavior: "smooth", block: "center" });
    girarHasta(asignacion[yo], () => {
      recordarGiro(yo);
      mostrar();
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
}
