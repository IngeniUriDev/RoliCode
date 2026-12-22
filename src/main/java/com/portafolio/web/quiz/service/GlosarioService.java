package com.portafolio.web.quiz.service;

import com.portafolio.web.quiz.dto.QuizDtos.CrearSugerenciaGlosarioRequest;
import com.portafolio.web.quiz.dto.QuizDtos.SugerenciaGlosarioDto;
import com.portafolio.web.quiz.dto.QuizDtos.TerminoGlosarioDto;
import com.portafolio.web.quiz.model.CategoriaQuiz;
import com.portafolio.web.quiz.model.TriviaGlosarioItem;
import com.portafolio.web.quiz.repository.TriviaGlosarioRepository;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Servicio del Glosario Técnico, Diccionario colaborativo (sugerencias aprobables)
 * y modo "Repaso ligero antes de entrevista".
 */
@Service
public class GlosarioService {

    private final List<TerminoGlosarioDto> catalogoBase = construirCatalogo();
    private final TriviaGlosarioRepository glosarioRepository;

    public GlosarioService(TriviaGlosarioRepository glosarioRepository) {
        this.glosarioRepository = glosarioRepository;
    }

    @Transactional(readOnly = true)
    public List<TerminoGlosarioDto> listarGlosario(CategoriaQuiz categoria, String busqueda) {
        String filtro = (busqueda == null) ? "" : busqueda.trim().toLowerCase(Locale.ROOT);
        return obtenerCatalogoCompleto().stream()
                .filter(t -> categoria == null || t.categoria() == categoria)
                .filter(t -> filtro.isEmpty()
                        || t.termino().toLowerCase(Locale.ROOT).contains(filtro)
                        || t.resumenSencillo().toLowerCase(Locale.ROOT).contains(filtro)
                        || (t.analogia() != null && t.analogia().toLowerCase(Locale.ROOT).contains(filtro))
                        || t.categoriaTitulo().toLowerCase(Locale.ROOT).contains(filtro))
                .toList();
    }

    /**
     * Selecciona conceptos del glosario balanceados por las categorías que saldrán en el simulacro.
     */
    @Transactional(readOnly = true)
    public List<TerminoGlosarioDto> obtenerRepasoLigero(List<CategoriaQuiz> categorias, int limite) {
        int max = Math.max(1, Math.min(limite, 15));
        List<TerminoGlosarioDto> todos = obtenerCatalogoCompleto();
        List<TerminoGlosarioDto> candidatos = (categorias == null || categorias.isEmpty())
                ? todos
                : todos.stream().filter(t -> categorias.contains(t.categoria())).toList();

        Map<CategoriaQuiz, List<TerminoGlosarioDto>> porCategoria = new LinkedHashMap<>();
        for (TerminoGlosarioDto item : candidatos) {
            porCategoria.computeIfAbsent(item.categoria(), k -> new ArrayList<>()).add(item);
        }
        porCategoria.values().forEach(Collections::shuffle);

        List<CategoriaQuiz> orden = new ArrayList<>(porCategoria.keySet());
        List<TerminoGlosarioDto> seleccion = new ArrayList<>(max);
        int ronda = 0;
        boolean agrego;
        do {
            agrego = false;
            for (CategoriaQuiz cat : orden) {
                List<TerminoGlosarioDto> lista = porCategoria.get(cat);
                if (lista != null && ronda < lista.size() && seleccion.size() < max) {
                    seleccion.add(lista.get(ronda));
                    agrego = true;
                }
            }
            ronda++;
        } while (agrego && seleccion.size() < max);

        return seleccion;
    }

    @Transactional(readOnly = true)
    public List<SugerenciaGlosarioDto> listarSugerenciasPendientes() {
        return glosarioRepository.findByAprobadoFalseOrderByFechaCreacionDesc()
                .stream()
                .map(SugerenciaGlosarioDto::desdeEntidad)
                .toList();
    }

    @Transactional
    public SugerenciaGlosarioDto crearSugerencia(CrearSugerenciaGlosarioRequest request) {
        TriviaGlosarioItem entidad = new TriviaGlosarioItem(
                request.categoria(),
                request.termino().trim(),
                request.resumenSencillo().trim(),
                normalizarOpcional(request.analogia()),
                normalizarOpcional(request.ejemploCodigo()),
                normalizarOpcional(request.fraseEntrevista())
        );
        return SugerenciaGlosarioDto.desdeEntidad(glosarioRepository.save(entidad));
    }

    @Transactional
    public SugerenciaGlosarioDto aprobarSugerencia(Long id) {
        TriviaGlosarioItem item = glosarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sugerencia no encontrada"));
        item.aprobar();
        return SugerenciaGlosarioDto.desdeEntidad(glosarioRepository.save(item));
    }

    @Transactional
    public void descartarSugerencia(Long id) {
        if (!glosarioRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Sugerencia no encontrada");
        }
        glosarioRepository.deleteById(id);
    }

    private List<TerminoGlosarioDto> obtenerCatalogoCompleto() {
        List<TerminoGlosarioDto> aprobados = glosarioRepository.findByAprobadoTrueOrderByFechaCreacionDesc()
                .stream()
                .map(db -> new TerminoGlosarioDto(
                        "USR-" + db.getId(),
                        db.getCategoria(),
                        db.getCategoria().getTitulo(),
                        db.getTermino(),
                        db.getResumenSencillo(),
                        db.getAnalogia() != null ? db.getAnalogia() : "Término agregado a tu diccionario personal.",
                        db.getEjemploCodigo() != null ? db.getEjemploCodigo() : "// Sin ejemplo de código",
                        db.getFraseEntrevista() != null ? db.getFraseEntrevista() : db.getResumenSencillo()
                ))
                .toList();

        if (aprobados.isEmpty()) {
            return catalogoBase;
        }
        List<TerminoGlosarioDto> combinado = new ArrayList<>(aprobados.size() + catalogoBase.size());
        combinado.addAll(aprobados);
        combinado.addAll(catalogoBase);
        return combinado;
    }

    private String normalizarOpcional(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.trim();
    }

    private TerminoGlosarioDto item(
            String id,
            CategoriaQuiz cat,
            String termino,
            String resumen,
            String analogia,
            String codigo,
            String frase) {
        return new TerminoGlosarioDto(id, cat, cat.getTitulo(), termino, resumen, analogia, codigo, frase);
    }

    private List<TerminoGlosarioDto> construirCatalogo() {
        return List.of(
                // --- POO & SOLID ---
                item("G-POO-1", CategoriaQuiz.POO, "Polimorfismo",
                        "Capacidad de tratar distintos objetos bajo una misma interfaz y que cada uno responda a su manera en tiempo de ejecución.",
                        "Un control remoto universal tiene un botón 'Encender': sirve igual para la TV, el aire o la bocina, pero cada aparato hace algo distinto.",
                        "Notificador n = new EmailNotificador();\nn.enviar(\"Hola\"); // ejecuta la versión de Email",
                        "Permite desacoplar el código cliente de las implementaciones concretas y facilita extender funcionalidades sin usar if/else."),

                item("G-POO-2", CategoriaQuiz.POO, "Principios SOLID (LSP y DIP)",
                        "Reglas para escribir código mantenible: cada clase tiene una sola responsabilidad (SRP), abierta a extensión y cerrada a modificación (OCP), subclases sustituibles (LSP), interfaces pequeñas (ISP) y depender de abstracciones (DIP).",
                        "Un enchufe eléctrico estándar (abstracción): no soldas el refrigerador a los cables de la pared, usas una clavija intercambiable.",
                        "public class QuizService {\n  private final TriviaPreguntaRepository repo; // interfaz, no clase concreta\n}",
                        "Aplico DIP inyectando interfaces por constructor y OCP usando Strategy + Factory para agregar comportamientos nuevos sin romper código existente."),

                item("G-POO-3", CategoriaQuiz.POO, "equals() y hashCode()",
                        "equals() compara si dos objetos son lógicamente iguales; hashCode() devuelve un número entero usado por HashMap/HashSet para ubicar el objeto rápido.",
                        "hashCode() es el número de pasillo en una biblioteca y equals() es leer el título exacto del libro para confirmar que es el correcto.",
                        "// Contrato obligatorio:\n// Si a.equals(b) == true -> a.hashCode() == b.hashCode()",
                        "Si sobrescribes equals() debes sobrescribir hashCode() para evitar que los objetos 'desaparezcan' dentro de un HashMap o HashSet."),

                item("G-POO-4", CategoriaQuiz.POO, "Los 4 Pilares de la POO",
                        "Abstracción (ocultar complejidad exponiendo solo lo esencial), Encapsulamiento (proteger datos privados con reglas), Herencia (extender clases) y Polimorfismo (misma interfaz, múltiples comportamientos).",
                        "Un auto: el volante y pedales son Abstracción, el motor bajo llave es Encapsulamiento, un Taxi que extiende Auto es Herencia, y acelerar distinto en gasolina vs eléctrico es Polimorfismo.",
                        "public abstract class Vehiculo { abstract void mover(); }\npublic class AutoElectrico extends Vehiculo { void mover() { /* ... */ } }",
                        "Domino los 4 pilares y priorizo Encapsulamiento real (proteger invariantes) y Composición + Polimorfismo sobre jerarquías rígidas de herencia."),

                item("G-POO-5", CategoriaQuiz.POO, "Sobrecarga (Overloading) vs Sobrescritura (Overriding)",
                        "Sobrecarga: mismo nombre de método en la MISMA clase con distintos parámetros (tiempo de compilación). Sobrescritura: redefinir un método heredado con la misma firma usando @Override (tiempo de ejecución).",
                        "Sobrecarga es una cafetera con 2 botones: preparar(chico) y preparar(grande, conLeche). Sobrescritura es cambiar la receta interna del café en una sucursal especial.",
                        "int sumar(int a, int b) { ... }          // Sobrecarga\nint sumar(int a, int b, int c) { ... }   // Sobrecarga\n@Override public String toString() { ... } // Sobrescritura",
                        "Sobrecarga es polimorfismo en compilación (misma clase, distinta firma) y sobrescritura es polimorfismo en ejecución (herencia/interfaz)."),

                // --- JAVA CORE ---
                item("G-JAVA-1", CategoriaQuiz.JAVA_CORE, "String Pool vs new String()",
                        "Java reutiliza literales de texto idénticos en una zona de memoria llamada String Pool para ahorrar RAM. Usar 'new String()' fuerza crear un objeto aparte en el Heap.",
                        "Compartir una misma receta impresa en la cocina (Pool) vs fotocopiarla cada vez que alguien la pide (new String).",
                        "String a = \"Java\";\nString b = \"Java\"; // a == b es true\nString c = new String(\"Java\"); // a == c es false, a.equals(c) es true",
                        "Siempre comparo Strings con .equals() porque '==' compara referencias de memoria, no contenido."),

                item("G-JAVA-2", CategoriaQuiz.JAVA_CORE, "Java record & Optional",
                        "record crea clases inmutables en una línea ideales para DTOs. Optional evita NullPointerException haciendo explícito que un valor puede no existir.",
                        "Optional es una caja cerrada que te obliga a preguntar '¿hay algo adentro?' antes de usar el contenido.",
                        "public record UsuarioDto(Long id, String nombre) {}\nString nombre = opt.orElseGet(() -> buscarPorDefecto());",
                        "Uso records para DTOs inmutables (no como @Entity JPA) y Optional.orElseGet() para evitar evaluaciones innecesarias."),

                item("G-JAVA-3", CategoriaQuiz.JAVA_CORE, "Streams (Lazy) y Virtual Threads",
                        "Los Streams procesan colecciones de forma declarativa y perezosa (solo corren al llegar a toList/count). Virtual Threads (Java 21) permiten miles de tareas de I/O ligeras.",
                        "Un Stream es una línea de ensamblaje apagada hasta que presionas el botón final de arranque (operación terminal).",
                        "var nombres = lista.stream()\n    .filter(u -> u.activo())\n    .map(Usuario::nombre)\n    .toList(); // aquí se ejecuta",
                        "Los Streams hacen el código legible y lazy; los Virtual Threads brillan en cargas I/O-bound como APIs REST y consultas a BD."),

                // --- SPRING & BOOT ---
                item("G-SPR-1", CategoriaQuiz.SPRING_BOOT, "IoC, DI y Scope Singleton",
                        "Spring crea y conecta tus objetos (Beans) por ti (Inversión de Control) e inyecta dependencias por constructor. Por defecto cada @Service/@Controller es un Singleton compartido por todos los hilos.",
                        "En vez de cocinar y cosechar tus ingredientes, le pides al chef (Spring) que te entregue los ingredientes listos en tu estación.",
                        "@Service\npublic class PedidoService {\n  private final PedidoRepo repo;\n  public PedidoService(PedidoRepo repo) { this.repo = repo; }\n}",
                        "Prefiero inyección por constructor con campos final para inmutabilidad y tests fáciles, y mantengo mis @Service sin estado mutable."),

                item("G-SPR-2", CategoriaQuiz.SPRING_BOOT, "@Transactional y el Proxy AOP",
                        "Envuelve tus operaciones de BD en una transacción 'todo o nada'. Funciona mediante un Proxy que intercepta llamadas externas al bean (no funciona si llamas this.metodoB() dentro de la misma clase).",
                        "Un guardia en la puerta del edificio: si entras desde la calle te registra (abre transacción), pero si caminas de una oficina a otra adentro, no pasas por la puerta.",
                        "@Transactional(readOnly = true)\npublic List<Producto> listar() { return repo.findAll(); }",
                        "Por defecto hace rollback solo en RuntimeException; uso readOnly=true en lecturas y evito self-invocation para no saltar el proxy."),

                item("G-SPR-3", CategoriaQuiz.SPRING_BOOT, "Auto-Configuración (@SpringBootApplication)",
                        "Spring Boot inspecciona las librerías en tu pom.xml y configura beans automáticamente usando anotaciones @Conditional (como @ConditionalOnMissingBean).",
                        "Como conectar un mouse USB: el sistema detecta el driver y lo configura solo, pero si instalas uno propio respeta el tuyo.",
                        "// Si agregas postgresql + data-jpa en pom.xml,\n// Spring autoconfigura HikariCP + Hibernate automáticamente.",
                        "La auto-configuración elimina boilerplate mediante @ConditionalOnClass y @ConditionalOnMissingBean, permitiendo sobrescribir cualquier bean."),

                // --- JPA & HIBERNATE ---
                item("G-JPA-1", CategoriaQuiz.JPA, "FetchType.LAZY vs EAGER y Problema N+1",
                        "LAZY carga datos relacionados solo si tu código los pide (ahorra memoria y consultas SQL); EAGER los trae siempre aunque no los uses. Nota: LAZY es para rendimiento de datos, NO para frenar bots (para bots se usa Rate Limiting 429 o WAF). El problema N+1 ocurre al cargar relaciones LAZY dentro de un bucle.",
                        "EAGER es un mesero que te trae entrada, plato fuerte, postre y café de golpe aunque solo pediste agua. LAZY solo te trae el postre si después lo pides.",
                        "@Query(\"SELECT f FROM TriviaFallo f JOIN FETCH f.pregunta WHERE f.dominada = false\")\nList<TriviaFallo> findPendientes();",
                        "Configuro @ManyToOne como FetchType.LAZY para no traer tablas enteras sin necesidad y resuelvo el N+1 con JOIN FETCH o @EntityGraph."),

                item("G-JPA-2", CategoriaQuiz.JPA, "@Enumerated(EnumType.STRING) y Constructor JPA",
                        "EnumType.STRING guarda el nombre legible del enum en SQL en lugar de un número (ORDINAL). JPA exige un constructor sin argumentos (puede ser protected) para instanciar entidades.",
                        "Guardar 'JUNIOR' en la libreta en vez de '0': si mañana agregas un nivel nuevo al inicio, '0' ya no significa lo mismo.",
                        "@Enumerated(EnumType.STRING)\nprivate DificultadQuiz dificultad;\nprotected TriviaPregunta() {}",
                        "Siempre uso EnumType.STRING para evitar corrupción de datos al reordenar enums y dejo el constructor vacío como protected."),

                item("G-JPA-3", CategoriaQuiz.JPA, "ddl-auto vs Flyway / Liquibase",
                        "ddl-auto=update es cómodo en desarrollo porque crea/actualiza tablas solo, pero en producción crítica se usan migraciones versionadas con Flyway o Liquibase + ddl-auto=validate.",
                        "Flyway es como Git para tu base de datos: cada cambio SQL queda numerado (V1__, V2__) y es reproducible en cualquier entorno.",
                        "# Desarrollo: spring.jpa.hibernate.ddl-auto=update\n# Producción pro: spring.jpa.hibernate.ddl-auto=validate + Flyway",
                        "En producción prefiero migraciones SQL versionadas con Flyway/Liquibase y ddl-auto=validate para evitar alteraciones accidentales."),

                // --- JUNIT 5 & MOCKITO ---
                item("G-TST-1", CategoriaQuiz.TESTING, "@Mock vs @InjectMocks (Patrón AAA)",
                        "@Mock crea un doble simulado de una dependencia (como un Repository); @InjectMocks crea el servicio real y le inyecta esos mocks. Cada test sigue Arrange -> Act -> Assert.",
                        "Probar el tablero de un avión en un simulador (@Mock de los motores) sin tener que despegar un avión real.",
                        "@Mock TriviaPreguntaRepository repo;\n@InjectMocks QuizService service;\nwhen(repo.findById(1L)).thenReturn(Optional.of(p));",
                        "Escribo tests unitarios rápidos con @ExtendWith(MockitoExtension.class) sin levantar Spring ni base de datos."),

                item("G-TST-2", CategoriaQuiz.TESTING, "verify(), ArgumentCaptor y eq()",
                        "verify() comprueba que un método del mock fue llamado (o nunca llamado). ArgumentCaptor captura el objeto exacto pasado al mock. Si usas matchers como anyString(), todos los args deben usar matcher (eq()).",
                        "verify() revisa las cámaras de seguridad para confirmar que el mensajero sí entregó el paquete exactamente 1 vez.",
                        "verify(repo, times(1)).save(captor.capture());\nassertEquals(\"dev-1\", captor.getValue().getDispositivoId());",
                        "Uso when() para stubbing, verify() para interacciones críticas y ArgumentCaptor para validar el estado exacto guardado."),

                item("G-TST-3", CategoriaQuiz.TESTING, "@WebMvcTest vs @SpringBootTest",
                        "@WebMvcTest levanta solo la capa web (Controller, JSON, @Valid, códigos HTTP) mockeando los servicios. @SpringBootTest levanta toda la aplicación completa.",
                        "Probar solo el volante y las luces (@WebMvcTest) en 1 segundo vs encender todo el coche y sacarlo a carretera (@SpringBootTest).",
                        "@WebMvcTest(QuizController.class)\nclass QuizControllerTest { @Autowired MockMvc mockMvc; }",
                        "Sigo la pirámide de testing: mayoría de tests unitarios con Mockito, slice tests con @WebMvcTest/@DataJpaTest y pocos @SpringBootTest."),

                // --- APACHE KAFKA ---
                item("G-KFK-1", CategoriaQuiz.KAFKA, "Topics, Particiones y Clave (Key)",
                        "Un Topic es un canal de eventos dividido en Particiones ordenadas. La Key decide a qué partición va el mensaje (hash(key) % N), garantizando orden para una misma entidad.",
                        "Un supermercado (Topic) con 4 cajas (Particiones): si todos los pedidos del Cliente 99 pasan por la Caja 2 (Key=99), siempre salen en orden.",
                        "kafkaTemplate.send(\"pedidos\", pedidoId, eventoPedido);",
                        "Kafka garantiza orden estricto dentro de cada partición, no global; uso el ID de negocio como Key cuando el orden importa."),

                item("G-KFK-2", CategoriaQuiz.KAFKA, "Consumer Groups y Paralelismo",
                        "Un Consumer Group reparte las particiones de un topic entre sus instancias: máximo 1 consumidor por partición dentro del mismo grupo. Dos grupos distintos leen todos los eventos independientemente.",
                        "4 carriles de peaje (particiones) con 6 cajeros (consumidores): 4 trabajan y 2 quedan esperando; nunca dos cajeros cobran el mismo carril.",
                        "@KafkaListener(topics = \"pedidos\", groupId = \"facturacion-service\")",
                        "El paralelismo máximo de un Consumer Group es igual al número de particiones; para broadcast a otro microservicio uso otro group.id."),

                item("G-KFK-3", CategoriaQuiz.KAFKA, "Idempotencia, acks=all y Dead Letter Topic (DLT)",
                        "acks=all asegura durabilidad en todas las réplicas sincronizadas. Un consumidor idempotente evita procesar dos veces un evento repetido. Una DLT aparta mensajes que siempre fallan para no trabar la fila.",
                        "Si una carta viene con dirección ilegible (poison pill), el cartero la pasa a 'cartas devueltas' (DLT) para seguir entregando las demás.",
                        "// Guardar eventId con restricción UNIQUE en BD\n// garantiza que reintentos no dupliquen el pago.",
                        "Ante entrega at-least-once diseño consumidores idempotentes y configuro reintentos con Dead Letter Topic para aislar poison pills."),

                // --- PATRONES DE DISEÑO ---
                item("G-PAT-1", CategoriaQuiz.PATRONES, "Singleton y Builder (Creacionales)",
                        "Singleton garantiza una única instancia compartida (Spring lo hace por ti en sus beans). Builder construye paso a paso objetos con muchos campos sin constructores confusos.",
                        "Builder es armar una hamburguesa eligiendo ingredientes por nombre (.queso().tocino().build()) en vez de decir 'sí, no, sí, no, sí'.",
                        "TriviaPregunta p = TriviaPregunta.builder()\n    .codigo(\"POO-001\").dificultad(JUNIOR).build();",
                        "Delego Singleton al contenedor IoC de Spring y uso Builder para crear objetos complejos inmutables con validaciones claras."),

                item("G-PAT-2", CategoriaQuiz.PATRONES, "Strategy y Factory Method",
                        "Strategy encapsula algoritmos intercambiables bajo una interfaz. Factory Method decide qué implementación concreta entregar sin llenar tu código de if/else.",
                        "Google Maps (Strategy): el destino es el mismo, pero puedes cambiar entre estrategia 'Auto', 'A pie' o 'Transporte público'.",
                        "ModoQuizStrategy s = strategyFactory.obtener(ModoQuiz.ENTREVISTA);\nreturn s.seleccionarPreguntas(solicitud);",
                        "En RoliCodeQuiz combiné Strategy + Factory con inyección de Spring (List<Strategy>) cumpliendo el principio Open/Closed."),

                item("G-PAT-3", CategoriaQuiz.PATRONES, "Proxy y Decorator (Estructurales)",
                        "Proxy intercepta llamadas a un objeto para añadir control transversal (Spring usa Proxy para @Transactional y seguridad). Decorator envuelve un objeto para sumarle capacidades dinámicamente.",
                        "Decorator es ponerte una chamarra encima de la playera (sigues siendo tú, pero ahora abrigado); Proxy es tu asistente o tarjeta de débito filtrando tus accesos.",
                        "InputStream in = new BufferedInputStream(new FileInputStream(\"a.txt\")); // Decorator",
                        "Conozco cómo Spring usa Proxy dinámicos (JDK/CGLIB) para AOP y cómo java.io aplica Decorator en sus streams."),

                item("G-PAT-4", CategoriaQuiz.PATRONES, "Abstract Factory y Prototype (Creacionales)",
                        "Abstract Factory crea familias completas de objetos compatibles entre sí. Prototype crea nuevos objetos clonando una instancia ya configurada en vez de construirla desde cero.",
                        "Abstract Factory es una tienda donde eliges 'Estilo Moderno' y te da Silla + Mesa + Sofá que combinan. Prototype es fotocopiar un contrato prellenado para solo cambiar el nombre.",
                        "// Prototype: plantillaBase.clonarConNombre(\"Cliente B\");\n// Abstract Factory: themeFactory.crearBoton() + themeFactory.crearModal();",
                        "Uso Abstract Factory para garantizar coherencia entre familias de objetos y Prototype cuando clonar una configuración pesada es más limpio que reconstruirla."),

                item("G-PAT-5", CategoriaQuiz.PATRONES, "Adapter, Bridge y Facade (Estructurales)",
                        "Adapter traduce una interfaz externa incompatible a la tuya. Bridge separa abstracción de implementación para que evolucionen independientes. Facade ofrece una puerta simple que oculta un subsistema complejo.",
                        "Adapter = adaptador de enchufe europeo a americano. Bridge = control remoto separado de la marca de TV. Facade = botón 'Modo Cine' que enciende TV, bocinas y baja luces de una vez.",
                        "// Adapter: class StripeAdapter implements PasarelaPago { ... }\n// Facade: checkoutFacade.completarCompra(pedido); // coordina pago+stock+envío",
                        "Uso Adapter para aislar librerías o APIs de terceros y Facade para simplificar flujos que coordinan varios servicios internos."),

                item("G-PAT-6", CategoriaQuiz.PATRONES, "Composite y Flyweight (Estructurales)",
                        "Composite permite tratar igual a un elemento individual y a una colección en árbol. Flyweight comparte datos repetidos inmutables entre miles de objetos para ahorrar memoria RAM.",
                        "Composite = carpetas y archivos en tu PC (a ambos les pides su tamaño igual). Flyweight = en un videojuego con 10,000 árboles, todos comparten la misma textura pesada y solo cambia su posición.",
                        "// Java usa Flyweight en Integer.valueOf(-128..127) y en el String Pool.",
                        "Composite brilla en menús/categorías jerárquicas y Flyweight optimiza memoria cuando existen miles de objetos con estado intrínseco repetido."),

                item("G-PAT-7", CategoriaQuiz.PATRONES, "Chain of Responsibility, Command y Mediator (Comportamiento)",
                        "Chain of Responsibility pasa una solicitud por una cadena de manejadores. Command encapsula una acción como objeto (cola/Undo). Mediator centraliza la comunicación entre muchos componentes.",
                        "Chain = soporte técnico Nivel 1->2->3 (o Spring SecurityFilterChain). Command = comanda escrita en cocina (permite deshacer). Mediator = torre de control coordinando aviones.",
                        "// Spring Security encadena filtros (JWT -> Auth -> Roles -> Controller).",
                        "Entiendo cómo Spring Security aplica Chain of Responsibility y uso Command cuando necesito historial de acciones o Undo/Redo."),

                item("G-PAT-8", CategoriaQuiz.PATRONES, "Observer, State y Memento (Comportamiento)",
                        "Observer notifica automáticamente a múltiples suscriptores cuando ocurre un evento. State cambia el comportamiento de un objeto según su estado actual. Memento guarda y restaura instantáneas de estado.",
                        "Observer = campanita de YouTube (o eventos Kafka). State = un pedido PENDIENTE se cancela, pero ENVIADO ya no. Memento = punto de guardado 'Save Game' o Ctrl+Z.",
                        "applicationEventPublisher.publishEvent(new VentaCreadaEvent(ventaId)); // Observer",
                        "Aplico Observer/eventos para desacoplar reacciones, State para máquinas de estados sin if/else gigantes y Memento para checkpoints o Undo."),

                item("G-PAT-9", CategoriaQuiz.PATRONES, "Template Method, Iterator, Visitor e Interpreter (Comportamiento)",
                        "Template Method fija el esqueleto de un algoritmo dejando pasos variables a subclases. Iterator recorre colecciones sin exponer su estructura. Visitor añade operaciones sin tocar las clases. Interpreter evalúa una gramática.",
                        "Template Method = receta fija de bebida caliente (hervir agua -> [té o café] -> servir). Iterator = 'Siguiente canción'. Visitor = inspector fiscal visitando negocios. Interpreter = calculadora '5+3*2'.",
                        "// Spring usa Template Method en JdbcTemplate / RestTemplate\n// e Interpreter en Spring Expression Language (SpEL).",
                        "Reconozco cómo Spring usa Template Method (JdbcTemplate), Iterator (Java Collections) e Interpreter (SpEL) en el día a día."),

                // --- SQL & CONSULTAS ---
                item("G-SQL-1", CategoriaQuiz.SQL, "INNER vs LEFT JOIN y WHERE vs HAVING",
                        "LEFT JOIN conserva todas las filas de la tabla izquierda aunque no tengan pareja en la derecha. WHERE filtra filas antes de agrupar; HAVING filtra grupos después de GROUP BY.",
                        "WHERE saca manzanas podridas antes de empacarlas en cajas; HAVING descarta cajas completas que pesen menos de 5 kg.",
                        "SELECT cat, COUNT(*) FROM prod\nWHERE activo = true\nGROUP BY cat HAVING COUNT(*) > 5;",
                        "Recuerdo el orden lógico FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY, y pongo filtros de tabla derecha en el ON del LEFT JOIN."),

                item("G-SQL-2", CategoriaQuiz.SQL, "Índices B-Tree y EXPLAIN ANALYZE",
                        "Un índice acelera búsquedas (WHERE/JOIN/ORDER BY) pasando de escaneo completo O(n) a O(log n), pero añade costo en INSERT/UPDATE/DELETE y disco.",
                        "El índice al final de un libro de 800 páginas: encuentras 'BCrypt' en 2 segundos en vez de leer página por página.",
                        "CREATE INDEX idx_pedidos_cliente_fecha ON pedidos(cliente_id, fecha);\nEXPLAIN ANALYZE SELECT * FROM pedidos WHERE cliente_id = 42;",
                        "Creo índices selectivos basados en queries reales y verifico con EXPLAIN ANALYZE que el optimizador evite Seq Scans innecesarios."),

                item("G-SQL-3", CategoriaQuiz.SQL, "Propiedades ACID y Window Functions",
                        "ACID (Atomicity, Consistency, Isolation, Durability) garantiza integridad transaccional. Las Window Functions (ROW_NUMBER, RANK) calculan rankings por partición sin colapsar filas.",
                        "ROW_NUMBER() te pone una medalla de lugar (1°, 2°, 3°) dentro de tu departamento sin borrar tu nombre ni tu salario de la tabla.",
                        "SELECT nombre, dept, salario,\n  ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salario DESC) AS pos\nFROM empleados;",
                        "Con ACID garantizo consistencia en operaciones críticas y con CTEs + Window Functions resuelvo consultas analíticas tipo Top-N por grupo."),

                // --- SEGURIDAD, HASH & AUTH ---
                item("G-SEC-1", CategoriaQuiz.SEGURIDAD, "BCrypt + Salt vs SHA-256 / MD5",
                        "Hashing es irreversible (no se puede desencriptar). Para contraseñas se usa BCrypt o Argon2 porque son lentos a propósito e incluyen un Salt aleatorio único que bloquea Rainbow Tables y fuerza bruta.",
                        "SHA-256 es una cerradura que un ladrón prueba 10 mil millones de veces por segundo; BCrypt obliga a esperar en cada intento y cambia el molde en cada puerta (Salt).",
                        "PasswordEncoder encoder = new BCryptPasswordEncoder(12);\nString hash = encoder.encode(passwordPlana);\nboolean ok = encoder.matches(passwordPlana, hash);",
                        "Nunca guardo contraseñas en texto plano ni con SHA-256/MD5; uso BCryptPasswordEncoder o Argon2 porque aportan salt único y factor de costo."),

                item("G-SEC-2", CategoriaQuiz.SEGURIDAD, "JWT: Firma vs Cifrado",
                        "Un JWT tiene 3 partes: header.payload.signature. El payload está en Base64URL (cualquiera puede leerlo); la firma garantiza que nadie lo alteró. Sirve para autenticación stateless.",
                        "Un gafete plastificado con holograma oficial: cualquiera puede leer tu nombre (payload), pero nadie puede cambiar 'Invitado' por 'Admin' sin romper el holograma (firma).",
                        "// NUNCA pongas passwords ni tarjetas en el payload del JWT.\n// Usa Access Token corto (15 min) + Refresh Token seguro.",
                        "En JWT el payload no está cifrado sino firmado; mantengo tokens cortos, sin datos sensibles y protejo contra XSS usando cookies HttpOnly cuando aplica."),

                item("G-SEC-3", CategoriaQuiz.SEGURIDAD, "401 vs 403, SQL Injection y CORS",
                        "401 = no estás autenticado; 403 = estás autenticado pero no tienes permisos. SQL Injection se evita con parámetros enlazados (PreparedStatement). CORS es la regla del navegador para orígenes distintos.",
                        "401 es llegar sin boleto al concierto; 403 es tener boleto general e intentar entrar al camerino VIP.",
                        "// Bien (JPA parametrizado): findByEmail(String email)\n// Mal: \"SELECT * FROM users WHERE email='\" + email + \"'\"",
                        "Diferencio 401 (identidad) de 403 (permisos), uso siempre consultas parametrizadas y configuro CORS explícito sin comodines con credenciales."),

                // --- REST, MICROSERVICIOS & DEVOPS ---
                item("G-API-1", CategoriaQuiz.ARQUITECTURA_API, "Idempotencia HTTP (PUT vs PATCH vs POST)",
                        "Un método idempotente produce el mismo estado final aunque se envíe 1 o 10 veces (GET, PUT, DELETE). POST crea nuevos recursos cada vez; PUT reemplaza completo y PATCH actualiza parcial.",
                        "Presionar el botón de 'Piso 5' en un elevador es idempotente (PUT): apretarlo 5 veces te lleva igual al piso 5. Pedir 'otro café' (POST) te trae 5 cafés.",
                        "PUT   /api/usuarios/10  -> reemplaza todo el usuario\nPATCH /api/usuarios/10  -> cambia solo el teléfono",
                        "Diseño endpoints respetando semántica e idempotencia HTTP, y uso Idempotency-Key en POST críticos como pagos."),

                item("G-API-2", CategoriaQuiz.ARQUITECTURA_API, "Circuit Breaker y Cache-Aside (Redis)",
                        "Circuit Breaker (Resilience4j) corta llamadas a un servicio caído para evitar fallos en cascada (CLOSED -> OPEN -> HALF_OPEN). Cache-Aside busca primero en Redis y solo si falta va a BD.",
                        "El interruptor térmico de tu casa: si un aparato hace corto, baja la pastilla para que no se queme toda la instalación eléctrica.",
                        "@Cacheable(value = \"productos\", key = \"#id\")\npublic Producto obtener(Long id) { return repo.findById(id).orElseThrow(); }",
                        "Protejo integraciones externas con timeouts + Circuit Breaker y acelero lecturas frecuentes con Cache-Aside en Redis con TTL claro."),

                item("G-API-3", CategoriaQuiz.ARQUITECTURA_API, "Dockerfile Multi-Stage y Git Rebase vs Merge",
                        "Docker Multi-Stage compila el .jar con Maven+JDK en una etapa y lo copia a una imagen ligera solo con JRE. git merge une ramas con commit de unión; git rebase crea historial lineal (nunca en ramas compartidas).",
                        "Multi-Stage es construir un mueble en el taller con sierras y taladros, pero a tu casa solo te llevas el mueble terminado sin toda la herramienta.",
                        "FROM maven:3.9-eclipse-temurin-21 AS build\n...\nFROM eclipse-temurin:21-jre-alpine\nCOPY --from=build /app/target/*.jar app.jar",
                        "Uso Docker multi-stage para imágenes pequeñas y seguras, y evito hacer git rebase en ramas públicas compartidas."),

                item("G-API-4", CategoriaQuiz.ARQUITECTURA_API, "Códigos de Estado y Error HTTP (2xx, 4xx, 5xx)",
                        "2xx = éxito (200 OK, 201 Created, 204 No Content). 4xx = error del cliente (400 Bad Request, 401 No autenticado, 403 Sin permisos, 404 No encontrado, 409 Conflicto, 429 Rate limit). 5xx = error de servidor (500, 502 Bad Gateway, 503 Unavailable, 504 Timeout).",
                        "4xx significa 'revisa tu pedido antes de volverlo a mandar'; 5xx significa 'se nos quemó algo en la cocina, intenta de nuevo en un momento'.",
                        "return ResponseEntity.status(HttpStatus.CREATED).body(nuevoRecurso);\nreturn ResponseEntity.noContent().build(); // 204 en DELETE",
                        "Devuelvo códigos HTTP semánticos precisos (como 201, 204, 409 y 429) y manejo errores globalmente con @RestControllerAdvice."),

                item("G-API-5", CategoriaQuiz.ARQUITECTURA_API, "API RESTful (Stateless, Recursos y @RestControllerAdvice)",
                        "Una API RESTful es stateless (sin sesión en servidor), nombra URLs con sustantivos en plural (/api/productos/{id}), usa verbos HTTP para la acción, @PathVariable para IDs, @RequestParam para filtros y @RestControllerAdvice para errores estándar.",
                        "La URL es la dirección de la casa (/api/productos/5) y el verbo HTTP dice qué hacer al llegar (GET leer, PUT reemplazar, DELETE borrar).",
                        "@GetMapping(\"/api/productos/{id}\") // @PathVariable\n@GetMapping(\"/api/productos\")      // ?categoria=java&page=0 (@RequestParam)",
                        "Diseño APIs RESTful stateless con sustantivos en plural, paginación y manejo centralizado de errores RFC 7807 (ProblemDetail) sin exponer stack traces."),

                // --- EXPLICARLO FÁCIL / HABILIDADES BLANDAS ---
                item("G-EXP-1", CategoriaQuiz.COMUNICACION, "Cómo explicar API REST y Caché a alguien no técnico",
                        "Usa la regla de 3 pasos en entrevista: (1) Analogía cotidiana de 1 frase, (2) Beneficio de negocio y (3) Ejemplo real de dónde lo usaste.",
                        "API REST = mesero entre el cliente y la cocina. Caché (Redis) = dejar las herramientas más usadas sobre tu escritorio para no bajar a la bodega.",
                        "// Fórmula en entrevista:\n// Analogía -> Impacto en negocio -> Caso real en mi proyecto",
                        "Explico una API como el mesero que protege la cocina y entrega pedidos claros, y la caché como tener a mano lo más consultado para responder al instante."),

                item("G-EXP-2", CategoriaQuiz.COMUNICACION, "Cómo explicar Kafka y Circuit Breaker a negocio",
                        "Traduce conceptos de arquitectura distribuida a continuidad operativa y velocidad para el usuario final.",
                        "Kafka = cafetería con tickets numerados (cobras rápido y preparan en paralelo). Circuit Breaker = pastilla térmica que aísla un fallo para no apagar toda la casa.",
                        "// Negocio entiende:\n// Menos espera en caja + cero caídas en cascada",
                        "Uso mensajería asíncrona para que el usuario no espere procesos pesados y Circuit Breaker para proteger el resto del sistema si un proveedor externo falla."),

                item("G-EXP-3", CategoriaQuiz.COMUNICACION, "Cómo explicar Hashing (BCrypt) e Índices SQL sin jerga",
                        "Conecta seguridad y rendimiento con objetos que cualquiera conoce de memoria.",
                        "BCrypt = licuadora de fruta (no puedes des-licuar la contraseña). Índice SQL = índice alfabético de un libro de 1,000 páginas.",
                        "// Seguridad: irreversible + salt único\n// Rendimiento: buscar en segundos, pero cuesta actualizar",
                        "Al explicar a perfiles no técnicos uso analogías claras que también muestran los límites o costos reales de cada decisión."),

                item("G-EXP-4", CategoriaQuiz.COMUNICACION, "Cómo explicar Interfaces, DI y Polimorfismo con ejemplos",
                        "Muestra por qué el código limpio ahorra dinero y tiempo cuando el negocio pide cambios.",
                        "Interfaz + DI = enchufe eléctrico estándar (cambias de aparato sin romper la pared). Polimorfismo = botón 'Encender' universal que cada aparato ejecuta distinto.",
                        "// Valor para el equipo:\n// Cambiar de pasarela de pago sin reescribir toda la app",
                        "Programar contra interfaces e inyectar dependencias funciona como un enchufe estándar: nos permite cambiar proveedores o probar con simuladores sin romper el resto del sistema."),

                // --- GUÍA DE SINTAXIS DIFÍCIL EN ESPAÑOL SIMPLE ---
                item("G-SYN-1", CategoriaQuiz.JAVA_CORE, "Guía de sintaxis: Lambdas (->) y Method Reference (::)",
                        "La flecha '->' significa 'toma este dato y haz esto'. El doble dos puntos '::' es un atajo cuando solo llamas a un método existente.",
                        "En vez de escribir una receta de 5 líneas para decir 'dame el nombre de cada usuario', escribes u -> u.getNombre() o simplemente Usuario::getNombre.",
                        "lista.stream()\n  .filter(p -> p.getPrecio() > 100) // 'para cada p, si precio > 100'\n  .map(Producto::getNombre)         // 'saca solo el nombre'\n  .toList();                        // 'guárdalo en lista'",
                        "Uso lambdas y method references con Streams para escribir transformaciones de colecciones más legibles y declarativas."),

                item("G-SYN-2", CategoriaQuiz.JAVA_CORE, "Guía de sintaxis: Generics (<T>) y Optional<T>",
                        "Los símbolos '<T>' indican qué tipo de dato cabe dentro de una caja (ej. List<Producto> solo acepta Productos). Optional<Producto> significa 'puede traer un Producto o venir vacío'.",
                        "List<Producto> es una caja etiquetada 'SOLO MANZANAS': el compilador te avisa si intentas meter una silla antes de ejecutar el programa.",
                        "Optional<Producto> opt = repo.findById(5L);\nProducto p = opt.orElseThrow(() -> new RuntimeException(\"No existe\"));",
                        "Los Generics dan seguridad de tipos en compilación y Optional hace explícita la posible ausencia de valor evitando NullPointerException."),

                item("G-SYN-3", CategoriaQuiz.SPRING_BOOT, "Guía de sintaxis: Anotaciones (@Service, @Transactional, @Mock)",
                        "Una anotación que empieza con '@' es una etiqueta adhesiva que le da instrucciones al framework (Spring, JPA o Mockito) sin que tú escribas código repetitivo.",
                        "Como pegar una etiqueta 'FRÁGIL' o 'URGENTE' en un paquete de mensajería: tú no manejas el camión, la etiqueta le dice al sistema cómo tratarlo.",
                        "@RestController // Atiende peticiones HTTP y devuelve JSON\n@Service        // Contiene reglas de negocio\n@Transactional  // Si algo falla, deshace todos los cambios SQL",
                        "Las anotaciones en Spring/JPA declaran comportamiento transversal (DI, rutas HTTP, transacciones) manteniendo limpia la lógica de negocio."),

                item("G-SYN-4", CategoriaQuiz.SQL, "Guía de sintaxis SQL: JOIN, GROUP BY, HAVING y OVER",
                        "JOIN une tablas por una columna común; GROUP BY agrupa filas iguales; HAVING filtra esos grupos; OVER(...) calcula rankings sin borrar filas.",
                        "Piensa en Excel: JOIN es BUSCARV, GROUP BY es una Tabla Dinámica, HAVING es filtrar la Tabla Dinámica y OVER es añadir una columna de 'Posición #1, #2, #3'.",
                        "SELECT dept, COUNT(*) FROM emp\nWHERE activo = true      -- filtra empleados\nGROUP BY dept            -- agrupa por depto\nHAVING COUNT(*) >= 3;    -- solo deptos con 3+",
                        "Domino el orden lógico de SQL (FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY) y Window Functions con OVER.")
        );
    }
}
