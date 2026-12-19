"""Corre la aplicación de C23-Prueba2 con cada mutante y guarda lo que responde Flask-Cors.

Uso, en un contenedor con Flask 2.3.2 y Flask-Cors 3.0.10:
    python medir_efectos.py <carpeta de C23-Prueba2> <carpeta sitio> > efectos.json
"""
import json, pathlib, sys, types

prueba2, sitio = map(pathlib.Path, sys.argv[1:3])
sys.path.insert(0, str(sitio))
import mutantes

CONFIG, APP = (prueba2 / "config.py").read_text(), (prueba2 / "App.py").read_text()
CONOCIDO, AJENO = "http://example.com", "http://sitio-ajeno.example"


def pedir(config):
    modulo = types.ModuleType("config")
    exec(config, modulo.__dict__)
    sys.modules["config"] = modulo
    espacio = {"__name__": "aplicacion"}
    exec(APP, espacio)
    cliente = espacio["app"].test_client()
    previa = lambda origen, metodo, cabecera: ("OPTIONS", "/add", {"Origin": origen, "Access-Control-Request-Method": metodo, "Access-Control-Request-Headers": cabecera})
    casos = {
        "conocido": ("GET", "/health", {"Origin": CONOCIDO}), "ajeno": ("GET", "/health", {"Origin": AJENO}),
        "previa": previa(CONOCIDO, "DELETE", "Content-Type"), "previa_metodo": previa(CONOCIDO, "PATCH", "Content-Type"),
        "previa_encabezado": previa(CONOCIDO, "DELETE", "X-Otro"), "previa_ajeno": previa(AJENO, "DELETE", "Content-Type"),
        "clave_vacia": ("GET", "/secure-data", {"API-Key": ""}), "sin_clave": ("GET", "/secure-data", {}),
    }
    salida = {}
    for nombre, (metodo, ruta, cabeceras) in casos.items():
        r = cliente.open(ruta, method=metodo, headers=cabeceras)
        salida[nombre] = {"estado": r.status_code, "cabeceras": {k: v for k, v in r.headers if k.startswith("Access-Control") or k == "Vary"}}
    return salida


efectos = {"original": pedir(CONFIG)}
for grupo in mutantes.generar(False):
    efectos[grupo[0][0]] = pedir(mutantes.mutar(CONFIG, grupo))
print(json.dumps(efectos, ensure_ascii=False, indent=1))
