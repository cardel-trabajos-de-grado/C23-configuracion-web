"""Genera los mutantes de configuración y corre las pruebas contra cada uno.

Los nueve cambios y sus combinaciones son los de main.py (C23-cors_cfg_security).
El original escribe los archivos con astor; aquí se usa ast.unparse, de la biblioteca estándar.
"""
import ast, io, sys, types, unittest
from itertools import combinations

CAMBIOS_CORS = [
    ("ORIGINS", "['*']"), ("METHODS", "['*']"), ("ALLOW_HEADERS", "['*']"), ("SUPPORTS_CREDENTIALS", "True"),
    ("MAX_AGE", "86400"), ("SEND_WILDCARD", "True"), ("AUTOMATIC_OPTIONS", "True"), ("VARY_HEADER", "False"),
]
CAMBIOS_APP = [("API_KEY", "''")]


class Cambiador(ast.NodeTransformer):
    def __init__(self, cambios):
        self.cambios = cambios

    def visit_Assign(self, nodo):
        destino = nodo.targets[0]
        if isinstance(destino, ast.Name) and destino.id in self.cambios:
            nodo.value = ast.parse(self.cambios[destino.id], mode="eval").body
        return nodo


def mutar(fuente, cambios):
    return ast.unparse(ast.fix_missing_locations(Cambiador(dict(cambios)).visit(ast.parse(fuente))))


def generar(combinados):
    """Los nueve individuales y, si se piden, las 247 combinaciones de CORS."""
    grupos = [[c] for c in CAMBIOS_CORS + CAMBIOS_APP]
    if combinados:
        grupos += [list(g) for r in range(2, len(CAMBIOS_CORS) + 1) for g in combinations(CAMBIOS_CORS, r)]
    return grupos


def correr(fuente, pruebas):
    """Corre las pruebas con esa configuración y devuelve cuántas hubo y cuáles fallaron."""
    modulo = types.ModuleType("config")
    exec(compile(fuente, "config.py", "exec"), modulo.__dict__)
    anterior, sys.modules["config"] = sys.modules.get("config"), modulo
    try:
        espacio = types.ModuleType("test_config")
        exec(compile(pruebas, "test_config.py", "exec"), espacio.__dict__)
        resultado = unittest.TestResult()
        unittest.defaultTestLoader.loadTestsFromModule(espacio).run(resultado)
    finally:
        sys.modules.pop("config")
        if anterior is not None:
            sys.modules["config"] = anterior
    malas = [(c.id().split(".")[-1], t.strip().splitlines()[-1]) for c, t in resultado.failures + resultado.errors]
    return {"total": resultado.testsRun, "fallas": malas}


def evaluar(fuente, pruebas, combinados=False):
    """Primero la configuración sana. Si sus pruebas pasan, prueba todos los mutantes."""
    salida, sys.stdout = sys.stdout, io.StringIO()
    try:
        try:
            base = correr(fuente, pruebas)
        except BaseException as e:
            return {"error": f"{type(e).__name__}: {e}"}
        if not base["total"]:
            return {"error": "No hay pruebas. Cada una es un método que empieza por test_, dentro de una clase TestCase."}
        if base["fallas"]:
            return {"error": "Con la configuración original falla " + ", ".join(f"{n} ({d})" for n, d in base["fallas"])}
        mutantes = []
        for grupo in generar(combinados):
            codigo = mutar(fuente, grupo)
            fallas = correr(codigo, pruebas)["fallas"]
            mutantes.append({"atributos": [a for a, _ in grupo], "cambios": [f"{a} = {v}" for a, v in grupo], "codigo": codigo, "detectan": [n for n, _ in fallas]})
        return {"pruebas": base["total"], "mutantes": mutantes}
    finally:
        sys.stdout = salida
