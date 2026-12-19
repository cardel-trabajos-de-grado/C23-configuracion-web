import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { EFECTOS } from "../sitio/efectos.js";
import { JUEGOS, MUTANTES, PETICIONES } from "../sitio/textos.js";

const raiz = new URL("../sitio/", import.meta.url), leer = (f) => readFileSync(new URL(f, raiz), "utf8");
const evaluar = (pruebas, combinados = false) => JSON.parse(execFileSync("python3", ["-c", "import json,sys; sys.dont_write_bytecode=True; sys.path.insert(0,sys.argv[1]); import mutantes; d=json.load(sys.stdin); print(json.dumps(mutantes.evaluar(*d)))", new URL(".", raiz).pathname], { input: JSON.stringify([leer("config.py"), pruebas, combinados]), encoding: "utf8" }));
const vivos = (r) => r.mutantes.filter((m) => !m.detectan.length).map((m) => m.cambios[0].split(" ")[0]);

test("genera los 9 mutantes individuales y las 247 combinaciones", () => {
  assert.equal(evaluar(leer("test_config.py")).mutantes.length, 9);
  const r = evaluar(leer("test_config.py"), true);
  assert.equal(r.mutantes.length, 256);
  assert.equal(new Set(r.mutantes.map((m) => m.codigo)).size, 256);
  assert.deepEqual([r.pruebas, vivos(r).length], [9, 0]);
});
test("los ejemplos débiles dejan mutantes sin detectar", () => {
  assert.equal(vivos(evaluar(JUEGOS["Solo comprueban que existan"])).length, 9);
  assert.deepEqual(vivos(evaluar(JUEGOS["Reglas de seguridad"])), ["SEND_WILDCARD", "AUTOMATIC_OPTIONS", "VARY_HEADER"]);
});
test("explica las pruebas que no sirven", () => {
  for (const [p, e] of [["x = (", /SyntaxError/], ["", /No hay pruebas/], ["import unittest\nclass T(unittest.TestCase):\n def test_a(self): self.fail('no')", /original falla test_a/], ["import sys\nsys.exit()", /SystemExit/]]) assert.match(evaluar(p).error, e);
});
test("los textos corresponden a lo que se midió", () => {
  assert.deepEqual(Object.keys(EFECTOS).slice(1), Object.keys(MUTANTES));
  for (const m of Object.values(EFECTOS)) assert.deepEqual(Object.keys(m), Object.keys(PETICIONES));
  const o = EFECTOS.original, origen = "Access-Control-Allow-Origin", metodos = "Access-Control-Allow-Methods";
  assert.ok(!o.ajeno.cabeceras[origen] && EFECTOS.ORIGINS.ajeno.cabeceras[origen].includes("ajeno"));
  assert.ok(o.previa.cabeceras[metodos] && !EFECTOS.METHODS.previa.cabeceras[metodos]);
  assert.deepEqual(EFECTOS.SEND_WILDCARD, o);
  assert.deepEqual(EFECTOS.AUTOMATIC_OPTIONS, o);
  assert.deepEqual([o.clave_vacia.estado, EFECTOS.API_KEY.clave_vacia.estado, EFECTOS.API_KEY.sin_clave.estado], [403, 200, 403]);
});
