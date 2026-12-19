# Mutación de la configuración de Flask, versión web

Pruebas de mutación sobre la configuración de seguridad de una aplicación Flask, con Python en el navegador.

**En línea:** https://cardel-trabajos-de-grado.github.io/C23-configuracion-web/

| | |
|---|---|
| Trabajo de grado | Detección de vulnerabilidades de la configuración de seguridad en aplicaciones Flask mediante el uso de pruebas de mutación |
| Autores | Harold Andrés Montaño Hurtado y Juan Steban Veloza Guevara |
| Director | Carlos Andrés Delgado Saavedra |
| Universidad y programa | Universidad del Valle, sede Tuluá. Ingeniería de Sistemas |
| Año | 2025 |
| Código original | [Generador de mutantes](https://github.com/cardel-trabajos-de-grado/C23-cors_cfg_security) y [caso de estudio](https://github.com/cardel-trabajos-de-grado/C23-Prueba2) |

## Qué trae

- **Probar las pruebas.** Se escriben pruebas de `unittest` y la página las corre contra cada mutante. Trae las nueve pruebas de los autores y dos juegos más débiles para comparar.
- **Qué abre cada mutante.** Muestra qué respuestas de la aplicación cambian con cada valor inseguro.

Los mutantes son los del trabajo: nueve cambios individuales y 247 combinaciones de los ocho cambios de CORS.

## Lo que se midió

`medicion/medir_efectos.py` corre la aplicación de los autores con cada mutante, en Flask 2.3.2 y Flask-Cors 3.0.10, y guarda las respuestas a ocho peticiones. Con un solo cambio:

- `ORIGINS = ['*']` deja que cualquier sitio lea las respuestas.
- `API_KEY = ''` entrega los datos protegidos a quien envíe la clave vacía.
- `METHODS = ['*']` restringe en lugar de abrir. Esa versión compara el asterisco como texto y ya no autoriza ningún método de la prueba.
- `SEND_WILDCARD = True` y `AUTOMATIC_OPTIONS = True` no cambian ninguna de las ocho respuestas.

## Diferencias con el programa original

- **Ejecución.** El original escribe los mutantes en archivos. Aquí se generan en memoria y las pruebas corren de inmediato.
- **Biblioteca.** El original usa `astor` para volver a escribir el código. Esta página usa `ast.unparse`, de la biblioteca estándar.
- **Detección.** Un mutante queda detectado cuando falla al menos una prueba. Las pruebas leen los valores de la configuración y no arrancan Flask.
- **Tiempo.** Si las pruebas no terminan en veinte segundos, la página las detiene.

Para repetir la medición, en un entorno con esas versiones: `python medicion/medir_efectos.py <carpeta de C23-Prueba2> sitio > medicion/efectos.json` y luego `python3 preparar_efectos.py`.

## Cómo ejecutarla

```bash
./armar.sh
python3 -m http.server -d sitio 8000
```

Las pruebas corren con Node 22: `node --test tests/mutantes.test.js`.

## Licencia

Los repositorios originales no declaran licencia. Los derechos del trabajo son de sus autores. Pyodide se distribuye con licencia MPL 2.0, y `armar.sh` lo copia desde npm al armar la página.
