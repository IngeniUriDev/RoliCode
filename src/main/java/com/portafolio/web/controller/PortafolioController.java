package com.portafolio.web.controller;

import com.portafolio.web.model.ProyectoDemo;
import com.portafolio.web.model.Servicio;
import com.portafolio.web.model.SolicitudContacto;
import com.portafolio.web.service.PortafolioService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import java.util.Map;

// @RestController: Le dice a Spring que esta clase es el "Mesero" (Controller)
@RestController
// @RequestMapping: Ruta base para todas las peticiones de este controlador
@RequestMapping("/api/portafolio")
public class PortafolioController {

    // El Mesero declara que necesita al Chef (PortafolioService)
    private final PortafolioService portafolioService;

    // Inyección de Dependencias por Constructor: Spring conecta al Chef
    // automáticamente
    public PortafolioController(PortafolioService portafolioService) {
        this.portafolioService = portafolioService;
    }

    // Endpoint 1: Perfil y propuesta de valor de RoliCode -> GET /api/portafolio/perfil
    @GetMapping("/perfil")
    public Map<String, String> obtenerPerfil() {
        return Map.of(
                "nombre", "Uriel",
                "empresa", "RoliCode",
                "estado", "Disponible",
                "rol", "Desarrollo de Software a Medida: Aplicaciones Web, Móviles y de Escritorio",
                "biografia", "Somos un equipo comprometido con la mejora continua. Diseñamos e implementamos plataformas seguras en la nube y en red local: Landing Pages corporativas, Tiendas en Línea (E-Commerce), Sistemas de Inventario / Punto de Venta (POS), Control de Asistencia Biométrico (LFT 2027) y APIs REST escalables.",
                "tecnologias", "Java 21, Spring Boot, Next.js, TypeScript, Prisma ORM, SQLite, PostgreSQL, Supabase, Tailwind CSS, HTML5, CSS3, JavaScript, Docker, APIs REST, Biométricos ZKTeco");
    }

    // Endpoint 2: Catálogo de servicios -> GET /api/portafolio/servicios
    @GetMapping("/servicios")
    public List<Servicio> obtenerServicios() {
        return portafolioService.obtenerCatalogoServicios();
    }

    // Endpoint 3 (Creado por Uriel): Lista de proyectos demo -> GET
    // /api/portafolio/demos
    @GetMapping("/demos")
    public List<ProyectoDemo> obtenerDemos() {
        return portafolioService.obtenerProyectosDemo();
    }

    // Endpoint 4: Recibir formulario de cliente con doble límite anti-spam (2/hora por IP y 3/semana por correo)
    @PostMapping("/contacto")
    public ResponseEntity<?> crearSolicitud(@RequestBody SolicitudContacto solicitud, HttpServletRequest request) {
        try {
            String ipCliente = obtenerIpCliente(request);
            SolicitudContacto guardada = portafolioService.guardarSolicitud(solicitud, ipCliente);
            return ResponseEntity.ok(guardada);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    // Obtiene la IP real considerando proxies inversos (Cloudflare / Railway / Vercel / Nginx)
    private String obtenerIpCliente(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        String realIp = request.getHeader("X-Real-IP");
        if (realIp != null && !realIp.isBlank()) {
            return realIp.trim();
        }
        return request.getRemoteAddr();
    }

    // Endpoint 5 (Protegido con Hash SHA-256 + Bloqueo 15 min): Consultar
    // solicitudes -> GET /api/portafolio/contacto?clave=...
    @GetMapping("/contacto")
    public ResponseEntity<?> listarSolicitudes(@RequestParam String clave) {
        try {
            List<SolicitudContacto> lista = portafolioService.obtenerSolicitudes(clave);
            return ResponseEntity.ok(lista);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", e.getMessage()));
        }
    }

    // Endpoint privado para desbloquear RoliCode Studio (/studio.html) con clave SHA-256
    @PostMapping("/studio/auth")
    public ResponseEntity<?> autenticarStudio(@RequestBody Map<String, String> payload) {
        try {
            portafolioService.validarAccesoPrivado(payload.get("clave"));
            return ResponseEntity.ok(Map.of("autorizado", true));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", e.getMessage()));
        }
    }

    // Endpoint 6 (Cumplimiento Legal ARCO/GDPR): Baja de correo electrónico ->
    // DELETE /api/portafolio/contacto/baja?email=...
    @DeleteMapping("/contacto/baja")
    public Map<String, Object> solicitarBajaCorreo(@RequestParam String email) {
        long eliminados = portafolioService.darDeBajaCorreo(email);
        return Map.of(
                "mensaje", "Tu correo y datos asociados fueron eliminados exitosamente de nuestra base de datos.",
                "registrosEliminados", eliminados);
    }

    // Endpoint 7 (Demo #2 - Calculadora de Cotizaciones en MXN):
    // GET
    // /api/portafolio/cotizar?tipoProyecto=onlineStore&modulosExtra=2&incluyeBd=true&urgente=false
    @GetMapping("/cotizar")
    public Map<String, Object> cotizarProyecto(
            @RequestParam String tipoProyecto,
            @RequestParam(defaultValue = "0") int modulosExtra,
            @RequestParam(defaultValue = "false") boolean incluyeBd,
            @RequestParam(defaultValue = "false") boolean urgente) {
        return portafolioService.calcularCotizacionDemo(tipoProyecto, modulosExtra, incluyeBd, urgente);
    }

    // Endpoint 8 (Demo #3 - Conversor de Divisas en Java 21):
    // GET /api/portafolio/divisas?montoMxn=5000&monedaDestino=USD
    @GetMapping("/divisas")
    public Map<String, Object> convertirDivisa(
            @RequestParam(defaultValue = "1000") double montoMxn,
            @RequestParam(defaultValue = "USD") String monedaDestino) {
        return portafolioService.convertirDivisaDemo(montoMxn, monedaDestino);
    }
}
