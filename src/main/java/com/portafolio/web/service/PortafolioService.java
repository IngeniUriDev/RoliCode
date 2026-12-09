package com.portafolio.web.service;

import com.portafolio.web.model.ProyectoDemo;
import com.portafolio.web.model.Servicio;
import com.portafolio.web.model.SolicitudContacto;
import com.portafolio.web.repository.SolicitudContactoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

// @Service: Le indica a Spring Boot que esta clase es el "Chef" (Lógica de Negocio)
@Service
public class PortafolioService {

    // El Chef declara que necesita al Encargado del Almacén (Repository)
    private final SolicitudContactoRepository solicitudRepository;

    // Hash SHA-256 de la clave de administrador ("rolicode2026") - Nunca se guarda
    // en texto plano
    private static final String HASH_ADMIN_SECRETO = "9b9510b1f8fcd49424a35e6848913cc6c3ad9345d43b7be1e9c43cc11a243826";

    // Contador de intentos fallidos y reloj de bloqueo anti-fuerza bruta (15
    // minutos tras 3 fallos)
    private int intentosFallidos = 0;
    private LocalDateTime bloqueadoHasta = null;

    // Rate limiting anti-spam por IP: máximo 2 envíos de contacto por hora por IP
    private static final int MAX_ENVIOS_POR_IP_HORA = 2;
    private final ConcurrentHashMap<String, Deque<LocalDateTime>> enviosPorIp = new ConcurrentHashMap<>();

    // Lista blanca de servicios predefinidos + patrones anti-inyección (XSS, SpEL/EL, SQLi)
    private static final Set<String> SERVICIOS_VALIDOS = Set.of(
            "landingpage", "onlineStore", "posSystem", "checadorLft2027",
            "agendaCitas", "redesSociales", "webApi");
    private static final Pattern PATRON_EMAIL = Pattern.compile("^[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}$");
    private static final Pattern PATRON_OTRO_SEGURO = Pattern.compile("^[\\p{L}\\p{N}\\s.,\\-()/+:#]{2,80}$");
    private static final Pattern PATRON_INYECCION = Pattern.compile(
            "(?i)(<|>|javascript:|vbscript:|on\\w+\\s*=|\\$\\{|#\\{|\\b(union\\s+select|drop\\s+table|delete\\s+from|insert\\s+into|exec\\s*\\(|xp_)\\b|--|/\\*|\\*/)");

    // Inyección de Dependencias: Spring conecta el Repository automáticamente
    public PortafolioService(SolicitudContactoRepository solicitudRepository) {
        this.solicitudRepository = solicitudRepository;
    }

    // Prepara el catálogo de Servicios usando tu molde Servicio.java
    public List<Servicio> obtenerCatalogoServicios() {
        return List.of(
                new Servicio(1L, "landingpage", "Landing Page Profesional",
                        "Página de muestra moderna optimizada para captar clientes"),
                new Servicio(2L, "onlineStore", "Tienda en Línea (E-Commerce)",
                        "Catálogo de productos interactivo con carrito de compras"),
                new Servicio(3L, "webApi", "Desarrollo e Integración de APIs",
                        "Extracción y conexión de información mediante APIs REST con Spring Boot y Next.js"),
                new Servicio(4L, "checadorLft2027", "Control de Asistencia Biométrico (LFT 2027)",
                        "Registro electrónico de jornada laboral con reloj de huella ZKTeco (100% local u online), cálculo de jornada gradual 46h-40h, horas extra e informes listos para inspección STPS"));
    }

    // Prepara la lista de Proyectos Demo usando tu molde ProyectoDemo.java (Los 3
    // Demos activos)
    public List<ProyectoDemo> obtenerProyectosDemo() {
        return List.of(
                new ProyectoDemo(1L, "Sistema de Inventario y Ventas (POS)",
                        "Control completo de stock, entradas de almacén, salidas y registro de ventas en SQL",
                        "#inventario", true),
                new ProyectoDemo(2L, "Calculadora de Cotizaciones (MXN)",
                        "Simulador interactivo para calcular presupuestos de desarrollo web en Pesos Mexicanos",
                        "#cotizador", true),
                new ProyectoDemo(3L, "Conversor de Divisas (MXN / Global)",
                        "Calculadora empresarial de tipos de cambio con switch moderno de Java 21", "#divisas", true));
    }

    // Motor del Demo #3: Conversor de Divisas (Programado por Uriel con switch de
    // Java 21)
    public Map<String, Object> convertirDivisaDemo(double montoMxn, String monedaDestino) {
        if (montoMxn < 0) {
            throw new IllegalArgumentException("El monto en MXN no puede ser negativo");
        }

        double tasaCambio = switch (monedaDestino) {
            case "USD" -> 20.15; // Dólar (EE. UU.)
            case "EUR" -> 21.60; // Euro (Unión Europea)
            case "CAD" -> 14.50; // Dólar Canadiense
            case "GBP" -> 25.40; // Libra Esterlina
            default -> 1.0;
        };

        double resultado = montoMxn / tasaCambio;
        double resultadoRedondeado = Math.round(resultado * 100.0) / 100.0;

        return Map.of(
                "montoOriginalMxn", montoMxn,
                "monedaDestino", monedaDestino,
                "tasaAplicada", tasaCambio,
                "montoConvertido", resultadoRedondeado);
    }

    // Motor Financiero del Demo #2 (Programado por Uriel en Pesos Mexicanos - MXN)
    public Map<String, Object> calcularCotizacionDemo(
            String tipoProyecto, int modulosExtra, boolean incluyeBd, boolean urgente) {

        // Precio base en Pesos Mexicanos (MXN) según el tipo de proyecto elegido
        double total = 2500.0; // Valor inicial por defecto: Landing Page ($2,500 MXN)

        if ("onlineStore".equals(tipoProyecto)) {
            total = 7500.0; // Tienda en Línea ($7,500 MXN)
        } else if ("posSystem".equals(tipoProyecto)) {
            total = 9500.0; // Sistema de Inventario y Punto de Venta ($9,500 MXN)
        } else if ("checadorLft2027".equals(tipoProyecto)) {
            total = 11500.0; // Sistema Checador Biométrico LFT 2027 ($11,500 MXN)
        }

        // Sumamos las pantallas o módulos extra
        total = total + (modulosExtra * 800.0);

        // Si incluye Base de Datos SQL / Cloud
        if (incluyeBd) {
            total = total + 2000.0;
        }

        // Si requiere Entrega Urgente Express, aumentamos un 20% (* 1.20)
        if (urgente) {
            total = total * 1.20;
        }

        return Map.of(
                "tipoProyecto", tipoProyecto,
                "totalEstimado", total,
                "moneda", "MXN");
    }

    // Regla de Negocio + Anti-Spam (máx. 2 por IP / hora y máx. 3 por correo / 7 días) + Guardar en SQL
    public SolicitudContacto guardarSolicitud(SolicitudContacto nuevaSolicitud, String ipCliente) {
        String ipKey = (ipCliente != null && !ipCliente.isBlank()) ? ipCliente.trim() : "desconocida";
        LocalDateTime ahora = LocalDateTime.now();
        LocalDateTime haceUnaHora = ahora.minusHours(1);

        Deque<LocalDateTime> historialIp = enviosPorIp.computeIfAbsent(ipKey, k -> new ArrayDeque<>());
        synchronized (historialIp) {
            while (!historialIp.isEmpty() && historialIp.peekFirst().isBefore(haceUnaHora)) {
                historialIp.pollFirst();
            }
            if (historialIp.size() >= MAX_ENVIOS_POR_IP_HORA) {
                throw new IllegalStateException(
                        "Demasiados envíos desde tu conexión: solo se permiten 2 solicitudes por hora.");
            }
        }

        String emailLimpio = (nuevaSolicitud.getEmail() != null) ? nuevaSolicitud.getEmail().trim().toLowerCase() : "";
        if (emailLimpio.isEmpty() || emailLimpio.length() > 120 || !PATRON_EMAIL.matcher(emailLimpio).matches()) {
            throw new IllegalArgumentException("Ingresa un correo electrónico válido.");
        }
        nuevaSolicitud.setEmail(emailLimpio);

        String nombreLimpio = validarTextoSeguro(nuevaSolicitud.getNombreCliente(), "Nombre / Empresa", 100);
        String mensajeLimpio = validarTextoSeguro(nuevaSolicitud.getMensaje(), "Detalles del Proyecto", 1000);
        String servicioLimpio = validarServicioInteres(nuevaSolicitud.getServicioInteres());

        nuevaSolicitud.setNombreCliente(nombreLimpio);
        nuevaSolicitud.setMensaje(mensajeLimpio);
        nuevaSolicitud.setServicioInteres(servicioLimpio);

        LocalDateTime haceUnaSemana = ahora.minusDays(7);
        long enviosUltimaSemana = solicitudRepository
                .countByEmailIgnoreCaseAndFechaCreacionAfter(emailLimpio, haceUnaSemana);
        if (enviosUltimaSemana >= 3) {
            throw new IllegalStateException(
                    "Límite semanal alcanzado: solo se permiten 3 solicitudes por correo electrónico cada 7 días.");
        }

        if (nuevaSolicitud.getPresupuesto() != null && nuevaSolicitud.getPresupuesto() < 100) {
            throw new IllegalArgumentException("El presupuesto mínimo es de $100 USD");
        }

        nuevaSolicitud.setFechaCreacion(ahora);
        SolicitudContacto guardada = solicitudRepository.save(nuevaSolicitud);

        synchronized (historialIp) {
            historialIp.addLast(ahora);
        }
        return guardada;
    }

    // Valida que un texto libre no contenga código malicioso (XSS, expresiones SpEL/EL, SQLi) ni caracteres de control
    private String validarTextoSeguro(String valor, String nombreCampo, int maxLen) {
        if (valor == null || valor.trim().isEmpty()) {
            throw new IllegalArgumentException("El campo " + nombreCampo + " es obligatorio.");
        }
        String limpio = valor.trim().replaceAll("[\\p{Cntrl}&&[^\r\n\t]]", "");
        if (limpio.length() > maxLen) {
            throw new IllegalArgumentException("El campo " + nombreCampo + " supera el máximo de " + maxLen + " caracteres.");
        }
        if (PATRON_INYECCION.matcher(limpio).find()) {
            throw new IllegalArgumentException("El campo " + nombreCampo + " contiene caracteres o patrones no permitidos por seguridad.");
        }
        return limpio;
    }

    // Valida la lista blanca de servicios o el campo libre "Otro: ..." con caracteres estrictamente permitidos
    private String validarServicioInteres(String servicio) {
        if (servicio == null || servicio.trim().isEmpty()) {
            throw new IllegalArgumentException("Selecciona un servicio o especifica uno en 'Otro'.");
        }
        String limpio = servicio.trim();
        if (SERVICIOS_VALIDOS.contains(limpio)) {
            return limpio;
        }
        if (limpio.startsWith("Otro:")) {
            String detalle = limpio.substring(5).trim();
            if (detalle.length() < 2 || detalle.length() > 80) {
                throw new IllegalArgumentException("En 'Otro', escribe entre 2 y 80 caracteres.");
            }
            if (!PATRON_OTRO_SEGURO.matcher(detalle).matches() || PATRON_INYECCION.matcher(detalle).find()) {
                throw new IllegalArgumentException("El campo 'Otro' solo permite letras, números y signos básicos (sin código ni símbolos peligrosos).");
            }
            return "Otro: " + detalle;
        }
        throw new IllegalArgumentException("Servicio seleccionado no válido.");
    }

    // Método que pasa cualquier texto por la "licuadora" criptográfica SHA-256 de
    // Java 21
    private String generarHashSHA256(String texto) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] bytesHash = md.digest(texto.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(bytesHash);
        } catch (Exception e) {
            throw new RuntimeException("Error al encriptar clave");
        }
    }

    // Validación compartida por Admin y RoliCode Studio: SHA-256 + bloqueo 15 min tras 3 fallos
    public void validarAccesoPrivado(String claveIngresada) {
        if (bloqueadoHasta != null && LocalDateTime.now().isBefore(bloqueadoHasta)) {
            throw new IllegalStateException(
                    "Sistema bloqueado temporalmente por seguridad (15 min). Intenta más tarde.");
        }

        String claveLimpia = (claveIngresada != null) ? claveIngresada.trim() : "";
        String hashIngresado = generarHashSHA256(claveLimpia);

        if (!HASH_ADMIN_SECRETO.equals(hashIngresado)) {
            intentosFallidos++;
            if (intentosFallidos >= 3) {
                bloqueadoHasta = LocalDateTime.now().plusMinutes(15);
                intentosFallidos = 0;
                throw new IllegalArgumentException("3 intentos fallidos. Acceso bloqueado por 15 minutos.");
            }
            throw new IllegalArgumentException("Clave incorrecta. Intentos restantes: " + (3 - intentosFallidos));
        }

        intentosFallidos = 0;
        bloqueadoHasta = null;
    }

    // Método blindado por Uriel: Consultar solicitudes en SQL exigiendo Hash
    // SHA-256 + Bloqueo de 15 min tras 3 fallos
    public List<SolicitudContacto> obtenerSolicitudes(String claveIngresada) {
        validarAccesoPrivado(claveIngresada);
        return solicitudRepository.findAll();
    }

    /*
     * Cumplimiento Legal (Derechos ARCO / GDPR): Baja de correo electrónico
     * y borrado de datos
     */
    @Transactional
    public long darDeBajaCorreo(String email) {
        long encontrados = solicitudRepository.countByEmailIgnoreCase(email);
        if (encontrados == 0) {
            throw new IllegalArgumentException("No se encontraron registros con el correo: " + email);
        }
        solicitudRepository.deleteByEmailIgnoreCase(email);
        return encontrados;
    }
}
