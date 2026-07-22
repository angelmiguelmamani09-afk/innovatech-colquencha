console.log("InnovaTech Engine iniciado con éxito");

document.addEventListener("DOMContentLoaded", () => {
    // Ejecutar inicializadores generales
    initNavbarInteligente();
    initMenuHamburguesa();
    initScrollReveal();
    initFormularioContacto();
});

// ==========================================
// 1. NAVBAR INTELIGENTE ADAPTATIVO
// ==========================================
function initNavbarInteligente() {
    const navbar = document.querySelector(".navbar");
    
    window.addEventListener("scroll", () => {
        if (window.scrollY > 40) {
            navbar.classList.remove("transparent-nav");
            navbar.classList.add("solid-nav");
        } else {
            navbar.classList.remove("solid-nav");
            navbar.classList.add("transparent-nav");
        }
    });
}

// ==========================================
// 2. MENÚ HAMBURGUESA INTERACTIVO (MOBILE)
// ==========================================
function initMenuHamburguesa() {
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const navMenu = document.getElementById("nav-menu");
    const links = document.querySelectorAll(".nav-links a");

    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener("click", () => {
            navMenu.classList.toggle("mobile-active");
            const expandido = navMenu.classList.contains("mobile-active");
            mobileMenuBtn.setAttribute("aria-expanded", expandido);
            // Cambiar icono entre barras y equis
            const icon = mobileMenuBtn.querySelector("i");
            icon.classList.toggle("fa-bars");
            icon.classList.toggle("fa-xmark");
        });

        // Cerrar menú si pulsan un enlace ancla
        links.forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("mobile-active");
                mobileMenuBtn.setAttribute("aria-expanded", "false");
                const icon = mobileMenuBtn.querySelector("i");
                icon.classList.add("fa-bars");
                icon.classList.remove("fa-xmark");
            });
        });
    }
}

// ==========================================
// 3. EFECTO SCROLL REVEAL AUTOMATIZADO
// ==========================================
function initScrollReveal() {
    const elementos = document.querySelectorAll(".fade-in-element");
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                
                // Si el contenedor revelado posee contadores, ejecutarlos
                if (entry.target.classList.contains("stats-section")) {
                    ejecutarContadores();
                }
                observer.unobserve(entry.target); // Dejar de observar una vez visible
            }
        });
    }, { threshold: 0.15 });

    elementos.forEach(el => observer.observe(el));
}

// ==========================================
// 4. ANIMACIÓN DE CONTADORES NUMÉRICOS
// ==========================================
function ejecutarContadores() {
    const counters = document.querySelectorAll(".counter");
    const speed = 70; // Velocidad de incremento

    counters.forEach(counter => {
        const updateCount = () => {
            const target = +counter.getAttribute("data-target");
            const count = +counter.innerText;
            const increment = target / speed;

            if (count < target) {
                counter.innerText = Math.ceil(count + increment);
                setTimeout(updateCount, 25);
            } else {
                counter.innerText = target;
            }
        };
        updateCount();
    });
}

// ==========================================
// 5. CONTROL DE MODALES DE PROYECTOS
// ==========================================
function abrirModal(idModal) {
    const modal = document.getElementById(idModal);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function cerrarModal(idModal) {
    const modal = document.getElementById(idModal);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Cerrar con la tecla Escape: revisa si hay un modal de proyecto abierto
// o el lightbox abierto, y cierra el que corresponda.
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;

    const lightbox = document.getElementById('lightbox-visor');
    if (lightbox && lightbox.style.display === 'flex') {
        cerrarLightbox();
        return;
    }

    const modalAbierto = document.querySelector('.modal-overlay[style*="display: flex"]');
    if (modalAbierto) {
        cerrarModal(modalAbierto.id);
    }
});

// ==========================================
// 6. GALERÍAS INTERACTIVAS (SISTEMA GENÉRICO)
// ==========================================
// Antes existían 3 funciones casi idénticas por cada proyecto
// (cambiarFoto / cambiarFotoCap / cambiarFotoUmsa y sus
// equivalentes de expandir). Ahora una sola configuración
// describe cada galería y dos funciones genéricas las manejan
// a todas, sin importar cuántos proyectos se agreguen después.
const GALERIAS = {
    default:    { fotoId: 'foto-principal', thumbClass: 'thumb' },
    cap:        { fotoId: 'foto-principal-cap', thumbClass: 'thumb-cap' },
    umsa:       { fotoId: 'foto-principal-umsa', thumbClass: 'thumb-umsa' },
    aroma:      { fotoId: 'foto-principal-aroma', thumbClass: 'thumb-aroma' },
    curso:      { fotoId: 'foto-principal-curso', thumbClass: 'thumb-curso' },
    marquirivi: { fotoId: 'foto-principal-marquirivi', thumbClass: 'thumb-marquirivi' }
};

function cambiarFoto(miniatura, galeria) {
    const config = GALERIAS[galeria];
    if (!config) return;

    document.getElementById(config.fotoId).src = miniatura.src;
    const thumbs = miniatura.parentElement.querySelectorAll('.' + config.thumbClass);
    thumbs.forEach(t => t.classList.remove('active'));
    miniatura.classList.add('active');
}

// ==========================================
// 7. FORMULARIO DE CONTACTO (ENVÍO REAL)
// ==========================================
function initFormularioContacto() {
    const form = document.getElementById("form-contacto");
    if (!form) return;

    const boton = document.getElementById("cf-submit");
    const estado = document.getElementById("cf-status");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        boton.disabled = true;
        boton.textContent = "Enviando...";
        estado.textContent = "";
        estado.className = "cf-status";

        try {
            const datos = new FormData(form);
            const respuesta = await fetch("/contacto", {
                method: "POST",
                body: datos
            });
            const resultado = await respuesta.json();

            if (respuesta.ok && resultado.ok) {
                estado.textContent = "¡Mensaje enviado! Te responderemos pronto.";
                estado.classList.add("exito");
                form.reset();
            } else {
                estado.textContent = resultado.error || "No se pudo enviar el mensaje.";
                estado.classList.add("error");
            }
        } catch (err) {
            estado.textContent = "Error de conexión. Intenta de nuevo.";
            estado.classList.add("error");
        } finally {
            boton.disabled = false;
            boton.textContent = "Enviar mensaje";
        }
    });
}

// ==========================================
// 8. LIGHTBOX INTEGRADO (VISOR COMPLETO)
// ==========================================
function expandirImagen(galeria) {
    const config = GALERIAS[galeria];
    if (!config) return;
    ejecutarLightbox(document.getElementById(config.fotoId).src);
}

function ejecutarLightbox(rutaImagen) {
    const lightbox = document.getElementById('lightbox-visor');
    const imgMax = document.getElementById('img-maximizada');
    if (lightbox && imgMax) {
        imgMax.src = rutaImagen;
        lightbox.style.display = 'flex';
    }
}

function cerrarLightbox() {
    const lightbox = document.getElementById('lightbox-visor');
    if (lightbox) lightbox.style.display = 'none';
}

// Cerrar al hacer clic fuera del contenido
window.onclick = function(event) {
    if (event.target.classList.contains('modal-overlay')) {
        event.target.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    if (event.target.id === 'lightbox-visor') {
        event.target.style.display = 'none';
    }
}