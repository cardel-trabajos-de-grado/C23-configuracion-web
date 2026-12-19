// Python corre aparte de la página, para poder detenerlo si una prueba no termina.
import { loadPyodide } from "./pyodide/pyodide.mjs";
const listo = (async () => {
  const [py, fuente] = await Promise.all([loadPyodide({ indexURL: new URL("./pyodide/", import.meta.url).href }), fetch(new URL("./mutantes.py", import.meta.url)).then((r) => r.text())]);
  py.FS.writeFile("/home/pyodide/mutantes.py", fuente);
  py.runPython("import json, mutantes\ndef evaluar(c, p, k): return json.dumps(mutantes.evaluar(c, p, k))");
  postMessage({ tipo: "listo" });
  return py;
})();
listo.catch((e) => postMessage({ tipo: "error", detalle: String(e.message || e) }));
onmessage = async ({ data }) => {
  const py = await listo;
  try { postMessage({ tipo: "resultado", valor: JSON.parse(py.globals.get("evaluar")(data.config, data.pruebas, data.combinados)) }); } catch (e) { postMessage({ tipo: "resultado", valor: { error: String(e.message || e).trim().split("\n").pop() } }); }
};
