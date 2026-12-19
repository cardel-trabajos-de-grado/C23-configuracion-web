// Peticiones medidas y explicación de cada mutante.
export const PETICIONES = {
  conocido: "Leer datos desde example.com, que está autorizado",
  ajeno: "Leer datos desde un sitio ajeno",
  previa: "Pedir permiso para DELETE desde example.com",
  previa_metodo: "Pedir permiso para PATCH, que no está en la lista",
  previa_encabezado: "Pedir permiso para enviar el encabezado X-Otro, que no está en la lista",
  previa_ajeno: "Pedir permiso para DELETE desde un sitio ajeno",
  clave_vacia: "Pedir los datos protegidos con la clave vacía",
  sin_clave: "Pedir los datos protegidos sin enviar clave",
};
export const MUTANTES = {
  ORIGINS: ["['*']", "Es el cambio más grave de los ocho de CORS: cualquier sitio puede leer las respuestas. El servidor repite en el permiso el nombre del sitio ajeno."],
  METHODS: ["['*']", "La intención es aceptar cualquier método. En esta versión de Flask-Cors ocurre lo contrario: compara el asterisco como un texto, ningún método coincide y el permiso para DELETE desaparece."],
  ALLOW_HEADERS: ["['*']", "Los sitios autorizados pueden enviar encabezados que no estaban en la lista. En la medición, el servidor aceptó X-Otro."],
  SUPPORTS_CREDENTIALS: ["True", "El navegador puede enviar las cookies de sesión a los sitios autorizados. Junto con ORIGINS abierto, cualquier sitio podría actuar con la sesión del usuario."],
  MAX_AGE: ["86400", "El navegador puede recordar el permiso un día en lugar de una hora. Si la configuración se corrige, el cambio tarda más en llegar."],
  SEND_WILDCARD: ["True", "Solo no cambia ninguna respuesta. Tiene efecto si ORIGINS también quedó abierto: el servidor responde con un asterisco."],
  AUTOMATIC_OPTIONS: ["True", "No cambia ninguna de las respuestas medidas."],
  VARY_HEADER: ["False", "Desaparece el encabezado Vary. Una memoria intermedia podría entregarle a un sitio la respuesta que se guardó para otro."],
  API_KEY: ["''", "Con la clave en blanco, basta enviar el encabezado API-Key vacío para ver los datos protegidos."],
};
const CABEZA = "import unittest\nfrom config import CORSConfig, AppConfig\n\n";
export const JUEGOS = {
  "Solo comprueban que existan": `${CABEZA}class TestConfig(unittest.TestCase):
    def test_hay_origenes(self):
        self.assertTrue(CORSConfig.ORIGINS)

    def test_hay_metodos(self):
        self.assertIsInstance(CORSConfig.METHODS, list)

    def test_hay_clave(self):
        self.assertIsNotNone(AppConfig.API_KEY)

if __name__ == "__main__":
    unittest.main()
`,
  "Reglas de seguridad": `${CABEZA}class TestReglas(unittest.TestCase):
    def test_sin_comodines(self):
        for lista in (CORSConfig.ORIGINS, CORSConfig.METHODS, CORSConfig.ALLOW_HEADERS):
            self.assertNotIn("*", lista)

    def test_sin_cookies_de_otros_sitios(self):
        self.assertFalse(CORSConfig.SUPPORTS_CREDENTIALS)

    def test_permiso_de_una_hora_como_maximo(self):
        self.assertLessEqual(CORSConfig.MAX_AGE, 3600)

    def test_clave_larga(self):
        self.assertGreaterEqual(len(AppConfig.API_KEY), 16)

if __name__ == "__main__":
    unittest.main()
`,
};
