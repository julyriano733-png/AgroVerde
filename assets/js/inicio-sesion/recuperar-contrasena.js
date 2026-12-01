// recuperar-contrasena.js
// 1) Pide el correo y la API manda un código de 6 números a ese correo.
// 2) Con el código y la nueva contraseña se cambia la contraseña del usuario.

let campoCorreo = document.getElementById("correo");
let botonEnviar = document.getElementById("boton-enviar");
let pasoCodigo = document.getElementById("paso-codigo");
let API_CORREO = API_DATOS.replace(/datos$/, "correo");

// Llama a la API del correo. Devuelve { ok, mensaje }.
async function pedirCorreo(ruta, datos) {
  try {
    let respuesta = await fetch(API_CORREO + "/" + ruta, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });
    let cuerpo = await respuesta.json();
    return { ok: respuesta.ok, mensaje: cuerpo.mensaje };
  } catch (error) {
    return { ok: false, mensaje: "No hay conexión con la API. Revisa que esté encendida." };
  }
}

botonEnviar.addEventListener("click", async function () {
  let correo = campoCorreo.value.trim().toLowerCase();

  if (correoValido(correo) === false) {
    alert("Escribe un correo válido, por ejemplo tu@correo.com");
    return;
  }

  botonEnviar.disabled = true;
  botonEnviar.textContent = "Enviando...";
  let resultado = await pedirCorreo("codigo", { correo: correo });
  botonEnviar.disabled = false;
  botonEnviar.textContent = "Reenviar código";

  if (resultado.ok === false) {
    alert(resultado.mensaje);
    return;
  }

  // se muestra el mismo mensaje exista o no el correo, así nadie averigua qué correos están registrados
  document.getElementById("texto-paso").textContent = "Si el correo está registrado, te llegó un código. Revisa también la carpeta de spam.";
  campoCorreo.readOnly = true;
  pasoCodigo.style.display = "contents";
  document.getElementById("codigo").focus();
});

document.getElementById("boton-cambiar").addEventListener("click", async function () {
  let correo = campoCorreo.value.trim().toLowerCase();
  let codigo = document.getElementById("codigo").value.trim();
  let nueva = document.getElementById("nueva").value;

  if (/^[0-9]{6}$/.test(codigo) === false) {
    alert("El código tiene 6 números");
    return;
  }
  if (nueva.length < 6) {
    alert("La contraseña debe tener mínimo 6 caracteres");
    return;
  }
  if (nueva !== document.getElementById("repetir").value) {
    alert("Las dos contraseñas no son iguales");
    return;
  }

  let resultado = await pedirCorreo("verificar", { correo: correo, codigo: codigo });
  if (resultado.ok === false) {
    alert(resultado.mensaje);
    return;
  }

  // el código es correcto: se guarda la nueva contraseña cifrada
  let usuarios = obtenerUsuarios();
  let usuario = usuarios.find(function (u) { return u.correo === correo; });
  if (usuario === undefined) {
    alert("No se encontró la cuenta");
    return;
  }

  ponerContrasena(usuario, nueva);
  guardarUsuarios(usuarios);
  registrarEvento("Contraseña cambiada", usuario.nombre + " recuperó su contraseña por correo", "sistema", "bi-key", "info");

  alert("Listo, tu contraseña se cambió. Ya puedes iniciar sesión.");
  window.location.replace("iniciar-sesion.html");
});
