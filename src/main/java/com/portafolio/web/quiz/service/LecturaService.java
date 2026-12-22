package com.portafolio.web.quiz.service;

import com.portafolio.web.quiz.dto.QuizDtos.BloqueLecturaDto;
import com.portafolio.web.quiz.dto.QuizDtos.PreguntaBloqueDto;
import java.util.List;
import org.springframework.stereotype.Service;

/**
 * Documentación resumida organizada en 8 carpetas de tema con subtemas cortos y fáciles de leer.
 * Cada subtema separa ideas con saltos de línea para renderizarse en tarjetas limpias en móvil,
 * incluye ejemplo cotidiano + código y 2 preguntas (principal + alterna si el usuario falla).
 */
@Service
public class LecturaService {

    private final List<BloqueLecturaDto> bloques = construirBloques();

    public List<BloqueLecturaDto> listarBloques() {
        return bloques;
    }

    private List<BloqueLecturaDto> construirBloques() {
        return List.of(
                // ===================== CARPETA 1: JAVA CORE & POO =====================
                new BloqueLecturaDto(
                        "LEC-JAVA-1", "MOD-JAVA", "1. Java Core & POO", "POO", 1,
                        "Los 4 Pilares de la POO",
                        "La POO organiza el código en piezas con responsabilidades claras:\n"
                                + "• Abstracción: muestras solo lo esencial (el volante) y ocultas lo complejo (el motor).\n"
                                + "• Encapsulamiento: proteges datos privados ('private') con reglas antes de cambiarlos.\n"
                                + "• Herencia: una clase hija reutiliza o extiende una clase padre.\n"
                                + "• Polimorfismo: un mismo contrato (interfaz) se comporta distinto según el objeto real.",
                        "Ejemplo cotidiano: Un control remoto universal (interfaz) tiene el botón 'Encender'. Al presionarlo en una TV o en un aire acondicionado, cada uno hace algo distinto (Polimorfismo). En proyectos reales preferimos Interfaces + Composición sobre herencias largas para cambiar piezas sin romper nada.",
                        "public interface Notificador {\n  void enviar(String msg);\n}\nNotificador n = new EmailNotificador();\nn.enviar(\"Hola\"); // Polimorfismo en acción",
                        new PreguntaBloqueDto(
                                "¿Por qué en Java moderno se prefieren Interfaces + Composición sobre herencias largas?",
                                List.of(
                                        "Permiten cambiar piezas y probar código sin romper el resto del sistema",
                                        "Porque Java eliminó la palabra clave extends en la versión 21",
                                        "Porque las interfaces guardan atributos privados mutables en memoria",
                                        "Para evitar escribir constructores en las entidades JPA"
                                ),
                                0,
                                "Desacoplar mediante interfaces y composición evita jerarquías rígidas y facilita cambiar piezas o probar con mocks."
                        ),
                        new PreguntaBloqueDto(
                                "Si una variable de tipo 'Notificador' ejecuta el código de 'EmailNotificador' en runtime, ¿qué pilar aplicas?",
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
                        "Lambdas (->), Streams, Optional y record",
                        "Java moderno simplifica el manejo de datos con 4 herramientas esenciales:\n"
                                + "• record: crea DTOs inmutables en 1 sola línea (sin getters/setters repetitivos).\n"
                                + "• Optional<T>: caja que indica 'puede traer un dato o venir vacío', evitando NullPointerException.\n"
                                + "• Lambdas (->): función corta ('u -> u.activo()' significa 'toma cada u y revisa si está activo').\n"
                                + "• Streams: procesan listas en cadena, pero son lazy (solo corren al poner .toList() o .count()).",
                        "Ejemplo cotidiano: Un Stream es como una línea de ensamblaje apagada; puedes poner filtros y pasos, pero hasta que no presionas el botón final (.toList()), nada se mueve. Se usa diario al transformar entidades de BD a JSON.",
                        "public record UsuarioDto(Long id, String nombre) {}\nvar activos = usuarios.stream()\n    .filter(u -> u.activo())\n    .map(u -> new UsuarioDto(u.id(), u.nombre()))\n    .toList();",
                        new PreguntaBloqueDto(
                                "¿Qué ocurre si encadenas .stream().filter(...).map(...) pero olvidas .toList() al final?",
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
                                "¿Para qué caso práctico está pensado un Java 'record'?",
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

                // ===================== CARPETA 2: SPRING & SPRING BOOT =====================
                new BloqueLecturaDto(
                        "LEC-SPR-1", "MOD-SPRING", "2. Spring & Spring Boot", "SPRING_BOOT", 1,
                        "IoC, Inyección de Dependencias y Singleton",
                        "Spring Boot administra los objetos de tu aplicación (Beans) automáticamente:\n"
                                + "• IoC (Inversión de Control): Spring crea y conecta @RestController, @Service y @Repository por ti.\n"
                                + "• Inyección por constructor: recibes tus dependencias como parámetros 'final' en vez de hacer 'new'.\n"
                                + "• Scope Singleton: por defecto existe 1 sola instancia de cada @Service compartida por todos los usuarios.\n"
                                + "• Regla clave: nunca guardes datos de un usuario en un atributo de clase dentro de un @Service.",
                        "Ejemplo cotidiano: En vez de soldar una cafetera a los cables de la pared (hacer 'new'), usas un enchufe estándar (inyección por constructor). Así puedes cambiar la cafetera o conectar un simulador (Mock) en tus tests.",
                        "@Service\npublic class PedidoService {\n  private final PedidoRepository repo;\n  public PedidoService(PedidoRepository repo) { this.repo = repo; }\n}",
                        new PreguntaBloqueDto(
                                "¿Por qué NO debes guardar datos de la sesión de un usuario en un atributo de un @Service?",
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
                                "¿Cuál es la forma recomendada de recibir dependencias en un @Service de Spring?",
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
                        "@Transactional y el Proxy AOP",
                        "@Transactional asegura que varias operaciones SQL ocurran como una unidad 'todo o nada':\n"
                                + "• Rollback automático: si ocurre una RuntimeException, Spring deshace todos los cambios previos.\n"
                                + "• Cómo funciona por dentro: Spring envuelve tu clase en un Proxy (intermediario) que abre/cierra la transacción.\n"
                                + "• Trampa clásica: llamar 'this.otroMetodo()' dentro de la MISMA clase salta el Proxy y NO abre transacción.",
                        "Ejemplo cotidiano: El Proxy es como el guardia en la puerta del edificio: si entras desde afuera te registra (abre transacción), pero si caminas de una oficina a otra adentro (this.metodo()), nunca pasas por la puerta.",
                        "@Transactional\npublic Venta registrarVenta(Long id, int cant) {\n  // Descuenta stock y guarda venta: si falla algo, revierte ambos\n}",
                        new PreguntaBloqueDto(
                                "¿Qué ocurre si un método sin @Transactional llama a this.guardar() (con @Transactional) en la misma clase?",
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
                                "Por defecto, ¿qué hace @Transactional si ocurre una RuntimeException a mitad de un guardado SQL?",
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

                // ===================== CARPETA 3: JPA & HIBERNATE =====================
                new BloqueLecturaDto(
                        "LEC-JPA-1", "MOD-JPA", "3. JPA & Hibernate", "JPA", 1,
                        "Entidades @Entity y @Enumerated(STRING)",
                        "JPA (implementado por Hibernate) conecta tus clases Java con tablas SQL:\n"
                                + "• @Entity + @Id: convierte una clase Java en una tabla con llave primaria.\n"
                                + "• Constructor vacío (protected): obligatorio para que Hibernate cree objetos al leer filas SQL.\n"
                                + "• @Enumerated(EnumType.STRING): guarda el nombre del enum ('JUNIOR') en vez de un número (0).",
                        "Ejemplo cotidiano: Guardar 'JUNIOR' en tu libreta en vez de '0'. Si mañana insertas 'TRAINEE' al inicio de tu lista, el número '0' cambiaría de significado y corrompería tus datos viejos.",
                        "@Entity\npublic class TriviaPregunta {\n  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)\n  private Long id;\n  @Enumerated(EnumType.STRING)\n  private DificultadQuiz dificultad;\n  protected TriviaPregunta() {}\n}",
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
                                "¿Por qué Hibernate exige un constructor sin argumentos en toda clase @Entity?",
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
                        "FetchType LAZY vs EAGER y Problema N+1",
                        "Controla cuándo Hibernate trae los datos de tablas relacionadas:\n"
                                + "• EAGER: trae todo de inmediato aunque no lo vayas a usar (gasta RAM y SQL).\n"
                                + "• LAZY: trae la relación solo si tu código la pide explícitamente (buena práctica).\n"
                                + "• Problema N+1: ocurre si cargas N padres y en un ciclo pides su relación LAZY (1 query + N extras).\n"
                                + "• Solución: usar JOIN FETCH en @Query o @EntityGraph para traer todo en 1 sola consulta.",
                        "Ejemplo cotidiano: EAGER es un mesero que te trae entrada, plato fuerte, postre y café de golpe aunque solo pediste agua. LAZY solo te trae el postre si después lo pides. (Nota: LAZY es para rendimiento de datos, no para frenar bots; para bots se usa Rate Limiting 429).",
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
                                "¿Qué es el problema N+1 en Hibernate?",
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

                // ===================== CARPETA 4: JUNIT 5 & MOCKITO =====================
                new BloqueLecturaDto(
                        "LEC-TST-1", "MOD-TESTING", "4. JUnit 5 & Mockito", "TESTING", 1,
                        "Pruebas Unitarias: @Mock, @InjectMocks y Patrón AAA",
                        "Las pruebas unitarias validan tu lógica de negocio en milisegundos sin levantar Tomcat ni BD:\n"
                                + "• @ExtendWith(MockitoExtension.class): activa Mockito en JUnit 5 de forma ligera.\n"
                                + "• @Mock: crea un doble simulado de una dependencia (ej. un Repository).\n"
                                + "• @InjectMocks: crea la instancia REAL de tu servicio e inyecta los mocks adentro.\n"
                                + "• Patrón AAA: Arrange (preparar), Act (ejecutar método) y Assert (verificar resultado).",
                        "Ejemplo cotidiano: Probar el tablero de un avión en un simulador de vuelo (@Mock de motores y clima) sin arriesgar un avión real ni gastar combustible.",
                        "@ExtendWith(MockitoExtension.class)\nclass QuizServiceTest {\n  @Mock TriviaPreguntaRepository repo;\n  @InjectMocks QuizService service;\n}",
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
                                "¿Qué significan las siglas del patrón AAA al escribir un test unitario?",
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
                new BloqueLecturaDto(
                        "LEC-TST-2", "MOD-TESTING", "4. JUnit 5 & Mockito", "TESTING", 2,
                        "Stubbing (when), verify(), ArgumentCaptor y @WebMvcTest",
                        "Herramientas diarias de Mockito y Spring Test:\n"
                                + "• when(...).thenReturn(...): define qué responderá un mock cuando lo llamen (stubbing).\n"
                                + "• verify(repo, times(1)).save(...): comprueba que tu código realmente invocó ese método.\n"
                                + "• ArgumentCaptor: atrapa el objeto exacto que tu servicio mandó a guardar para inspeccionarlo.\n"
                                + "• @WebMvcTest: prueba solo la capa HTTP (rutas, JSON, @Valid) sin levantar toda la app.",
                        "Ejemplo cotidiano: when() es darle el guion a un actor de prueba; verify() es revisar las cámaras de seguridad para confirmar que el mensajero sí entregó el paquete exactamente una vez.",
                        "when(repo.findById(10L)).thenReturn(Optional.of(pregunta));\nservice.validarRespuesta(req);\nverify(falloRepo, times(1)).save(any());",
                        new PreguntaBloqueDto(
                                "¿Para qué sirve verify(repository, times(1)).save(any()) en Mockito?",
                                List.of(
                                        "Para comprobar que la clase bajo prueba invocó save() exactamente una vez",
                                        "Para insertar una fila real en PostgreSQL",
                                        "Para definir qué valor debe devolver save()",
                                        "Para reiniciar el estado de la base de datos H2"
                                ),
                                0,
                                "verify() comprueba interacciones (que un método fue llamado N veces o never()), mientras when() define valores de retorno."
                        ),
                        new PreguntaBloqueDto(
                                "¿Cuándo conviene usar @WebMvcTest en vez de @SpringBootTest?",
                                List.of(
                                        "Cuando quieres levantar toda la aplicación con Kafka y PostgreSQL reales",
                                        "Cuando solo quieres probar controllers (rutas, JSON, @Valid y códigos HTTP) mucho más rápido",
                                        "Cuando necesitas probar migraciones de Flyway",
                                        "@WebMvcTest está deprecado y ya no debe usarse"
                                ),
                                1,
                                "@WebMvcTest carga únicamente la capa web mockeando los servicios, manteniendo tus pruebas rápidas."
                        )
                ),

                // ===================== CARPETA 5: SQL & POSTGRESQL =====================
                new BloqueLecturaDto(
                        "LEC-SQL-1", "MOD-SQL", "5. SQL & PostgreSQL", "SQL", 1,
                        "JOINs y Orden Lógico (WHERE vs HAVING)",
                        "Dos conceptos obligados en entrevistas SQL:\n"
                                + "• INNER JOIN: trae solo filas que coinciden en ambas tablas.\n"
                                + "• LEFT JOIN: trae TODAS las filas de la tabla izquierda (pone NULL si no hay pareja a la derecha).\n"
                                + "• Orden lógico: FROM/JOIN -> WHERE (filtra filas) -> GROUP BY (agrupa) -> HAVING (filtra grupos) -> SELECT -> ORDER BY.",
                        "Ejemplo cotidiano: WHERE es sacar las manzanas podridas ANTES de empacarlas en cajas; HAVING es descartar cajas ya armadas que pesen menos de 5 kilos.",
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
                                "¿Qué devuelve un LEFT JOIN entre 'clientes' (izquierda) y 'pedidos' (derecha)?",
                                List.of(
                                        "Solo clientes que tienen al menos un pedido",
                                        "Todos los clientes, y NULL en las columnas de pedido cuando no han comprado",
                                        "Solo los pedidos que no tienen cliente",
                                        "Elimina automáticamente todos los registros repetidos"
                                ),
                                1,
                                "LEFT JOIN conserva todas las filas de la tabla izquierda y rellena con NULL las columnas de la derecha sin coincidencia."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-SQL-2", "MOD-SQL", "5. SQL & PostgreSQL", "SQL", 2,
                        "Índices B-Tree, ACID y Window Functions",
                        "Cómo hacer consultas rápidas, seguras y analíticas:\n"
                                + "• Índices B-Tree: aceleran búsquedas de O(n) a O(log n), pero encarecen INSERT/UPDATE/DELETE.\n"
                                + "• ACID: Atomicity (todo o nada), Consistency (reglas válidas), Isolation (concurrencia aislada) y Durability (persiste tras apagones).\n"
                                + "• Window Functions (ROW_NUMBER() OVER ...): calculan rankings por grupo SIN colapsar filas.",
                        "Ejemplo cotidiano: Un índice SQL es el índice alfabético al final de un libro de 1,000 páginas: encuentras un tema en 2 segundos, pero si agregas páginas nuevas al libro debes actualizar también el índice.",
                        "SELECT nombre, dept, salario,\n  ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salario DESC) AS pos\nFROM empleados;",
                        new PreguntaBloqueDto(
                                "¿Por qué NO conviene crear índices en todas las columnas de una tabla SQL?",
                                List.of(
                                        "Porque PostgreSQL desactiva las consultas SELECT con ORDER BY",
                                        "Porque aceleran lecturas, pero encarecen cada escritura (INSERT/UPDATE/DELETE) y ocupan espacio",
                                        "Porque los índices impiden usar LEFT JOIN",
                                        "Porque cada tabla solo admite 1 índice en SQL estándar"
                                ),
                                1,
                                "Los índices aceleran las lecturas (SELECT), pero cada INSERT/UPDATE/DELETE debe actualizar el árbol B-Tree y consume disco/RAM."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué ventaja tiene ROW_NUMBER() OVER (PARTITION BY dept ...) frente a GROUP BY?",
                                List.of(
                                        "Colapsa cada departamento en 1 sola fila borrando los empleados",
                                        "Calcula rankings por grupo conservando todas las filas individuales",
                                        "Reemplaza la necesidad de llaves primarias",
                                        "Solo existe en bases de datos NoSQL"
                                ),
                                1,
                                "Las Window Functions calculan rankings o acumulados por partición sin perder el detalle individual de cada fila."
                        )
                ),

                // ===================== CARPETA 6: KAFKA & MICROSERVICIOS =====================
                new BloqueLecturaDto(
                        "LEC-KFK-1", "MOD-KAFKA", "6. Kafka & Microservicios", "KAFKA", 1,
                        "Topics, Particiones, Keys y Consumer Groups",
                        "Apache Kafka coordina eventos asíncronos a gran escala:\n"
                                + "• Topic y Particiones: un Topic se divide en particiones ordenadas e inmutables para escalar en paralelo.\n"
                                + "• Key del mensaje: garantiza que todos los eventos con la misma clave (ej. pedidoId) vayan a la misma partición en orden.\n"
                                + "• Consumer Group: cada partición la lee máximo 1 consumidor del mismo grupo a la vez.",
                        "Ejemplo cotidiano: Un supermercado (Topic) con 4 cajas (Particiones). Si todos los pedidos del Cliente 99 pasan por la Caja 2 (Key=99), siempre salen en orden. Si hay 6 cajeros para 4 cajas, 2 quedan esperando.",
                        "kafkaTemplate.send(\"pedidos\", pedidoId, eventoPedido);\n// Misma key -> misma partición -> orden garantizado",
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
                                "¿Para qué sirve enviar un 'pedidoId' como Key al publicar un evento en Kafka?",
                                List.of(
                                        "Para cifrar el mensaje con AES-256",
                                        "Para que todos los eventos de ese mismo pedido lleguen en orden a la misma partición",
                                        "Para borrar el evento en cuanto un consumidor lo lea",
                                        "Para elegir el nombre de la base de datos destino"
                                ),
                                1,
                                "Kafka calcula hash(key) % particiones, enviando todos los eventos de igual clave a la misma partición para preservar su orden."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-KFK-2", "MOD-KAFKA", "6. Kafka & Microservicios", "KAFKA", 2,
                        "Idempotencia, DLT, Caché Redis y Circuit Breaker",
                        "Patrones clave para que tus microservicios no se caigan en producción:\n"
                                + "• Idempotencia: procesar 1 o 2 veces el mismo evento produce el mismo resultado (evita cobros dobles).\n"
                                + "• Dead Letter Topic (DLT): aparta mensajes corruptos tras reintentos para no trabar la partición.\n"
                                + "• Cache-Aside (Redis): buscas primero en memoria rápida; solo si falta vas a PostgreSQL.\n"
                                + "• Circuit Breaker (Resilience4j): corta temporalmente llamadas a un servicio caído devolviendo un fallback.",
                        "Ejemplo cotidiano: Circuit Breaker es la pastilla térmica de tu casa (corta un cuarto con fallo para salvar el resto). Redis es tener tus 5 herramientas más usadas en el escritorio en vez de bajar a la bodega cada vez.",
                        "// Idempotencia: guardar eventId con restricción UNIQUE en BD\n// Caché: @Cacheable(value = \"productos\", key = \"#id\")",
                        new PreguntaBloqueDto(
                                "¿Para qué sirve una Dead Letter Topic (DLT) en Spring Kafka?",
                                List.of(
                                        "Para aislar mensajes que fallaron tras reintentos sin bloquear el resto de la partición",
                                        "Para borrar los offsets de todos los consumidores cada noche",
                                        "Para cifrar las claves de los mensajes con AES-256",
                                        "Para reemplazar la base de datos relacional"
                                ),
                                0,
                                "La Dead Letter Topic (DLT) aparta mensajes que fallaron tras reintentos ('poison pills') para no bloquear la lectura de los demás eventos."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué problema evita el patrón Circuit Breaker en microservicios?",
                                List.of(
                                        "Evita escribir consultas SQL con JOIN",
                                        "Evita fallos en cascada dejando de llamar temporalmente a un servicio caído o muy lento",
                                        "Reemplaza la autenticación con JWT",
                                        "Elimina la necesidad de usar Docker"
                                ),
                                1,
                                "Al abrir el circuito (estado OPEN) y responder un fallback rápido, protege los hilos de tu aplicación ante caídas de terceros."
                        )
                ),

                // ===================== CARPETA 7: SEGURIDAD & API RESTFUL =====================
                new BloqueLecturaDto(
                        "LEC-SEC-1", "MOD-SEGURIDAD", "7. Seguridad & API RESTful", "SEGURIDAD", 1,
                        "BCrypt + Salt, JWT y 401 vs 403",
                        "Fundamentos obligatorios de seguridad en aplicaciones web y móviles:\n"
                                + "• Contraseñas: nunca texto plano ni SHA-256/MD5. Usa BCrypt o Argon2 (lentos a propósito + Salt único).\n"
                                + "• JWT (header.payload.signature): el payload va en Base64URL (cualquiera puede leerlo); la firma solo garantiza que no fue alterado.\n"
                                + "• 401 Unauthorized: no estás autenticado (falta identidad).\n"
                                + "• 403 Forbidden: sí estás autenticado, pero tu rol no tiene permiso.",
                        "Ejemplo cotidiano: Hashing (BCrypt) es una licuadora (no puedes 'des-licuar' la contraseña). Un JWT es un gafete con holograma (cualquiera lee tu nombre, nadie puede falsificar el holograma). 401 es llegar sin boleto al concierto; 403 es tener boleto general e intentar pasar al VIP.",
                        "PasswordEncoder encoder = new BCryptPasswordEncoder(12);\nString hash = encoder.encode(passwordPlana);",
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
                                "Si un usuario tiene sesión válida con rol USER e intenta acceder a un endpoint de ADMIN, ¿qué código HTTP corresponde?",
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
                new BloqueLecturaDto(
                        "LEC-SEC-2", "MOD-SEGURIDAD", "7. Seguridad & API RESTful", "ARQUITECTURA_API", 2,
                        "Diseño API RESTful, Códigos HTTP y @RestControllerAdvice",
                        "Buenas prácticas profesionales para diseñar APIs limpias:\n"
                                + "• URLs con sustantivos en plural (/api/productos/{id}), nunca verbos (/crearProducto).\n"
                                + "• Idempotencia: GET, PUT y DELETE dejan el mismo estado si se repiten; POST crea nuevos recursos.\n"
                                + "• Códigos clave: 201 Created (POST), 204 No Content (DELETE), 409 Conflict (duplicado), 429 Rate Limit, 502/504 errores de proxy/gateway.\n"
                                + "• @RestControllerAdvice: centraliza errores en JSON (ProblemDetail) sin filtrar stack traces.",
                        "Ejemplo cotidiano: La URL es la dirección de la casa (/api/productos/5) y el método HTTP es la acción (GET leer, PUT reemplazar, DELETE borrar). Presionar 'Piso 5' en un elevador 5 veces es idempotente; pedir 'otro café' (POST) te trae 5 cafés.",
                        "@RestControllerAdvice\npublic class GlobalExceptionHandler {\n  // Devuelve JSON limpio sin exponer rutas ni stack traces\n}",
                        new PreguntaBloqueDto(
                                "¿Qué códigos HTTP debe devolver una API RESTful al crear un recurso (POST) y al eliminarlo sin cuerpo (DELETE)?",
                                List.of(
                                        "201 Created al crear y 204 No Content al borrar sin cuerpo",
                                        "404 Not Found al borrar y 200 OK siempre al crear",
                                        "500 Internal Server Error cuando el cuerpo está vacío",
                                        "301 Moved Permanently en ambos casos"
                                ),
                                0,
                                "201 Created confirma la creación de un nuevo recurso y 204 No Content indica éxito en el borrado sin cuerpo de respuesta."
                        ),
                        new PreguntaBloqueDto(
                                "¿Para qué sirve @RestControllerAdvice en una API de Spring Boot?",
                                List.of(
                                        "Para acelerar las consultas SQL convirtiéndolas en índices",
                                        "Para centralizar el manejo de excepciones y devolver errores JSON estándar sin filtrar stack traces",
                                        "Para reemplazar la anotación @SpringBootApplication",
                                        "Para desactivar la política CORS en el navegador"
                                ),
                                1,
                                "@RestControllerAdvice intercepta excepciones de todos los controllers y las transforma en respuestas JSON seguras y consistentes."
                        )
                ),

                // ===================== CARPETA 8: LOS 23 PATRONES DE DISEÑO (GoF) =====================
                new BloqueLecturaDto(
                        "LEC-PAT-1", "MOD-PATRONES", "8. Los 23 Patrones GoF", "PATRONES", 1,
                        "Los 5 Patrones Creacionales (Cómo crear objetos)",
                        "Resuelven cómo instanciar objetos de forma limpia y flexible:\n"
                                + "1) Singleton: 1 única instancia compartida (ej. beans de Spring / presidente de un país).\n"
                                + "2) Factory Method: un método decide qué clase concreta crear (ej. pizzería que hornea según tu pedido).\n"
                                + "3) Abstract Factory: crea familias completas compatibles (ej. Silla + Mesa + Sofá todos estilo Moderno).\n"
                                + "4) Builder: arma paso a paso objetos complejos (ej. armar una hamburguesa ingrediente por ingrediente).\n"
                                + "5) Prototype: clona un objeto ya listo en vez de crearlo desde cero (ej. fotocopiar un contrato prellenado).",
                        "Dónde se aplican en tu proyecto: Spring usa Singleton en @Service, QuizStrategyFactory aplica Factory Method y TriviaPregunta.builder() aplica Builder.",
                        "// Builder:\nTriviaPregunta p = TriviaPregunta.builder().codigo(\"POO-001\").build();\n// Factory Method:\nModoQuizStrategy s = strategyFactory.obtener(ModoQuiz.ENTREVISTA);",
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
                                "Si tienes un objeto costoso ya configurado y prefieres clonarlo para solo cambiar 1 dato (como fotocopiar un formulario), ¿qué patrón creacional es?",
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
                        "Organizan clases y objetos en estructuras flexibles:\n"
                                + "1) Adapter: traduce una interfaz incompatible a otra (ej. adaptador de enchufe europeo a americano).\n"
                                + "2) Bridge: separa abstracción e implementación (ej. control remoto separado de la marca de TV).\n"
                                + "3) Composite: trata igual un elemento individual y un grupo en árbol (ej. archivos y carpetas).\n"
                                + "4) Decorator: suma capacidades envolviendo el objeto (ej. chamarra encima de tu playera).\n"
                                + "5) Facade: fachada simple sobre un sistema complejo (ej. botón 'Modo Cine').\n"
                                + "6) Flyweight: comparte datos repetidos para ahorrar RAM (ej. 1 textura para 10,000 árboles).\n"
                                + "7) Proxy: intermediario que controla acceso (ej. tarjeta de débito / @Transactional).",
                        "Dónde se aplican en Java/Spring: java.io usa Decorator (BufferedInputStream), Spring AOP usa Proxy, los servicios orquestadores actúan como Facade y los clientes externos usan Adapter.",
                        "// Decorator en java.io:\nInputStream in = new BufferedInputStream(new FileInputStream(\"a.txt\"));",
                        new PreguntaBloqueDto(
                                "¿Qué patrón estructural explica mejor un 'adaptador de enchufe europeo a americano' para conectar una librería externa incompatible?",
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
                                "¿Qué patrón estructural oculta la complejidad de 5 subsistemas detrás de una sola interfaz simple (como el botón 'Modo Cine')?",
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
                        "Coordinan comunicación y responsabilidades entre objetos:\n"
                                + "1) Chain of Responsibility: cadena de filtros (ej. Spring Security / soporte Nivel 1->2->3).\n"
                                + "2) Command: encapsula una acción como objeto (ej. comanda de cocina / Undo-Redo).\n"
                                + "3) Iterator: recorre colecciones sin exponer su estructura (ej. 'Siguiente canción').\n"
                                + "4) Mediator: centraliza comunicación (ej. torre de control de aeropuerto).\n"
                                + "5) Memento: guarda/restaura estados (ej. 'Save Game' o Ctrl+Z).\n"
                                + "6) Observer: notifica a suscriptores (ej. campanita de YouTube / Kafka).\n"
                                + "7) State: cambia comportamiento según estado (ej. pedido PENDIENTE vs ENVIADO).\n"
                                + "8) Strategy: intercambia algoritmos en runtime (ej. Google Maps Auto/A pie).\n"
                                + "9) Template Method: receta fija con pasos variables (ej. JdbcTemplate).\n"
                                + "10) Visitor: añade operaciones sin tocar clases (ej. inspector fiscal).\n"
                                + "11) Interpreter: evalúa expresiones/gramática (ej. calculadora o Spring SpEL).",
                        "Dónde se aplican en Spring: SecurityFilterChain (Chain of Responsibility), ApplicationEvent/Kafka (Observer), JdbcTemplate (Template Method), SpEL (Interpreter) y tu ModoQuizStrategy (Strategy).",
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
                                "Si necesitas guardar un punto de restauración para hacer Ctrl+Z (como un 'Save Game') sin romper el encapsulamiento, ¿qué patrón aplicas?",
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
