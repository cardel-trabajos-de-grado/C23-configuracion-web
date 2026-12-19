import { $, crear, vistas } from "./comun.js";
import { EFECTOS } from "./efectos.js";
import { JUEGOS, MUTANTES, PETICIONES } from "./textos.js";

const ESPERA = 20000;
const [config, deAutores] = await Promise.all(["config.py", "test_config.py"].map((f) => fetch(f).then((r) => r.text())));
$("config").textContent = config.trim();
const juegos = { "Las nueve pruebas de los autores": deAutores, ...JUEGOS };
$("juego").append(...Object.keys(juegos).map((j) => crear("option", {}, j)));
$("juego").onchange = () => { $("pruebas").value = juegos[$("juego").value]; limpiar(); };
$("pruebas").value = deAutores;
$("pruebas").oninput = $("combinados").onchange = limpiar;
function limpiar() { $("salida").replaceChildren(); $("lista").replaceChildren(); }

// ------------------------------------------------------------ Python
let trabajador, listo = false, limite = 0, pedido = 0;
const decir = (t) => $("salida").replaceChildren(crear("p", {}, t));
function arrancar() {
  listo = false;
  trabajador = new Worker("trabajador.js", { type: "module" });
  trabajador.onmessage = ({ data }) => {
    if (data.tipo === "listo") { listo = true; return liberar(); }
    if (data.tipo === "error") { $("correr").textContent = "Python no cargó"; return decir(`No se pudo cargar Python: ${data.detalle}`); }
    clearTimeout(limite); liberar();
    if (data.valor.error) return decir(data.valor.error);
    if (pedido === $("pruebas").value + $("combinados").checked) mostrar(data.valor);
  };
  trabajador.onerror = () => { $("correr").textContent = "Python no cargó"; decir("No se pudo cargar Python. Recargue la página."); };
}
function liberar() { $("correr").disabled = !listo; $("correr").textContent = "Correr las pruebas"; }
$("correr").onclick = () => {
  limpiar(); $("correr").disabled = true; $("correr").textContent = "Corriendo…";
  pedido = $("pruebas").value + $("combinados").checked;
  trabajador.postMessage({ config, pruebas: $("pruebas").value, combinados: $("combinados").checked });
  limite = setTimeout(() => { trabajador.terminate(); $("correr").textContent = "Cargando Python…"; arrancar(); decir("Las pruebas no terminaron en veinte segundos. Revise si hay un ciclo sin salida."); }, ESPERA);
};
arrancar();

// ------------------------------------------------------------ Resultado
function resaltar(codigo, cambios) {
  return crear("pre", {}, ...codigo.split("\n").map((l) => crear("span", { className: cambios.some((a) => l.trim().startsWith(`${a} =`)) ? "cambio" : "" }, l + "\n")));
}
const ficha = (m) => crear("details", { className: "caja mutante" + (m.detectan.length ? "" : " vivo") }, crear("summary", {}, crear("span", { className: "estado" }, m.detectan.length ? "Detectado" : "Sin detectar"), crear("code", {}, m.cambios.join(", "))),
  resaltar(m.codigo, m.atributos), crear("p", {}, m.detectan.length ? `Lo detecta: ${m.detectan.join(", ")}.` : "Ninguna prueba falló con este cambio."));
function mostrar({ pruebas, mutantes }) {
  const muertos = mutantes.filter((m) => m.detectan.length).length, vivos = mutantes.filter((m) => !m.detectan.length), tasa = (100 * muertos) / mutantes.length;
  $("salida").replaceChildren(crear("p", { className: "puntaje" }, `${muertos} de ${mutantes.length} mutantes detectados (${tasa.toLocaleString("es-CO", { maximumFractionDigits: 1 })} %)`),
    crear("p", {}, `Corrieron ${pruebas} ${pruebas === 1 ? "prueba" : "pruebas"} contra cada uno. ${vivos.length ? "Los que quedan sin detectar muestran qué falta comprobar." : "Todos los valores están vigilados."}`));
  const solos = mutantes.filter((m) => m.cambios.length === 1).sort((a, b) => a.detectan.length - b.detectan.length), juntos = mutantes.filter((m) => m.cambios.length > 1), juntosVivos = juntos.filter((m) => !m.detectan.length);
  $("lista").replaceChildren(crear("h3", { className: "grupo" }, "Un cambio a la vez"), ...solos.map(ficha), ...(juntos.length ? [crear("h3", { className: "grupo" }, "Cambios combinados"), crear("p", {}, juntosVivos.length ? `De ${juntos.length} combinaciones, ${juntosVivos.length} quedaron sin detectar.` : `Las ${juntos.length} combinaciones fueron detectadas.`), ...juntosVivos.map(ficha)] : []));
}

// ------------------------------------------------------------ Efecto
$("mutante").append(...Object.entries(MUTANTES).map(([a, [v]]) => crear("option", { value: a }, `${a} = ${v}`)));
const respuesta = (r) => [crear("div", {}, `Código ${r.estado}`), ...(Object.keys(r.cabeceras).length ? Object.entries(r.cabeceras).map(([k, v]) => crear("div", {}, crear("code", {}, `${k}: ${v}`))) : [crear("div", {}, "Sin permisos de CORS")])];
function efecto() {
  const a = $("mutante").value, antes = EFECTOS.original, ahora = EFECTOS[a], cambian = Object.keys(PETICIONES).filter((p) => JSON.stringify(antes[p]) !== JSON.stringify(ahora[p]));
  $("detalle").replaceChildren(crear("p", { className: "caja" }, MUTANTES[a][1]), cambian.length ? crear("div", { className: "desliza" }, crear("table", {}, crear("thead", {}, crear("tr", {}, ...["Petición", "Configuración original", "Con el mutante"].map((x) => crear("th", {}, x)))),
    crear("tbody", {}, ...cambian.map((p) => crear("tr", {}, crear("td", {}, PETICIONES[p]), crear("td", {}, ...respuesta(antes[p])), crear("td", {}, ...respuesta(ahora[p]))))))) : crear("p", {}, "Las ocho peticiones medidas reciben la misma respuesta que con la configuración original."));
}
$("mutante").onchange = efecto;
efecto();
vistas();
