"""Pasa medicion/efectos.json a sitio/efectos.js."""
import json, pathlib
aqui = pathlib.Path(__file__).parent
datos = json.loads((aqui / "medicion/efectos.json").read_text())
(aqui / "sitio/efectos.js").write_text("// Generado por preparar_efectos.py con lo que midió medicion/medir_efectos.py.\nexport const EFECTOS = " + json.dumps(datos, ensure_ascii=False) + ";\n")
