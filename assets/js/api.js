// api.js
// Conecta el frontend con la API de Spring Boot (MySQL).
// Las pantallas siguen usando localStorage como siempre; este archivo:
//  1) al abrir cada página trae todos los datos de la API y los pone en localStorage
//  2) cada vez que una pantalla guarda algo en localStorage, lo manda también a la API
// Si la API está apagada la app sigue funcionando y los cambios se suben cuando vuelva.

// Si la página la sirve la propia API (http://localhost:8080) se usa la misma dirección
const API_DATOS = ["8080", "8081"].includes(location.port) ? "/api/datos" : "http://localhost:8080/api/datos";

// Claves que se quedan solo en este navegador (sesión, preferencias, caché del clima)
const CLAVES_SOLO_LOCALES = /^(usuarioActual|propiedadActual|climaGuardado|idiomaRegion|unidades|pendientesApi)/;

const guardarLocal = Storage.prototype.setItem;
const borrarLocal = Storage.prototype.removeItem;

function seSincroniza(clave) {
  return !CLAVES_SOLO_LOCALES.test(clave);
}

// Petición síncrona: así el dato queda guardado antes de cambiar de página
function pedirApi(metodo, url, cuerpo) {
  try {
    let peticion = new XMLHttpRequest();
    peticion.open(metodo, url, false);
    if (cuerpo !== undefined) {
      peticion.setRequestHeader("Content-Type", "text/plain;charset=UTF-8");
    }
    peticion.send(cuerpo);
    return peticion.status >= 200 && peticion.status < 300 ? peticion : null;
  } catch (error) {
    return null;
  }
}

// Claves que no se pudieron subir (API apagada)
function leerPendientes() {
  try {
    return JSON.parse(localStorage.getItem("pendientesApi") || "[]");
  } catch (error) {
    return [];
  }
}

function anotarPendiente(clave) {
  let pendientes = leerPendientes();
  if (!pendientes.includes(clave)) {
    pendientes.push(clave);
    guardarLocal.call(localStorage, "pendientesApi", JSON.stringify(pendientes));
  }
}

function subirClave(clave) {
  let valor = localStorage.getItem(clave);
  let url = API_DATOS + "/" + encodeURIComponent(clave);
  return valor === null ? pedirApi("DELETE", url) : pedirApi("PUT", url, valor);
}

// Al abrir la página: sube lo pendiente y luego baja todo lo de la API
function cargarDatosDeLaApi() {
  let pendientes = leerPendientes();
  let fallidos = pendientes.filter(function (clave) { return subirClave(clave) === null; });
  guardarLocal.call(localStorage, "pendientesApi", JSON.stringify(fallidos));

  let respuesta = pedirApi("GET", API_DATOS);
  if (respuesta === null) {
    return;
  }

  let datos = JSON.parse(respuesta.responseText);

  // La primera vez que se usa la API se suben los datos que ya había en el navegador
  for (let i = 0; i < localStorage.length; i++) {
    let clave = localStorage.key(i);
    if (seSincroniza(clave) && !(clave in datos) && subirClave(clave) !== null) {
      datos[clave] = localStorage.getItem(clave);
    }
  }

  for (let clave in datos) {
    guardarLocal.call(localStorage, clave, datos[clave]);
  }
}

// Cada guardado o borrado en localStorage también va a la API
Storage.prototype.setItem = function (clave, valor) {
  guardarLocal.call(this, clave, valor);
  if (this === localStorage && seSincroniza(clave) && pedirApi("PUT", API_DATOS + "/" + encodeURIComponent(clave), String(valor)) === null) {
    anotarPendiente(clave);
  }
};

Storage.prototype.removeItem = function (clave) {
  borrarLocal.call(this, clave);
  if (this === localStorage && seSincroniza(clave) && pedirApi("DELETE", API_DATOS + "/" + encodeURIComponent(clave)) === null) {
    anotarPendiente(clave);
  }
};

// Claves viejas que ya no se usan (ahora son por propiedad o por usuario): se borran de este navegador
["notificaciones", "configAlertas", "unidadesDetalle", "idiomaRegion"].forEach(function (clave) {
  borrarLocal.call(localStorage, clave);
});

cargarDatosDeLaApi();
