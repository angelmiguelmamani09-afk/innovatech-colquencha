import os  # Importamos esta librería para leer variables del servidor
import logging
import smtplib
from email.mime.text import MIMEText

from flask import Flask, render_template, request, jsonify, Response
from werkzeug.middleware.proxy_fix import ProxyFix

app = Flask(__name__)

# Render (y la mayoría de plataformas en la nube) ponen tu app detrás de un
# proxy: la conexión real que le llega a Flask es HTTP interno, aunque el
# visitante entró por HTTPS. Sin esto, url_for(..., _external=True) podía
# generar enlaces "http://" en vez de "https://" (por ejemplo en las
# etiquetas og:image que usan las redes sociales para la vista previa).
app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("innovatech")

# --- Datos del formulario de contacto ---
# CORREO_DESTINO es a donde llegan los mensajes que manda la gente desde la web.
# CORREO_REMITENTE / CORREO_CLAVE son la cuenta de Gmail que ENVÍA ese correo:
# se configuran como variables de entorno (nunca escribas la contraseña aquí).
#
# Cómo configurarlas (una sola vez):
#   1. Entra a https://myaccount.google.com/apppasswords con la cuenta
#      innovatech.colquencha@gmail.com (necesitas verificación en 2 pasos activada).
#   2. Genera una "contraseña de aplicación" (16 caracteres).
#   3. Antes de correr el servidor, en la terminal:
#        Windows (PowerShell):  $env:EMAIL_USER="innovatech.colquencha@gmail.com"; $env:EMAIL_PASS="la_contraseña_de_16_digitos"
#        Linux/Mac:             export EMAIL_USER="innovatech.colquencha@gmail.com"; export EMAIL_PASS="la_contraseña_de_16_digitos"
#   4. Recién ahí corre "python app.py".
CORREO_DESTINO = "innovatech.colquencha@gmail.com"
CORREO_REMITENTE = os.environ.get("EMAIL_USER")
CORREO_CLAVE = os.environ.get("EMAIL_PASS")


@app.route("/")
def inicio():
    return render_template("index.html")


@app.route("/contacto", methods=["POST"])
def contacto():
    # Campo trampa: si un bot lo llenó, fingimos éxito y no mandamos nada.
    if request.form.get("website", "").strip():
        logger.info("Envío bloqueado por honeypot (probable bot)")
        return jsonify(ok=True)

    nombre = request.form.get("nombre", "").strip()
    email = request.form.get("email", "").strip()
    mensaje = request.form.get("mensaje", "").strip()

    if not nombre or not email or not mensaje:
        return jsonify(ok=False, error="Todos los campos son obligatorios."), 400

    cuerpo = f"Nombre: {nombre}\nCorreo: {email}\n\nMensaje:\n{mensaje}"

    if not CORREO_REMITENTE or not CORREO_CLAVE:
        # Todavía no configuraste EMAIL_USER / EMAIL_PASS: no se pierde el mensaje,
        # queda registrado en el log del servidor para que lo veas en la terminal.
        logger.warning("EMAIL_USER/EMAIL_PASS no configurados. Mensaje recibido:\n%s", cuerpo)
        return jsonify(ok=False, error="El formulario aún no está configurado para enviar correos."), 500

    try:
        msg = MIMEText(cuerpo)
        msg["Subject"] = f"Nuevo mensaje de contacto de {nombre}"
        msg["From"] = CORREO_REMITENTE
        msg["To"] = CORREO_DESTINO
        msg["Reply-To"] = email

        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as servidor:
            servidor.login(CORREO_REMITENTE, CORREO_CLAVE)
            servidor.sendmail(CORREO_REMITENTE, [CORREO_DESTINO], msg.as_string())

        logger.info("Mensaje de contacto enviado correctamente (remitente: %s)", email)
        return jsonify(ok=True)

    except Exception:
        logger.exception("Error enviando el correo de contacto")
        return jsonify(ok=False, error="No se pudo enviar el mensaje. Intenta de nuevo más tarde."), 500


@app.route("/robots.txt")
def robots():
    # NOTA: reemplaza el dominio cuando tengas uno propio.
    contenido = (
        "User-agent: *\n"
        "Allow: /\n"
        "Sitemap: https://innovatech-colquencha.onrender.com/sitemap.xml\n"
    )
    return Response(contenido, mimetype="text/plain")


@app.route("/sitemap.xml")
def sitemap():
    # NOTA: reemplaza el dominio cuando tengas uno propio.
    contenido = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        "  <url>\n"
        "    <loc>https://innovatech-colquencha.onrender.com/</loc>\n"
        "    <changefreq>monthly</changefreq>\n"
        "    <priority>1.0</priority>\n"
        "  </url>\n"
        "</urlset>\n"
    )
    return Response(contenido, mimetype="application/xml")


@app.errorhandler(404)
def pagina_no_encontrada(error):
    return render_template("404.html"), 404


@app.errorhandler(500)
def error_interno(error):
    logger.exception("Error interno del servidor")
    return render_template("500.html"), 500


if __name__ == "__main__":
    # El servidor nos dará un puerto automático, si no encuentra ninguno usará el 5000
    puerto = int(os.environ.get("PORT", 5000))

    # Quitamos el debug=True y añadimos host='0.0.0.0' para que sea accesible en internet
    app.run(host="0.0.0.0", port=puerto)
