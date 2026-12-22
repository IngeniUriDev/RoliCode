package com.portafolio.web.quiz.service;

import com.portafolio.web.quiz.dto.QuizDtos.BloqueLecturaDto;
import com.portafolio.web.quiz.dto.QuizDtos.PreguntaBloqueDto;
import java.util.List;
import org.springframework.stereotype.Service;

/**
 * Documentación resumida y estructurada en bloques de lectura con verificación activa.
 * Cada bloque incluye una pregunta principal y una pregunta alterna (para reintentar tras repasar).
 * Se distribuye en /api/trivia/sync para que la app Android pueda actualizarla bajo demanda.
 */
@Service
public class LecturaService {

    private final List<BloqueLecturaDto> bloques = construirBloques();

    public List<BloqueLecturaDto> listarBloques() {
        return bloques;
    }

    private List<BloqueLecturaDto> construirBloques() {
        return List.of(
                // ===================== MÓDULO 1: JAVA CORE & POO =====================
                new BloqueLecturaDto(
                        "LEC-JAVA-1", "MOD-JAVA", "1. Java Core & POO", "POO", 1,
                        "Los 4 Pilares y el poder de las Interfaces",
                        "La Programación Orientada a Objetos organiza el código en piezas con responsabilidades claras usando 4 pilares: Abstracción (exponer solo lo esencial), Encapsulamiento (proteger datos privados con reglas), Herencia (extender una clase) y Polimorfismo (una misma interfaz ejecutándose distinto según el objeto real). En proyectos modernos de Java se prefiere Composición + Interfaces sobre herencias largas para poder cambiar piezas sin romper el sistema.",
                        "Se usa en absolutamente todo tu backend: tus Services dependen de interfaces (como Repository o Strategy) para que el código sea fácil de probar y extender.",
                        "public interface Notificador {\n  void enviar(String msg);\n}\nNotificador n = new EmailNotificador(); // Polimorfismo\nn.enviar(\"Bienvenido\");",
                        new PreguntaBloqueDto(
                                "Según el bloque leído, ¿por qué se prefieren Interfaces + Composición sobre herencias largas?",
                                List.of(
                                        "Permiten cambiar implementaciones y probar código sin romper el sistema",
                                        "Porque Java eliminó la palabra clave extends en la versión 21",
                                        "Porque las interfaces guardan atributos privados mutables en memoria",
                                        "Para evitar escribir constructores en las entidades JPA"
                                ),
                                0,
                                "Desacoplar mediante interfaces y composición evita jerarquías rígidas y facilita cambiar piezas o probar con mocks."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: Si una variable de tipo 'Notificador' ejecuta el código de 'EmailNotificador' en tiempo de ejecución, ¿qué pilar estás aplicando?",
                                List.of(
                                        "Encapsulamiento estricto",
                                        "Polimorfismo",
                                        "Serialización binaria",
                                        "Sobrecarga estática"
                                ),
                                1,
                                "El polimorfismo permite tratar distintas implementaciones bajo un mismo contrato y que cada una ejecute su propia lógica."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-JAVA-2", "MOD-JAVA", "1. Java Core & POO", "JAVA_CORE", 2,
                        "Lambdas (->), Streams, Optional y Java record",
                        "Java moderno simplifica el manejo de datos con 4 herramientas clave: 'record' crea DTOs inmutables en 1 línea; 'Optional<T>' representa un valor que puede existir o estar vacío (evitando NullPointerException); los 'Streams' filtran y transforman colecciones de forma perezosa (lazy, solo corren al invocar .toList() o .count()); y las Lambdas ('x -> ...') son funciones cortas para describir esa transformación.",
                        "Se usan en la capa Service y DTOs cada vez que transformas entidades de base de datos a JSON limpio o buscas un registro que podría no existir.",
                        "public record UsuarioDto(Long id, String nombre) {}\nvar activos = usuarios.stream()\n    .filter(u -> u.activo())\n    .map(u -> new UsuarioDto(u.id(), u.nombre()))\n    .toList();",
                        new PreguntaBloqueDto(
                                "¿Qué ocurre si escribes .stream().filter(...).map(...) pero olvidas poner .toList() al final?",
                                List.of(
                                        "Modifica la lista original automáticamente",
                                        "No se ejecuta nada porque los Streams son perezosos (lazy)",
                                        "Lanza NullPointerException en tiempo de ejecución",
                                        "Convierte la lista en un record inmutable"
                                ),
                                1,
                                "Sin una operación terminal (.toList, .count, .forEach), el Stream solo arma la receta y nunca procesa elementos."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: ¿Para qué caso práctico fue pensado un Java 'record' según el bloque?",
                                List.of(
                                        "Para crear entidades @Entity mutables de Hibernate",
                                        "Para reemplazar las interfaces Repository de Spring",
                                        "Para crear DTOs inmutables en una línea sin código repetitivo",
                                        "Para abrir conexiones directas a PostgreSQL"
                                ),
                                2,
                                "Un record es final e inmutable, perfecto para DTOs y Value Objects, aunque no sirve como @Entity JPA."
                        )
                ),

                // ===================== MÓDULO 2: SPRING & SPRING BOOT =====================
                new BloqueLecturaDto(
                        "LEC-SPR-1", "MOD-SPRING", "2. Spring & Spring Boot", "SPRING_BOOT", 1,
                        "IoC, Inyección de Dependencias y Beans Singleton",
                        "Spring Boot funciona como un contenedor (IoC: Inversión de Control) que crea y conecta tus clases anotadas con @RestController, @Service y @Repository. En lugar de hacer 'new Servicio()' a mano, recibes tus dependencias por constructor (Inyección de Dependencias). Por defecto cada bean es un Singleton (1 sola instancia compartida por todos los usuarios), por eso tus @Service nunca deben guardar datos mutables de un usuario en atributos de clase.",
                        "Es la base de toda tu arquitectura Spring Boot: conecta Controller -> Service -> Repository y te permite inyectar mocks en pruebas unitarias sin arrancar el servidor.",
                        "@Service\npublic class PedidoService {\n  private final PedidoRepository repo;\n  public PedidoService(PedidoRepository repo) { this.repo = repo; }\n}",
                        new PreguntaBloqueDto(
                                "¿Por qué NO debes guardar datos de la sesión de un usuario en un atributo de instancia de un @Service?",
                                List.of(
                                        "Porque los @Service no admiten atributos privados",
                                        "Porque por defecto un @Service es Singleton compartido entre todos los hilos",
                                        "Porque Spring borra el servicio después de cada petición HTTP",
                                        "Porque el compilador prohíbe usar variables dentro de un @Service"
                                ),
                                1,
                                "Al haber una sola instancia compartida de @Service, guardar datos de un usuario en un campo mezclaría información entre clientes."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: ¿Cuál es la forma recomendada de recibir dependencias en un @Service de Spring?",
                                List.of(
                                        "Creándolas con 'new' dentro de cada método",
                                        "Guardándolas en variables globales static",
                                        "Inyectándolas por el constructor con campos final",
                                        "Leyéndolas desde un archivo XML en cada petición"
                                ),
                                2,
                                "La inyección por constructor con campos final garantiza inmutabilidad, hace explícitas las dependencias y facilita pruebas unitarias."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-SPR-2", "MOD-SPRING", "2. Spring & Spring Boot", "SPRING_BOOT", 2,
                        "@Transactional y el Proxy AOP de Spring",
                        "La anotación @Transactional garantiza que varias operaciones SQL se ejecuten como una unidad 'todo o nada': si ocurre una RuntimeException, Spring hace ROLLBACK automático. Internamente Spring envuelve tu bean en un Proxy (un intermediario) que abre la transacción cuando alguien llama al método desde fuera. Ojo: si un método llama a otro método @Transactional dentro de la MISMA clase con 'this.otroMetodo()', salta el Proxy y la transacción NO se aplica.",
                        "Se usa en operaciones críticas como registrar una venta (descontar stock + guardar venta) o actualizar tablas relacionadas en Supabase.",
                        "@Transactional\npublic Venta registrarVenta(Long id, int cant) {\n  // Si falla guardar la venta, también revierte el descuento de stock\n}",
                        new PreguntaBloqueDto(
                                "¿Qué ocurre si un método sin @Transactional llama a this.guardar() (con @Transactional) dentro de la misma clase?",
                                List.of(
                                        "Se abre una transacción nueva normalmente",
                                        "Spring lanza StackOverflowError al arrancar",
                                        "@Transactional NO se aplica porque la llamada interna salta el Proxy AOP",
                                        "Se ejecuta automáticamente en otro hilo"
                                ),
                                2,
                                "Las auto-invocaciones (this.metodo()) dentro de la misma clase saltan el Proxy AOP de Spring, por lo que @Transactional no se dispara."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: Por defecto, ¿qué hace @Transactional si ocurre una RuntimeException a mitad de un guardado SQL?",
                                List.of(
                                        "Hace ROLLBACK automático deshaciendo los cambios previos",
                                        "Hace COMMIT parcial de lo que sí alcanzó a guardarse",
                                        "Reinicia el servidor Tomcat embebido",
                                        "Ignora la excepción y devuelve HTTP 200"
                                ),
                                0,
                                "Por defecto @Transactional hace ROLLBACK automático ante RuntimeException y Error, garantizando atomicidad 'todo o nada'."
                        )
                ),

                // ===================== MÓDULO 3: JPA & HIBERNATE =====================
                new BloqueLecturaDto(
                        "LEC-JPA-1", "MOD-JPA", "3. JPA & Hibernate", "JPA", 1,
                        "Entidades @Entity, EnumType.STRING y Repositorios",
                        "JPA (implementado por Hibernate) traduce tus clases Java (@Entity) a tablas SQL sin escribir SQL repetitivo. Toda entidad necesita un @Id y un constructor sin argumentos (puede ser protected) para que Hibernate pueda crear objetos al leer filas de la BD. Al guardar enums siempre usa @Enumerated(EnumType.STRING) en vez de números (ORDINAL), para que tu BD siga legible y segura si mañana agregas o reordenas valores.",
                        "Es la capa de persistencia que conecta tus clases Java con PostgreSQL en Supabase y H2 en local.",
                        "@Entity\npublic class TriviaPregunta {\n  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)\n  private Long id;\n  @Enumerated(EnumType.STRING)\n  private CategoriaQuiz categoria;\n  protected TriviaPregunta() {}\n}",
                        new PreguntaBloqueDto(
                                "¿Por qué se recomienda @Enumerated(EnumType.STRING) en lugar de EnumType.ORDINAL?",
                                List.of(
                                        "Porque ORDINAL guarda números y reordenar el enum corrompe los datos existentes",
                                        "Porque PostgreSQL no soporta columnas de tipo entero",
                                        "Porque STRING impide hacer búsquedas WHERE",
                                        "Porque ORDINAL solo funciona en bases de datos H2"
                                ),
                                0,
                                "Guardar el nombre del enum como texto (EnumType.STRING) evita corrupción de datos si mañana cambias el orden de los valores en Java."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: ¿Por qué Hibernate exige un constructor sin argumentos en toda clase @Entity?",
                                List.of(
                                        "Para que los controllers puedan convertir la clase a HTML",
                                        "Para instanciar entidades por reflexión y proxies al leer filas SQL",
                                        "Porque Java no permite constructores con parámetros en clases públicas",
                                        "Para desactivar las claves foráneas automáticamente"
                                ),
                                1,
                                "Hibernate crea la instancia de la entidad mediante reflexión usando el constructor sin argumentos antes de llenar sus campos."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-JPA-2", "MOD-JPA", "3. JPA & Hibernate", "JPA", 2,
                        "FetchType LAZY vs EAGER y el problema N+1",
                        "Cuando una entidad tiene relación con otra (ej. @ManyToOne), FetchType.EAGER trae todos los datos relacionados de inmediato, mientras FetchType.LAZY los carga solo si tu código realmente los pide. En un ejemplo cotidiano: EAGER es un mesero que te trae entrada, plato fuerte, postre y café de golpe aunque solo pediste agua; LAZY solo te trae el postre si luego lo pides (ahorra memoria y consultas SQL). Nota: LAZY sirve para rendimiento de datos, NO para frenar bots (para bots se usa Rate Limiting 429 o WAF). Si recorres relaciones LAZY en un ciclo ocurre el problema N+1 (1 query + N extras), que se resuelve con JOIN FETCH.",
                        "Es una de las optimizaciones más preguntadas en entrevistas Java Mid/Senior y evita cuellos de botella en PostgreSQL.",
                        "@Query(\"SELECT f FROM TriviaFallo f JOIN FETCH f.pregunta WHERE f.dominada = false\")\nList<TriviaFallo> findPendientesConPregunta();",
                        new PreguntaBloqueDto(
                                "¿Cómo se resuelve habitualmente el problema N+1 en Spring Data JPA?",
                                List.of(
                                        "Cambiando todas las relaciones del proyecto a FetchType.EAGER",
                                        "Usando JOIN FETCH en JPQL o @EntityGraph para traerlo en una sola consulta",
                                        "Borrando los índices de las tablas relacionadas",
                                        "Activando ddl-auto=create-drop en producción"
                                ),
                                1,
                                "JOIN FETCH (o @EntityGraph) trae los padres y sus datos relacionados en 1 sola consulta SQL, eliminando las N consultas extra."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: ¿Qué es el problema N+1 en Hibernate?",
                                List.of(
                                        "Tener más de una columna como llave primaria",
                                        "Insertar un registro duplicado en una tabla",
                                        "Ejecutar 1 consulta para N padres y luego N consultas extra por sus hijos",
                                        "Usar más de un @Repository en el mismo proyecto"
                                ),
                                2,
                                "El problema N+1 ocurre cuando Hibernate lanza 1 query para traer N padres y luego N queries separadas para cada relación hija."
                        )
                ),

                // ===================== MÓDULO 4: JUNIT 5 & MOCKITO =====================
                new BloqueLecturaDto(
                        "LEC-TST-1", "MOD-TESTING", "4. JUnit 5 & Mockito", "TESTING", 1,
                        "Pruebas Unitarias rápidas con @Mock, @InjectMocks y AAA",
                        "Una prueba unitaria verifica una sola clase (por ejemplo tu QuizService) en milisegundos sin arrancar Tomcat ni conectarse a Supabase. Con @ExtendWith(MockitoExtension.class), @Mock crea dobles simulados de tus repositorios y @InjectMocks instancia tu servicio real inyectándole esos mocks. Cada test se organiza en 3 pasos claros (AAA): Arrange (preparar when/thenReturn), Act (llamar al método) y Assert (validar resultado y verify).",
                        "Te permite refactorizar con confianza y es obligatorio en casi cualquier equipo profesional y pipeline de CI/CD.",
                        "@ExtendWith(MockitoExtension.class)\nclass QuizServiceTest {\n  @Mock TriviaPreguntaRepository repo;\n  @InjectMocks QuizService service;\n  // Arrange: when(repo.findById(1L)).thenReturn(Optional.of(p));\n}",
                        new PreguntaBloqueDto(
                                "En Mockito, ¿qué diferencia hay entre @Mock y @InjectMocks?",
                                List.of(
                                        "@Mock levanta la base de datos real y @InjectMocks simula el controller",
                                        "@Mock simula una dependencia; @InjectMocks crea la clase real e inyecta los mocks",
                                        "Ambas anotaciones requieren @SpringBootTest obligatoriamente",
                                        "@InjectMocks solo sirve para interfaces sin implementación"
                                ),
                                1,
                                "@Mock crea un colaborador falso y @InjectMocks instancia la clase real bajo prueba inyectándole esos mocks."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: ¿Qué significan las siglas del patrón AAA al escribir un test unitario?",
                                List.of(
                                        "Auth, Access, Audit",
                                        "Async, Await, Apply",
                                        "Arrange (preparar), Act (ejecutar), Assert (verificar)",
                                        "Array, Abstract, Annotation"
                                ),
                                2,
                                "El patrón AAA divide cada prueba en Arrange (preparar), Act (ejecutar la acción) y Assert (verificar el resultado)."
                        )
                ),

                // ===================== MÓDULO 5: SQL & POSTGRESQL =====================
                new BloqueLecturaDto(
                        "LEC-SQL-1", "MOD-SQL", "5. SQL & PostgreSQL", "SQL", 1,
                        "JOINs, Orden Lógico (WHERE vs HAVING) e Índices B-Tree",
                        "En SQL, INNER JOIN devuelve solo filas que coinciden en ambas tablas, mientras LEFT JOIN conserva todas las filas de la izquierda (poniendo NULL si no hay coincidencia a la derecha). El orden lógico de evaluación es: FROM/JOIN -> WHERE (filtra filas) -> GROUP BY (agrupa) -> HAVING (filtra grupos ya agregados) -> SELECT -> ORDER BY. Los índices B-Tree aceleran las lecturas de O(n) a O(log n), pero añaden costo al hacer INSERT/UPDATE/DELETE.",
                        "Fundamental para consultas reales, reportes, optimización con EXPLAIN ANALYZE y entrevistas técnicas de backend.",
                        "SELECT categoria, COUNT(*) FROM productos\nWHERE activo = true\nGROUP BY categoria\nHAVING COUNT(*) > 5;",
                        new PreguntaBloqueDto(
                                "¿Qué diferencia existe entre WHERE y HAVING en una consulta con GROUP BY?",
                                List.of(
                                        "WHERE filtra filas antes de agrupar; HAVING filtra grupos después de agregar",
                                        "HAVING se ejecuta antes que FROM para acelerar la lectura",
                                        "Son sinónimos exactos y pueden intercambiarse en cualquier query",
                                        "WHERE solo funciona con números y HAVING solo con texto"
                                ),
                                0,
                                "WHERE filtra filas individuales antes de agrupar; HAVING filtra grupos completos después de aplicar COUNT, SUM o AVG."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: ¿Por qué NO conviene crear índices en todas las columnas de una tabla SQL?",
                                List.of(
                                        "Porque PostgreSQL desactiva las consultas SELECT con ORDER BY",
                                        "Porque aceleran lecturas, pero encarecen cada escritura (INSERT/UPDATE/DELETE) y ocupan espacio",
                                        "Porque los índices impiden usar LEFT JOIN",
                                        "Porque cada tabla solo admite 1 índice en SQL estándar"
                                ),
                                1,
                                "Los índices aceleran las lecturas (SELECT), pero cada INSERT/UPDATE/DELETE debe actualizar el árbol B-Tree y consume disco/RAM."
                        )
                ),

                // ===================== MÓDULO 6: APACHE KAFKA & MICROSERVICIOS =====================
                new BloqueLecturaDto(
                        "LEC-KFK-1", "MOD-KAFKA", "6. Kafka & Microservicios", "KAFKA", 1,
                        "Topics, Particiones, Keys, Consumer Groups e Idempotencia",
                        "Apache Kafka es una plataforma de eventos asíncronos. Un Topic se divide en Particiones ordenadas; la clave (Key) del mensaje decide la partición para garantizar que todos los eventos de un mismo pedido lleguen en orden. Dentro de un Consumer Group, cada partición la lee máximo 1 consumidor a la vez. Como Kafka suele entregar 'al menos una vez' (at-least-once), los consumidores deben ser idempotentes (no cobrar doble si un evento llega repetido) y enviar errores persistentes a una Dead Letter Topic (DLT).",
                        "Se usa en sistemas con picos de tráfico o múltiples microservicios que reaccionan a un mismo evento (ej. al crear un pedido: notificar, facturar y actualizar analítica).",
                        "kafkaTemplate.send(\"pedidos\", pedidoId, eventoPedido);\n// Misma key (pedidoId) -> misma partición -> orden garantizado",
                        new PreguntaBloqueDto(
                                "Si un Topic tiene 4 particiones y un mismo Consumer Group tiene 6 consumidores, ¿qué ocurre?",
                                List.of(
                                        "Los 6 consumidores procesan las 4 particiones en paralelo sin problema",
                                        "Kafka crea 2 particiones nuevas automáticamente",
                                        "4 consumidores leen 1 partición cada uno y 2 quedan inactivos (idle)",
                                        "El Consumer Group falla y se apaga"
                                ),
                                2,
                                "En un mismo Consumer Group cada partición se asigna máximo a 1 consumidor, así que con 4 particiones y 6 consumidores sobran 2 en espera."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: ¿Para qué sirve una Dead Letter Topic (DLT) en Spring Kafka?",
                                List.of(
                                        "Para aislar mensajes que fallaron tras reintentos sin bloquear el resto de la partición",
                                        "Para borrar los offsets de todos los consumidores cada noche",
                                        "Para cifrar las claves de los mensajes con AES-256",
                                        "Para reemplazar la base de datos relacional"
                                ),
                                0,
                                "La Dead Letter Topic (DLT) aparta mensajes que fallaron tras reintentos ('poison pills') para no bloquear la lectura de los demás eventos."
                        )
                ),

                // ===================== MÓDULO 7: SEGURIDAD & API RESTFUL =====================
                new BloqueLecturaDto(
                        "LEC-SEC-1", "MOD-SEGURIDAD", "7. Seguridad & API RESTful", "SEGURIDAD", 1,
                        "BCrypt + Salt, JWT, 401 vs 403 y Diseño RESTful",
                        "Las contraseñas jamás se guardan en texto plano ni con SHA-256/MD5 (demasiado rápidos): se usa BCrypt o Argon2 porque son lentos a propósito e incluyen un Salt único por contraseña. En JWT (header.payload.signature), el payload solo está en Base64URL (legible por cualquiera); la firma garantiza que nadie lo alteró, NO confidencialidad. En APIs RESTful: 401 es falta de autenticación (quién eres), 403 es falta de permisos (qué puedes hacer), 201 es recurso creado, 204 borrado sin cuerpo, y @RestControllerAdvice centraliza errores JSON sin filtrar stack traces.",
                        "Indispensable en cualquier API de producción expuesta a internet y en entrevistas de seguridad OWASP y diseño REST.",
                        "PasswordEncoder encoder = new BCryptPasswordEncoder(12);\nString hash = encoder.encode(passwordPlana); // Irreversible + Salt único",
                        new PreguntaBloqueDto(
                                "En un JWT estándar (header.payload.signature), ¿el payload está cifrado?",
                                List.of(
                                        "Sí, nadie puede leerlo sin la clave secreta del servidor",
                                        "No, está en Base64URL y cualquiera puede leerlo; la firma solo garantiza integridad",
                                        "Sí, viaja protegido con BCrypt",
                                        "El payload nunca viaja dentro del token"
                                ),
                                1,
                                "El payload de un JWT solo está codificado en Base64URL (cualquiera puede leerlo); la firma únicamente garantiza que nadie lo alteró."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: Si un usuario tiene sesión válida con rol USER e intenta acceder a un endpoint de ADMIN, ¿qué código HTTP corresponde?",
                                List.of(
                                        "201 Created",
                                        "401 Unauthorized",
                                        "403 Forbidden",
                                        "502 Bad Gateway"
                                ),
                                2,
                                "401 significa que no estás autenticado (falta identidad); 403 significa que sí estás autenticado pero tu rol no tiene permiso para ese recurso."
                        )
                ),

                // ===================== MÓDULO 8: LOS 23 PATRONES DE DISEÑO (GoF) =====================
                new BloqueLecturaDto(
                        "LEC-PAT-1", "MOD-PATRONES", "8. Los 23 Patrones GoF", "PATRONES", 1,
                        "Los 5 Patrones Creacionales (Cómo crear objetos)",
                        "Los 5 patrones creacionales resuelven cómo instanciar objetos de forma limpia y flexible:\n1) Singleton: 1 única instancia compartida (ej. el presidente de un país / beans de Spring).\n2) Factory Method: un método decide qué subclase crear (ej. pizzería que según tu orden hornea Pepperoni o Vegetariana).\n3) Abstract Factory: crea familias completas compatibles (ej. tienda que vende Silla + Mesa + Sofá todos estilo Moderno).\n4) Builder: construye paso a paso objetos con muchos campos (ej. armar tu hamburguesa por ingredientes).\n5) Prototype: clona un objeto existente en vez de crearlo de cero (ej. fotocopiar un contrato prellenado y solo cambiar el nombre).",
                        "Se usan diario en Java y Spring: Beans Singleton, QuizStrategyFactory (Factory Method), TriviaPregunta.builder() (Builder) y clonación de plantillas (Prototype).",
                        "// Builder en RoliCodeQuiz:\nTriviaPregunta p = TriviaPregunta.builder().codigo(\"POO-001\").build();\n// Factory Method:\nModoQuizStrategy s = strategyFactory.obtener(ModoQuiz.ENTREVISTA);",
                        new PreguntaBloqueDto(
                                "¿Qué patrón creacional usarías para crear una FAMILIA completa de componentes compatibles (ej. Botón + Menú + Modal todos en tema Oscuro)?",
                                List.of(
                                        "Singleton",
                                        "Abstract Factory",
                                        "Prototype",
                                        "Builder"
                                ),
                                1,
                                "Abstract Factory crea familias de productos relacionados que deben combinar entre sí, a diferencia de Factory Method que crea un solo tipo de producto."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: Si tienes un objeto costoso ya configurado y prefieres clonarlo para solo cambiar 1 dato (como fotocopiar un formulario), ¿qué patrón creacional es?",
                                List.of(
                                        "Prototype",
                                        "Singleton",
                                        "Factory Method",
                                        "Abstract Factory"
                                ),
                                0,
                                "Prototype crea nuevos objetos copiando una instancia prototipo existente en lugar de construirlos desde cero."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-PAT-2", "MOD-PATRONES", "8. Los 23 Patrones GoF", "PATRONES", 2,
                        "Los 7 Patrones Estructurales (Cómo conectar piezas)",
                        "Los 7 patrones estructurales organizan clases y objetos en estructuras mayores:\n1) Adapter: traduce una interfaz incompatible a otra (ej. adaptador de enchufe europeo a americano).\n2) Bridge: separa abstracción de implementación para que crezcan independientes (ej. control remoto separado de la marca de TV).\n3) Composite: trata igual a un elemento individual y a un grupo en árbol (ej. archivos y carpetas).\n4) Decorator: añade capacidades envolviendo el objeto (ej. chamarra encima de tu playera / BufferedInputStream).\n5) Facade: fachada simple frente a un sistema complejo (ej. botón 'Modo Cine' que prende TV, audio y baja luces).\n6) Flyweight: comparte datos repetidos para ahorrar RAM (ej. 10,000 árboles compartiendo 1 textura en un videojuego).\n7) Proxy: intermediario que controla acceso o añade lógica (ej. tarjeta de débito / @Transactional de Spring).",
                        "Están por todo el ecosistema Java: java.io usa Decorator, Spring AOP usa Proxy, los servicios orquestadores actúan como Facade y las integraciones con APIs externas usan Adapter.",
                        "// Decorator en java.io:\nInputStream in = new BufferedInputStream(new FileInputStream(\"a.txt\"));\n// Proxy en Spring: @Transactional intercepta la llamada al servicio",
                        new PreguntaBloqueDto(
                                "¿Qué patrón estructural explica mejor un 'adaptador de enchufe europeo a americano' para conectar una librería externa incompatible con tu sistema?",
                                List.of(
                                        "Flyweight",
                                        "Composite",
                                        "Adapter",
                                        "Bridge"
                                ),
                                2,
                                "Adapter convierte la interfaz de una clase externa en otra que tu sistema espera, sin modificar la librería original."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: ¿Qué patrón estructural oculta la complejidad de 5 microservicios o subsistemas detrás de una sola interfaz simple (como el botón 'Modo Cine')?",
                                List.of(
                                        "Decorator",
                                        "Facade",
                                        "Flyweight",
                                        "Composite"
                                ),
                                1,
                                "Facade proporciona una puerta de entrada unificada y sencilla a un conjunto complejo de subsistemas."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-PAT-3", "MOD-PATRONES", "8. Los 23 Patrones GoF", "PATRONES", 3,
                        "Los 11 Patrones de Comportamiento (Cómo colaboran)",
                        "Los 11 patrones de comportamiento coordinan comunicación y responsabilidades:\n1) Chain of Responsibility: cadena de filtros que pasan una solicitud (ej. filtros de Spring Security / soporte Nivel 1->2->3).\n2) Command: encapsula una acción como objeto para encolar o deshacer (ej. comanda de restaurante / Undo-Redo).\n3) Iterator: recorre colecciones sin exponer su estructura interna (ej. 'Siguiente canción').\n4) Mediator: centraliza comunicación entre muchos objetos (ej. torre de control de aeropuerto).\n5) Memento: guarda/restaura instantáneas de estado (ej. 'Save Game' o Ctrl+Z).\n6) Observer: notifica automáticamente a suscriptores (ej. campanita de YouTube / eventos Kafka).\n7) State: cambia el comportamiento según el estado interno (ej. pedido PENDIENTE vs ENVIADO).\n8) Strategy: intercambia algoritmos en runtime (ej. Google Maps Auto/A pie).\n9) Template Method: receta fija con pasos variables en subclases (ej. JdbcTemplate).\n10) Visitor: añade operaciones nuevas a objetos sin tocar sus clases (ej. inspector fiscal).\n11) Interpreter: evalúa una gramática o expresiones (ej. calculadora '5+3*2' o Spring SpEL).",
                        "Spring los usa por todas partes: SecurityFilterChain (Chain of Responsibility), ApplicationEvent/Kafka (Observer), JdbcTemplate (Template Method), SpEL (Interpreter) y tu ModoQuizStrategy (Strategy).",
                        "// Chain of Responsibility: SecurityFilterChain (JWT -> Roles -> Controller)\n// Observer: eventPublisher.publishEvent(new PedidoCreadoEvent(id));",
                        new PreguntaBloqueDto(
                                "¿Qué patrón de comportamiento describe la cadena de filtros de Spring Security (donde cada filtro valida algo y pasa la petición al siguiente)?",
                                List.of(
                                        "Memento",
                                        "Flyweight",
                                        "Chain of Responsibility",
                                        "Visitor"
                                ),
                                2,
                                "Chain of Responsibility encadena manejadores para que cada uno procese o delegue la petición al siguiente."
                        ),
                        new PreguntaBloqueDto(
                                "Repaso: Si necesitas guardar un punto de restauración para hacer Ctrl+Z (como un 'Save Game') sin romper el encapsulamiento, ¿qué patrón de comportamiento aplicas?",
                                List.of(
                                        "Mediator",
                                        "Iterator",
                                        "Observer",
                                        "Memento"
                                ),
                                3,
                                "Memento captura y restaura instantáneas del estado interno de un objeto sin exponer sus detalles privados."
                        )
                )
        );
    }
}
