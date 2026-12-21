package com.portafolio.web.quiz.seed;

import com.portafolio.web.quiz.model.CategoriaQuiz;
import com.portafolio.web.quiz.model.DificultadQuiz;
import com.portafolio.web.quiz.model.TriviaPregunta;
import com.portafolio.web.quiz.repository.TriviaPreguntaRepository;
import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Sincronización idempotente (upsert por código) del banco de 80 preguntas en H2 / Supabase.
 * Si la pregunta ya existe, actualiza su contenido conservando su ID y las referencias de fallos.
 */
@Component
public class TriviaDataSeeder implements ApplicationRunner {

    private final TriviaPreguntaRepository preguntaRepository;
    private final JdbcTemplate jdbcTemplate;

    public TriviaDataSeeder(TriviaPreguntaRepository preguntaRepository, JdbcTemplate jdbcTemplate) {
        this.preguntaRepository = preguntaRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        liberarCheckConstraintsDeEnums();
        for (TriviaPregunta pregunta : bancoInicial()) {
            preguntaRepository.findByCodigo(pregunta.getCodigo())
                    .ifPresentOrElse(existente -> {
                        existente.actualizarContenidoDesde(pregunta);
                        preguntaRepository.save(existente);
                    }, () -> preguntaRepository.save(pregunta));
        }
    }

    /**
     * Hibernate 6/7 genera CHECK constraints para @Enumerated(STRING) al crear la tabla,
     * pero ddl-auto=update no los actualiza cuando se agregan nuevos valores al enum (como COMUNICACION).
     * Eliminarlos de forma idempotente evita fallos SQLState 23514 en PostgreSQL/Supabase.
     */
    private void liberarCheckConstraintsDeEnums() {
        List<String> sentencias = List.of(
                "ALTER TABLE trivia_pregunta DROP CONSTRAINT IF EXISTS trivia_pregunta_categoria_check",
                "ALTER TABLE trivia_intento DROP CONSTRAINT IF EXISTS trivia_intento_categoria_filtro_check",
                "ALTER TABLE trivia_glosario_sugerencia DROP CONSTRAINT IF EXISTS trivia_glosario_sugerencia_categoria_check"
        );
        for (String sql : sentencias) {
            try {
                jdbcTemplate.execute(sql);
            } catch (Exception ignored) {
                // Seguro si la tabla o constraint aún no existe
            }
        }
    }

    List<TriviaPregunta> bancoInicial() {
        return List.of(
                // ======================= 1. POO & SOLID (12) =======================
                TriviaPregunta.builder()
                        .codigo("POO-001")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la diferencia principal entre una interfaz y una clase abstracta en Java 8+?")
                        .opciones(
                                "Una interfaz no puede incluir métodos default ni static con cuerpo en Java moderno",
                                "Una clase abstracta no puede definir métodos concretos ni declarar constructores propios",
                                "Puedes implementar varias interfaces, pero solo heredar una clase abstracta con estado mutable",
                                "Las interfaces se instancian con 'new' directamente sin necesidad de una clase implementadora"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Desde Java 8 las interfaces admiten métodos default y static, pero no pueden tener atributos de instancia mutables ni constructores. La herencia múltiple de tipos solo se logra con interfaces.")
                        .tipEntrevista("Menciona cuándo prefieres composición + interfaces frente a herencia: para desacoplar contratos y facilitar el testing con mocks.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-002")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué pilar de la POO permite que una referencia 'Notificador' ejecute enviar() de 'SmsNotificador' en runtime?")
                        .codigoEjemplo("Notificador n = new SmsNotificador();\nn.enviar(\"Hola\");")
                        .opciones(
                                "Polimorfismo dinámico (Dynamic Dispatch)",
                                "Encapsulamiento estricto de estado interno",
                                "Sobrecarga estática en tiempo de compilación",
                                "Serialización binaria de objetos en memoria"
                        )
                        .indiceCorrecto(0)
                        .explicacion("En la práctica: la variable 'n' es del tipo general Notificador, pero apunta a un objeto real SmsNotificador en memoria. Al ejecutar n.enviar(), Java llama al código de SMS (no al de Email). Así cambias de canal de envío sin tocar el resto del código.")
                        .tipEntrevista("Distingue claramente sobrecarga (compile-time, misma clase, distintos parámetros) de sobrescritura (runtime, herencia/interfaz).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-003")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué principio SOLID se viola cuando 'Cuadrado' rompe el contrato de 'Rectangulo' al sobrescribir setAncho() y setAlto()?")
                        .opciones(
                                "Single Responsibility Principle (SRP)",
                                "Open/Closed Principle (OCP)",
                                "Interface Segregation Principle (ISP)",
                                "Liskov Substitution Principle (LSP)"
                        )
                        .indiceCorrecto(3)
                        .explicacion("El Principio de Sustitución de Liskov establece que cualquier subtipo debe poder sustituir a su tipo base sin alterar las propiedades ni invariantes esperadas por el cliente.")
                        .tipEntrevista("El ejemplo clásico Rectángulo/Cuadrado o Ave/Pingüino que lanza UnsupportedOperationException en volar() es favorito de entrevistadores.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-004")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cómo aplica Spring Boot el principio de Inversión de Dependencias (DIP) de SOLID?")
                        .opciones(
                                "Instanciando las clases concretas con 'new' dentro del constructor del servicio",
                                "Haciendo que los servicios dependan de interfaces inyectadas en vez de clases concretas",
                                "Obligando a que todas las entidades del dominio hereden de una clase base común",
                                "Declarando todas las dependencias compartidas como atributos públicos y estáticos"
                        )
                        .indiceCorrecto(1)
                        .explicacion("DIP dice que módulos de alto nivel no deben depender de módulos de bajo nivel, sino ambos de abstracciones. En Spring, inyectar interfaces (como ModoQuizStrategy o un Repository) cumple DIP.")
                        .tipEntrevista("Aclara la diferencia: DIP es el principio de diseño, IoC es el patrón arquitectónico y DI es la técnica concreta de implementación.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-005")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Por qué suele recomendarse 'favorecer composición sobre herencia' en POO?")
                        .opciones(
                                "Reduce el acoplamiento y permite cambiar comportamiento en runtime",
                                "Porque el compilador de Java deprecó el uso de extends en Java 17 y 21",
                                "Porque la composición garantiza menor consumo de memoria RAM en cualquier escenario",
                                "Porque los métodos privados de una clase colaboradora pasan a ser accesibles directamente"
                        )
                        .indiceCorrecto(0)
                        .explicacion("La herencia acopla fuertemente la subclase a detalles internos de la superclase (problema de clase base frágil). Con composición delegas responsabilidades a colaboradores intercambiables.")
                        .tipEntrevista("Da un ejemplo real: el patrón Strategy (como en RoliCodeQuiz) usa composición para cambiar algoritmos sin crear subclases del servicio.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-006")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("Si sobrescribes equals() en un Value Object en Java, ¿qué contrato obligatorio debes respetar con hashCode()?")
                        .opciones(
                                "Si dos objetos tienen el mismo hashCode(), equals() debe devolver siempre true",
                                "hashCode() debe retornar un entero estrictamente único por cada instancia creada en memoria",
                                "Si a.equals(b) es true, entonces a.hashCode() == b.hashCode() siempre",
                                "Solo debes sobrescribir hashCode() cuando la clase implementa Comparable o Serializable"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Las estructuras basadas en hash (HashMap, HashSet) buscan primero el bucket usando hashCode() y luego confirman con equals(). Romper este contrato causa bugs silenciosos donde un objeto 'no se encuentra' en el mapa.")
                        .tipEntrevista("Aclara que dos objetos distintos SÍ pueden tener el mismo hashCode (colisión), pero dos objetos iguales JAMÁS pueden tener hashCodes distintos.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-007")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuáles son los 4 pilares fundamentales de la Programación Orientada a Objetos (POO)?")
                        .opciones(
                                "Clases, Objetos, Métodos y Constructores de instancia",
                                "Singleton, Factory Method, Strategy y Observer",
                                "Compilación, Interpretación, Garbage Collection y Concurrencia",
                                "Abstracción, Encapsulamiento, Herencia y Polimorfismo"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Los 4 pilares son: Abstracción (modelar lo esencial ocultando complejidad), Encapsulamiento (proteger el estado interno), Herencia (reutilizar/especializar comportamiento) y Polimorfismo (misma interfaz, múltiples comportamientos).")
                        .tipEntrevista("No solo recites los 4 nombres: da un ejemplo real de 1 línea para cada pilar (como una cuenta bancaria con saldo `private` para Encapsulamiento).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-008")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cómo aplica correctamente el pilar de Encapsulamiento una clase CuentaBancaria en Java?")
                        .codigoEjemplo("public class CuentaBancaria {\n  private BigDecimal saldo;\n  public void retirar(BigDecimal monto) {\n    if (monto.compareTo(saldo) > 0) throw new IllegalStateException();\n    saldo = saldo.subtract(monto);\n  }\n}")
                        .opciones(
                                "Oculta el saldo como private y valida reglas antes de modificarlo",
                                "Declara el saldo como public para evitar el costo de invocar métodos en cada operación",
                                "Convierte todos los métodos de la cuenta en static para compartir el estado globalmente",
                                "Omite los constructores de la clase y deja que el cliente inicialice los campos directos"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Sintaxis explicada: 'private BigDecimal saldo' bloquea que alguien haga cuenta.saldo = -500 desde fuera. Solo pueden modificarlo mediante retirar(), que valida con compareTo() si alcanza el dinero. Eso es encapsulamiento real: proteger reglas de negocio.")
                        .tipEntrevista("Conoce también los 4 niveles de visibilidad en Java: `private` (solo clase), package-private (paquete), `protected` (paquete + subclases) y `public` (todos).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-009")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la diferencia entre Sobrecarga (Overloading) y Sobrescritura (Overriding) en Java?")
                        .codigoEjemplo("// Sobrecarga: calcular(int a) y calcular(int a, int b)\n// Sobrescritura: @Override public void enviar() en subclase")
                        .opciones(
                                "Sobrecarga requiere obligatoriamente @Override y se resuelve dinámicamente en ejecución",
                                "Sobrecarga cambia parámetros en la misma clase; Sobrescritura redefine un método heredado",
                                "Sobrescritura permite cambiar el número de parámetros manteniendo el mismo nombre del método",
                                "Ambas se resuelven en tiempo de compilación y aplican únicamente a métodos static y private"
                        )
                        .indiceCorrecto(1)
                        .explicacion("En simple: Sobrecarga = mismo nombre con distintos parámetros en la MISMA clase (ej. buscar(id) y buscar(id, activo)). Sobrescritura = @Override en una clase hija para cambiar cómo trabaja un método heredado (ej. enviar() en Email vs SMS).")
                        .tipEntrevista("Recuerda: los métodos `static`, `private` y `final` NO se pueden sobrescribir (`@Override`).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-010")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué objetivo persigue el pilar de Abstracción en POO?")
                        .opciones(
                                "Duplicar la implementación concreta en cada módulo para evitar el uso de interfaces",
                                "Convertir automáticamente todos los tipos primitivos en clases envoltorio del paquete lang",
                                "Exponer solo el qué hace un objeto mediante contratos y ocultar su complejidad interna",
                                "Ocultar únicamente el nombre de las tablas SQL sin definir contratos entre capas del sistema"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Cuando usas una interfaz `PasarelaPago` con `cobrar(monto)`, tu negocio no necesita saber si por debajo usa Stripe, MercadoPago o PayPal ni cómo arman sus peticiones HTTP.")
                        .tipEntrevista("A diferencia del encapsulamiento (que protege datos a nivel de implementación), la abstracción se enfoca en el diseño de contratos simples a nivel de arquitectura.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-011")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué efecto tiene la palabra clave 'final' en Java según se aplique a clase, método o variable?")
                        .opciones(
                                "Impide agregar o eliminar elementos internos cuando se aplica a un ArrayList o HashMap",
                                "Obliga al Garbage Collector a liberar el objeto en cuanto termina el bloque actual",
                                "Actúa igual que static, compartiendo una sola copia de la variable entre todas las instancias",
                                "Impide heredar la clase, sobrescribir el método o reasignar la variable"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Ojo con la sintaxis: en 'final List<String> lista = new ArrayList<>()', 'final' prohíbe reasignar la variable (lista = otraLista da error), pero SÍ te deja meter elementos con lista.add(\"hola\") porque el contenido de la lista sigue siendo mutable.")
                        .tipEntrevista("Mencionar que `String` e `Integer` son clases `final` e inmutables, y distinguir referencia `final` de inmutabilidad real, suma muchos puntos.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-012")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("En diseño orientado a objetos, ¿por qué se busca Alta Cohesión y Bajo Acoplamiento?")
                        .opciones(
                                "Cada clase enfoca una tarea y depende lo mínimo de otras, facilitando cambios",
                                "Permite concentrar toda la lógica de negocio, SQL y vista en una sola clase centralizada",
                                "Elimina la necesidad de crear interfaces o pruebas unitarias con dobles de prueba",
                                "Garantiza que la JVM compile el bytecode directamente a código máquina sin usar JIT"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Una clase con baja cohesión ('God Class') mezcla lógica de PDF, SQL y correos. Un sistema con bajo acoplamiento (usando interfaces e inyección de dependencias) permite cambiar un componente sin romper el resto.")
                        .tipEntrevista("Conéctalo con SOLID: Alta Cohesión se alinea con SRP (Single Responsibility) y Bajo Acoplamiento con DIP (Dependency Inversion).")
                        .build(),

                // ======================= 2. JAVA CORE (6) =======================
                TriviaPregunta.builder()
                        .codigo("JAVA-001")
                        .categoria(CategoriaQuiz.JAVA_CORE)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué imprime el siguiente código en Java?")
                        .codigoEjemplo("String a = \"Java\";\nString b = \"Java\";\nString c = new String(\"Java\");\nSystem.out.println((a == b) + \" \" + (a == c) + \" \" + a.equals(c));")
                        .opciones(
                                "true true true",
                                "false false true",
                                "true false true",
                                "true false false"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Sintaxis paso a paso: 'a' y 'b' se guardan en el mismo hueco de memoria (String Pool), por eso 'a == b' da true. 'new String()' crea otra caja aparte en memoria, por eso 'a == c' da false. '.equals()' compara las letras adentro, por eso da true.")
                        .tipEntrevista("Enfatiza que '==' compara referencias de memoria y '.equals()' compara contenido lógico.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JAVA-002")
                        .categoria(CategoriaQuiz.JAVA_CORE)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la diferencia clave de rendimiento entre ArrayList y LinkedList?")
                        .opciones(
                                "LinkedList ofrece acceso aleatorio O(1) por índice mientras ArrayList recorre en O(n)",
                                "ArrayList da acceso O(1) por índice; LinkedList inserta en extremos en O(1)",
                                "ArrayList rechaza elementos duplicados internamente usando hashing como un HashSet",
                                "LinkedList es sincronizada y thread-safe por defecto sin necesidad de wrappers externos"
                        )
                        .indiceCorrecto(1)
                        .explicacion("ArrayList usa un arreglo contiguo en memoria (excelente localidad de caché y get(i) en O(1)). LinkedList enlaza nodos doblemente enlazados.")
                        .tipEntrevista("En la práctica moderna, ArrayList suele superar a LinkedList incluso en iteraciones por localidad de caché de CPU; para colas usa ArrayDeque.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JAVA-003")
                        .categoria(CategoriaQuiz.JAVA_CORE)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué caracteriza a un 'record' de Java 16+ (usado en los DTOs de RoliCodeQuiz)?")
                        .codigoEjemplo("public record UsuarioDto(Long id, String nombre) {}")
                        .opciones(
                                "Genera getters y setters mutables para poder modificar sus propiedades tras instanciarlo",
                                "Puede heredar de cualquier clase abstracta mediante extends además de implementar interfaces",
                                "Está diseñado especialmente para usarse como entidad @Entity gestionada por Hibernate",
                                "Es final e inmutable; genera constructor, accesores, equals, hashCode y toString"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Sintaxis explicada: 'public record UsuarioDto(Long id, String nombre) {}' reemplaza 40 líneas de clase tradicional. Java genera solo el constructor, id(), nombre(), equals(), hashCode() y toString(), todo inmutable. Ideal para enviar JSON en APIs, pero NO para @Entity JPA.")
                        .tipEntrevista("Mencionar por qué NO usar records como @Entity JPA demuestra dominio real de Java moderno + Hibernate.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JAVA-004")
                        .categoria(CategoriaQuiz.JAVA_CORE)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("En Java Streams, ¿qué ocurre si encadenas filter() y map() sin invocar ninguna operación terminal?")
                        .codigoEjemplo("lista.stream()\n     .filter(x -> x > 10)\n     .map(x -> x * 2);")
                        .opciones(
                                "No se ejecuta nada porque las operaciones intermedias son lazy",
                                "Se ejecuta de inmediato modificando in-place los elementos de la lista original",
                                "El compilador lanza un error de tipo al detectar un Stream sin toList() o collect()",
                                "Crea automáticamente un ForkJoinPool paralelo para precalcular los resultados"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Sintaxis explicada: 'x -> x > 10' es una lambda (función rápida: 'toma cada x y quédate con los mayores a 10'). Pero un Stream es como una receta apagada: si no pones al final '.toList()' o '.count()', Java nunca recorre la lista.")
                        .tipEntrevista("Recuerda también que un Stream solo puede consumirse una vez; reutilizarlo lanza IllegalStateException.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JAVA-005")
                        .categoria(CategoriaQuiz.JAVA_CORE)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuál es la diferencia entre Optional.orElse(f()) y Optional.orElseGet(() -> f())?")
                        .opciones(
                                "orElseGet() lanza NoSuchElementException cuando el Optional contiene un valor presente",
                                "orElse() siempre evalúa f(); orElseGet() solo ejecuta el Supplier si está vacío",
                                "Son exactamente equivalentes en tiempo de ejecución porque el compilador los optimiza igual",
                                "orElse() es más eficiente que orElseGet() cuando f() realiza una consulta a base de datos"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Ejemplo real: si escribes usuarioOpt.orElse(crearUsuarioEnBD()), Java SIEMPRE ejecuta crearUsuarioEnBD() aunque el usuario ya exista. En cambio, con '() -> crearUsuarioEnBD()' (lambda perezosa en orElseGet), solo se ejecuta si realmente vino vacío.")
                        .tipEntrevista("Esta pregunta aparece muchísimo en entrevistas Mid/Senior: usa orElse solo para constantes y orElseGet para cálculos o llamadas a repositorios.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JAVA-006")
                        .categoria(CategoriaQuiz.JAVA_CORE)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("¿Qué ventaja principal aportan los Virtual Threads (Project Loom) en Java 21?")
                        .opciones(
                                "Reemplazan al Garbage Collector eliminando por completo las pausas de memoria",
                                "Aceleran cálculos intensivos de CPU ejecutando un mismo hilo en varios núcleos a la vez",
                                "Escalan miles de tareas bloqueantes de I/O con mínimo costo de memoria",
                                "Eliminan la necesidad de sincronizar acceso concurrente sobre colecciones mutables"
                        )
                        .indiceCorrecto(2)
                        .explicacion("En un ejemplo real: si 10,000 usuarios consultan tu API a la vez y cada consulta espera 200ms a PostgreSQL, un hilo tradicional bloquea memoria pesada del SO; un Virtual Thread se 'estaciona' sin gastar recursos mientras espera la BD y atiende a otro usuario.")
                        .tipEntrevista("Aclara que brillan en aplicaciones I/O-bound (APIs REST, consultas SQL) y no aceleran cálculos intensivos de CPU; además vigila el 'pinning' con synchronized.")
                        .build(),

                // ======================= 3. SPRING & SPRING BOOT (6) =======================
                TriviaPregunta.builder()
                        .codigo("SPR-001")
                        .categoria(CategoriaQuiz.SPRING_BOOT)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es el alcance (scope) por defecto de un Bean anotado con @Service o @Component en Spring?")
                        .opciones(
                                "prototype (crea una nueva instancia en cada inyección)",
                                "request (crea una instancia por cada petición HTTP)",
                                "session (mantiene una instancia por sesión de usuario)",
                                "singleton (una única instancia por ApplicationContext)"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Por defecto los beans de Spring son singleton dentro del ApplicationContext. Por eso los @Service y @RestController deben ser stateless (sin atributos de instancia mutables por usuario).")
                        .tipEntrevista("Si un entrevistador pregunta '¿es seguro guardar datos del usuario actual en un campo de @Service?', la respuesta rotunda es NO por concurrencia entre hilos.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SPR-002")
                        .categoria(CategoriaQuiz.SPRING_BOOT)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Por qué se recomienda Inyección de Dependencias por constructor frente a @Autowired en campos?")
                        .opciones(
                                "Permite campos final, dependencias explícitas y tests sin levantar Spring",
                                "Porque @Autowired sobre atributos privados dejó de compilar desde Spring Boot 3",
                                "Porque convierte automáticamente el servicio en scope prototype para evitar concurrencia",
                                "Porque elimina la necesidad de declarar anotaciones @Service o @Repository en el proyecto"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Ejemplo real: con constructor puedes hacer en un test 'new QuizService(repoFalso)' sin arrancar Spring. Además, al declarar 'private final Repo repo;', garantizas que nadie puede dejar ese campo en null por olvido.")
                        .tipEntrevista("Menciona además que si la clase tiene un único constructor, Spring inyecta automáticamente sin siquiera necesitar escribir @Autowired.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SPR-003")
                        .categoria(CategoriaQuiz.SPRING_BOOT)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la diferencia principal entre @Controller y @RestController en Spring MVC?")
                        .opciones(
                                "@RestController solo admite métodos GET y POST bloqueando PUT o DELETE por seguridad",
                                "@RestController combina @Controller y @ResponseBody para serializar JSON",
                                "@Controller no soporta inyección de dependencias de servicios ni validaciones con @Valid",
                                "@RestController deshabilita los filtros servlet y la configuración global de CORS"
                        )
                        .indiceCorrecto(1)
                        .explicacion("@Controller está pensado para devolver nombres de vistas (Thymeleaf/JSP), mientras @RestController escribe el objeto retornado en el cuerpo HTTP usando HttpMessageConverters (Jackson).")
                        .tipEntrevista("Señala que en una API moderna devuelves ResponseEntity<T> cuando necesitas controlar códigos HTTP (201 Created, 204 No Content) y cabeceras.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SPR-004")
                        .categoria(CategoriaQuiz.SPRING_BOOT)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cómo funciona la auto-configuración de Spring Boot (@SpringBootApplication)?")
                        .opciones(
                                "Descarga automáticamente las dependencias faltantes desde Maven Central al iniciar la app",
                                "Genera archivos XML de beans en tiempo de ejecución antes de arrancar el servidor Tomcat",
                                "Escanea el classpath y registra beans con anotaciones @Conditional",
                                "Obliga a declarar manualmente el DataSource y el EntityManagerFactory en cada microservicio"
                        )
                        .indiceCorrecto(2)
                        .explicacion("@SpringBootApplication agrupa @Configuration, @EnableAutoConfiguration y @ComponentScan. Si detecta PostgreSQL + JPA en el classpath, autoconfigura DataSource y Hibernate a menos que tú definas tu propio bean.")
                        .tipEntrevista("Hablar de @ConditionalOnMissingBean demuestra que entiendes cómo sobrescribir el comportamiento por defecto de Spring Boot.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SPR-005")
                        .categoria(CategoriaQuiz.SPRING_BOOT)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué pasa si metodoA() sin @Transactional llama a this.metodoB() con @Transactional en la MISMA clase?")
                        .codigoEjemplo("@Service\npublic class PagoService {\n  public void metodoA() { this.metodoB(); }\n  @Transactional\n  public void metodoB() { /* guarda en BD */ }\n}")
                        .opciones(
                                "Spring abre una transacción nueva normalmente al detectar la anotación en metodoB()",
                                "Spring lanza una excepción en arranque indicando dependencia circular en el proxy AOP",
                                "metodoB() se ejecuta de forma asíncrona en un hilo separado del pool de transacciones",
                                "@Transactional no se aplica porque this.metodoB() salta el proxy AOP"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Sintaxis explicada: cuando otro bean llama a pagoService.metodoB(), pasa por un 'guardia' (Proxy de Spring) que abre la transacción SQL. Pero 'this.metodoB()' es una llamada interna directa que salta al guardia y corre SIN transacción.")
                        .tipEntrevista("Solución limpia: mover metodoB() a otro bean colaborador o anotar el punto de entrada público. Esta es una de las preguntas trampa más comunes en entrevistas Spring.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SPR-006")
                        .categoria(CategoriaQuiz.SPRING_BOOT)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("Por defecto, ¿ante qué tipo de excepciones hace rollback automático @Transactional en Spring?")
                        .opciones(
                                "Solo ante RuntimeException y Error, salvo configurar rollbackFor",
                                "Ante cualquier Exception incluyendo checked exceptions como IOException o SQLException",
                                "Únicamente ante DataAccessException y SQLException lanzadas por el driver JDBC",
                                "Nunca realiza rollback automático a menos que se invoque TransactionAspectSupport manual"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Ejemplo real: si dentro de @Transactional lanzas IllegalArgumentException (RuntimeException), Spring deshace todo (ROLLBACK). Si lanzas IOException (checked), Spring hace COMMIT a menos que escribas @Transactional(rollbackFor = Exception.class).")
                        .tipEntrevista("También menciona que usar @Transactional(readOnly = true) en consultas optimiza Hibernate (evita dirty checking) y permite enrutar a réplicas de lectura.")
                        .build(),

                // ======================= 4. JPA & HIBERNATE (6) =======================
                TriviaPregunta.builder()
                        .codigo("JPA-001")
                        .categoria(CategoriaQuiz.JPA)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Por qué toda clase @Entity en JPA requiere un constructor sin argumentos (public o protected)?")
                        .opciones(
                                "Porque el compilador de Java exige un constructor vacío en todas las clases con atributos",
                                "Hibernate instancia entidades por reflexión y proxies al leer filas SQL",
                                "Porque Jackson no puede deserializar respuestas HTTP si la clase tiene otros constructores",
                                "Porque la estrategia GenerationType.IDENTITY falla si existen constructores con parámetros"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Al hidratar un registro SQL en un objeto Java, el proveedor JPA crea la instancia vía reflexión usando el constructor sin argumentos. Hacerlo protected evita que código externo cree entidades incompletas.")
                        .tipEntrevista("En RoliCodeQuiz verás exactamente esto: constructor `protected TriviaPregunta()` para JPA y un Builder público para nuestro código.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JPA-002")
                        .categoria(CategoriaQuiz.JPA)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es el FetchType por defecto en @ManyToOne frente a @OneToMany según JPA?")
                        .opciones(
                                "Ambos son LAZY por defecto para evitar consultas innecesarias",
                                "@ManyToOne es LAZY por defecto y @OneToMany es EAGER por defecto",
                                "@ManyToOne es EAGER por defecto y @OneToMany es LAZY por defecto",
                                "Ambos son EAGER por defecto salvo que se active open-in-view"
                        )
                        .indiceCorrecto(2)
                        .explicacion("En la especificación JPA, las relaciones *ToOne (@ManyToOne, @OneToOne) son EAGER por defecto, mientras *ToMany (@OneToMany, @ManyToMany) son LAZY. Como buena práctica, cambia @ManyToOne a FetchType.LAZY.")
                        .tipEntrevista("Explicar que pones explícitamente `fetch = FetchType.LAZY` en @ManyToOne para evitar traer tablas enteras innecesariamente suma muchos puntos.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JPA-003")
                        .categoria(CategoriaQuiz.JPA)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué es el problema 'N+1' en Hibernate/JPA y cómo suele resolverse?")
                        .opciones(
                                "Definir más de una columna como clave primaria; se resuelve con @EmbeddedId o @IdClass",
                                "Insertar N registros sin índice en la tabla; se resuelve usando ddl-auto=create-drop",
                                "Inyectar más de un repositorio en el mismo servicio; se resuelve unificando los beans",
                                "Lanzar 1 query padre y N queries hijas; se resuelve con JOIN FETCH o @EntityGraph"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Ejemplo real: cargas 50 pedidos (1 consulta SQL) y en un for pides pedido.getCliente().getNombre(). Hibernate lanza 50 consultas extra (una por cliente) = 51 queries. Con 'JOIN FETCH' en @Query traes pedidos + clientes en 1 sola consulta.")
                        .tipEntrevista("Menciona cómo lo detectas: activando logs SQL o herramientas como datasource-proxy en tests para contar queries ejecutadas.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JPA-004")
                        .categoria(CategoriaQuiz.JPA)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué provoca la excepción LazyInitializationException en Hibernate?")
                        .opciones(
                                "Acceder a una relación LAZY fuera de una sesión o transacción activa",
                                "Olvidar anotar la clave primaria con @GeneratedValue al insertar en PostgreSQL",
                                "Definir una columna VARCHAR con longitud menor al texto enviado desde el Controller",
                                "Ejecutar una consulta JPQL sobre una tabla que todavía no tiene registros insertados"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Ejemplo real: tu @Service cierra la transacción al terminar y devuelve la entidad al @RestController. Cuando Jackson intenta convertir una lista LAZY a JSON, ya no hay conexión abierta a BD y explota. Solución: convierte a DTO (record) dentro del @Service.")
                        .tipEntrevista("Advierte contra dejar `spring.jpa.open-in-view=true` en producción porque mantiene conexiones de BD abiertas durante la renderización HTTP.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JPA-005")
                        .categoria(CategoriaQuiz.JPA)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Por qué se recomienda @Enumerated(EnumType.STRING) en vez de EnumType.ORDINAL?")
                        .opciones(
                                "Porque PostgreSQL rechaza columnas numéricas mapeadas a tipos enumerados de Java",
                                "ORDINAL guarda índices numéricos y reordenar el enum corrompe los datos",
                                "Porque EnumType.STRING ocupa menos espacio en disco e indexa más rápido que un entero",
                                "Porque EnumType.ORDINAL impide usar ese atributo en cláusulas WHERE de Spring Data JPA"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Guardar el nombre del enum como texto (`JUNIOR`, `MID`, `SENIOR`) mantiene la base de datos legible y segura ante futuros cambios de orden en el código Java.")
                        .tipEntrevista("Buena práctica inmediata que puedes mostrar en tus propios proyectos de portafolio.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JPA-006")
                        .categoria(CategoriaQuiz.JPA)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("¿Por qué 'ddl-auto=update' es práctico en desarrollo pero arriesgado en producción crítica?")
                        .opciones(
                                "Porque elimina todas las tablas y reinicia las secuencias cada vez que arranca el servidor",
                                "Porque desactiva los índices B-Tree y las restricciones UNIQUE de PostgreSQL automáticamente",
                                "No versiona ni controla bien migraciones; en producción se usa Flyway o Liquibase",
                                "Porque impide que Spring ejecute rollbacks cuando falla un método anotado con @Transactional"
                        )
                        .indiceCorrecto(2)
                        .explicacion("En entornos empresariales se usa `ddl-auto=validate` junto con scripts versionados de Flyway o Liquibase para tener control total, auditoría y rollbacks predecibles.")
                        .tipEntrevista("Demostrar que conoces Flyway/Liquibase y la transición de `update` a `validate` diferencia a un dev Mid/Senior.")
                        .build(),

                // ======================= 5. JUNIT 5 & MOCKITO (6) =======================
                TriviaPregunta.builder()
                        .codigo("TST-001")
                        .categoria(CategoriaQuiz.TESTING)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("En Mockito + JUnit 5, ¿qué diferencia hay entre @Mock y @InjectMocks?")
                        .codigoEjemplo("@ExtendWith(MockitoExtension.class)\nclass QuizServiceTest {\n  @Mock TriviaPreguntaRepository repo;\n  @InjectMocks QuizService service;\n}")
                        .opciones(
                                "@Mock crea la instancia real del servicio y @InjectMocks simula el repositorio",
                                "Ambas anotaciones levantan el servidor Tomcat embebido y la base de datos H2",
                                "@InjectMocks solo funciona si la clase de prueba lleva también @SpringBootTest",
                                "@Mock simula dependencias; @InjectMocks instancia la clase real inyectándolos"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Sintaxis paso a paso: '@Mock' crea un repositorio de juguete que no toca la BD. '@InjectMocks' crea tu QuizService real y le mete ese repositorio de juguete por el constructor. Así tu test corre en milisegundos.")
                        .tipEntrevista("Explica el patrón AAA (Arrange - Act - Assert) para estructurar cada test de forma limpia y legible.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("TST-002")
                        .categoria(CategoriaQuiz.TESTING)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué hace verify(repository, times(1)).save(any()) en un test con Mockito?")
                        .opciones(
                                "Comprueba que la clase probada llamó exactamente una vez a save()",
                                "Define el valor de retorno simulado (stub) que devolverá save() durante el test",
                                "Ejecuta una inserción real en la base de datos H2 para validar restricciones SQL",
                                "Limpia el historial de invocaciones del mock antes de iniciar el siguiente método"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Sintaxis explicada: 'when(repo.buscar()).thenReturn(x)' le dice al mock qué responder. 'verify(repo, times(1)).save(any())' revisa al final del test que tu código SÍ llamó a save() exactamente 1 vez.")
                        .tipEntrevista("Usa `ArgumentCaptor` cuando además quieras inspeccionar los valores exactos del objeto pasado a `save(...)`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("TST-003")
                        .categoria(CategoriaQuiz.TESTING)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuándo prefieres @WebMvcTest en lugar de @SpringBootTest?")
                        .opciones(
                                "Cuando necesitas probar el flujo completo incluyendo JPA, PostgreSQL y Kafka reales",
                                "Al probar solo la capa web (rutas, JSON, @Valid y HTTP) mockeando servicios",
                                "Cuando deseas validar consultas SQL nativas y migraciones de Flyway en contenedor",
                                "Nunca, porque @WebMvcTest fue removido y reemplazado por @DataJpaTest en Spring Boot 4"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Los slice tests (`@WebMvcTest`, `@DataJpaTest`) cargan solo la porción necesaria del contexto de Spring, manteniendo una pirámide de pruebas rápida y estable.")
                        .tipEntrevista("Mencionar la pirámide de testing (muchos unitarios rápidos con Mockito, algunos slice/integración y pocos E2E) siempre impresiona bien.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("TST-004")
                        .categoria(CategoriaQuiz.TESTING)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Para qué sirve @ParameterizedTest con @CsvSource o @ValueSource en JUnit 5?")
                        .opciones(
                                "Para distribuir la ejecución de una prueba de carga en varios nodos remotos",
                                "Para inyectar propiedades del archivo application.properties dentro de un test unitario",
                                "Para correr el mismo test con distintos datos de entrada sin duplicar código",
                                "Para generar automáticamente reportes de cobertura de líneas y ramas en Maven"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Reduce código repetitivo al probar casos límite (valores nulos, vacíos, negativos, bordes) de una regla de negocio o validador.")
                        .tipEntrevista("Da un ejemplo: probar descuentos por volumen (0, 4, 5, 10 unidades) en un solo @ParameterizedTest.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("TST-005")
                        .categoria(CategoriaQuiz.TESTING)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuál es la diferencia entre un @Mock y un @Spy en Mockito?")
                        .opciones(
                                "Un @Spy no permite verificar interacciones mediante verify() ni usar ArgumentCaptor",
                                "Un @Mock solo puede simular clases final, mientras @Spy solo funciona con interfaces",
                                "No existe diferencia funcional; @Spy es simplemente un alias abreviado de @Mock",
                                "@Mock simula todo; @Spy usa el objeto real salvo los métodos stubbeados"
                        )
                        .indiceCorrecto(3)
                        .explicacion("El `@Spy` (mock parcial) se usa con moderación cuando necesitas mantener el comportamiento real de una clase y sobrescribir solo un método específico (usando `doReturn(...).when(spy).metodo()`).")
                        .tipEntrevista("Señala que necesitar muchos `@Spy` suele ser señal de que la clase tiene demasiadas responsabilidades y podría dividirse (SRP).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("TST-006")
                        .categoria(CategoriaQuiz.TESTING)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("En Mockito, si mezclas un literal con un matcher como when(repo.buscar(1L, anyString())), ¿qué pasa?")
                        .opciones(
                                "Lanza InvalidUseOfMatchersException: todos los argumentos deben usar matchers",
                                "Funciona sin errores convirtiendo automáticamente el literal 1L en un matcher eq(1L)",
                                "Ignora el primer parámetro y evalúa el stub únicamente cuando el segundo no es nulo",
                                "Compila y ejecuta normalmente siempre que la clase de test tenga anotación @Lenient"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Ejemplo real: en lugar de escribir 'when(repo.buscar(1L, anyString()))' (falla), debes envolver el valor fijo con eq(): 'when(repo.buscar(eq(1L), anyString()))'. Regla simple: o todos los argumentos son fijos, o todos usan matchers.")
                        .tipEntrevista("Este es un error súper real del día a día; conocer `eq(...)` demuestra experiencia práctica escribiendo tests.")
                        .build(),

                // ======================= 6. APACHE KAFKA (6) =======================
                TriviaPregunta.builder()
                        .codigo("KFK-001")
                        .categoria(CategoriaQuiz.KAFKA)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("En Apache Kafka, ¿qué relación existe entre un Topic y sus Particiones?")
                        .opciones(
                                "Un Topic solo admite una partición activa para poder mantener el orden global estricto",
                                "Un Topic se divide en particiones ordenadas e inmutables que permiten paralelismo",
                                "Cada partición conserva únicamente el último mensaje publicado sobrescribiendo el previo",
                                "Las particiones se eliminan del disco tan pronto como un consumidor lee cada evento"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Kafka garantiza orden estricto DENTRO de una misma partición, no globalmente en todo el topic. Además los mensajes persisten según la política de retención (tiempo o tamaño), no se borran al leerse.")
                        .tipEntrevista("Recalca siempre: 'orden garantizado por partición, no por topic'. Si necesitas orden por cliente, usa `clienteId` como clave (key) del mensaje.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("KFK-002")
                        .categoria(CategoriaQuiz.KAFKA)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("Si un Topic tiene 4 particiones y un mismo Consumer Group tiene 6 consumidores activos, ¿qué ocurre?")
                        .opciones(
                                "Los 6 consumidores leen las 4 particiones simultáneamente repartiendo cada mensaje",
                                "Kafka escala automáticamente el topic creando 2 particiones nuevas para equilibrarlo",
                                "4 consumidores procesan 1 partición cada uno y 2 quedan inactivos (idle)",
                                "El broker rechaza al grupo lanzando una excepción de rebalanceo al arrancar"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Dentro de un mismo Consumer Group, cada partición puede asignarse como máximo a UN consumidor a la vez para preservar el orden de lectura. Por eso el número de particiones marca el paralelismo máximo del grupo.")
                        .tipEntrevista("Si necesitas que DOS microservicios distintos reciban todos los eventos (ej. Facturación y Analítica), cada uno debe usar un `group.id` diferente.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("KFK-003")
                        .categoria(CategoriaQuiz.KAFKA)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Para qué sirve la clave (Key) de un mensaje al publicar en Apache Kafka?")
                        .opciones(
                                "Cifra el cuerpo del evento extremo a extremo usando AES-256 antes de enviarlo al broker",
                                "Indica el nombre exacto del Consumer Group que tiene permiso exclusivo para consumirlo",
                                "Es obligatoria en todos los eventos; el productor rechaza cualquier mensaje con key null",
                                "Define la partición destino para que eventos de igual clave lleguen en orden"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Ejemplo práctico: si mandas eventos de un pedido con key = \"PED-100\", Kafka calcula hash(\"PED-100\") % particiones y manda CREAR, PAGAR y ENVIAR siempre a la misma fila, asegurando que nunca se procese ENVIAR antes que PAGAR.")
                        .tipEntrevista("Advierte sobre 'hot partitions': si una sola clave genera el 80% del tráfico, esa partición se convierte en cuello de botella.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("KFK-004")
                        .categoria(CategoriaQuiz.KAFKA)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué significa configurar acks=all (o -1) en un Producer de Kafka?")
                        .opciones(
                                "El líder espera confirmación de todas las réplicas sincronizadas (ISR)",
                                "El productor envía el mensaje sin esperar confirmación para obtener menor latencia",
                                "Replica el mismo evento hacia todos los topics existentes dentro del clúster Kafka",
                                "Desactiva la compresión por lotes para escribir cada registro de forma independiente"
                        )
                        .indiceCorrecto(0)
                        .explicacion("`acks=0` (fire-and-forget), `acks=1` (solo líder) y `acks=all` (líder + todas las ISR, junto con `min.insync.replicas`). Es el trade-off clásico entre latencia y durabilidad.")
                        .tipEntrevista("Menciona `enable.idempotence=true` en el productor para evitar duplicados cuando hay reintentos de red.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("KFK-005")
                        .categoria(CategoriaQuiz.KAFKA)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("En Spring Kafka, ¿qué es una Dead Letter Topic (DLT) y cuándo se usa?")
                        .opciones(
                                "Un topic especial donde Kafka publica métricas de CPU y lag de los consumidores",
                                "Un topic alterno para aislar mensajes fallidos tras reintentos sin bloquear la partición",
                                "Un topic efímero en memoria que se elimina automáticamente al reiniciar Spring Boot",
                                "El topic interno __consumer_offsets donde el clúster almacena el progreso de lectura"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Sin manejo de errores + DLT, un 'poison pill' (mensaje envenenado) bloquearía indefinidamente al consumidor en un bucle infinito de reintentos.")
                        .tipEntrevista("En Spring Kafka puedes mencionarlo junto con `@RetryableTopic` o `DefaultErrorHandler` + `DeadLetterPublishingRecoverer`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("KFK-006")
                        .categoria(CategoriaQuiz.KAFKA)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("Con entrega 'at-least-once' en Kafka, ¿cómo evitas cobrar dos veces el mismo pago si un evento se repite?")
                        .opciones(
                                "Configurando auto.offset.reset=latest para descartar mensajes previos al arrancar",
                                "Reduciendo el topic a una sola partición para que el broker impida reenvíos de red",
                                "Haciendo el consumidor idempotente (ej. guardando eventId con UNIQUE en BD)",
                                "Cambiando acks=all por acks=0 en el productor para evitar reintentos automáticos"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Si un consumidor procesa un mensaje y cae justo antes de hacer commit del offset, Kafka volverá a entregarlo. La idempotencia garantiza que procesarlo 1 o N veces produzca el mismo resultado final.")
                        .tipEntrevista("Bonus Senior: menciona el patrón Transactional Outbox para evitar inconsistencias entre guardar en PostgreSQL y publicar en Kafka.")
                        .build(),

                // ======================= 7. PATRONES DE DISEÑO (6) =======================
                TriviaPregunta.builder()
                        .codigo("PAT-001")
                        .categoria(CategoriaQuiz.PATRONES)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es el propósito del patrón Singleton y una forma thread-safe de lograrlo en Java?")
                        .opciones(
                                "Crear una instancia distinta por cada hilo usando ThreadLocal en la clase",
                                "Clonar objetos complejos en memoria implementando la interfaz Cloneable",
                                "Crear familias de objetos compatibles mediante una fábrica abstracta central",
                                "Asegurar una única instancia global (con enum, holder estático o Spring IoC)"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Un Singleton ingenuo con `if (instancia == null)` falla con múltiples hilos. En Java moderno, Joshua Bloch recomienda un `enum` de un solo elemento o holder estático; en Spring, el contenedor ya administra beans singleton.")
                        .tipEntrevista("Advierte sobre el abuso de Singleton manual: introduce estado global oculto y complica el testing unitario si no se inyecta.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("PAT-002")
                        .categoria(CategoriaQuiz.PATRONES)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué problema resuelve el patrón creacional Builder (como TriviaPregunta.builder())?")
                        .opciones(
                                "Construye paso a paso objetos complejos evitando constructores largos confusos",
                                "Garantiza que una clase del sistema nunca pueda tener más de una instancia activa",
                                "Notifica automáticamente a múltiples suscriptores cada vez que cambia un estado",
                                "Adapta la interfaz de una librería externa incompatible para que encaje en tu código"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Ejemplo práctico: en tu proyecto usamos 'TriviaPregunta.builder().codigo(\"POO-001\").enunciado(\"...\").build()'. Así lees claramente qué dato va en cada campo en vez de adivinar qué significa el 7° String de un constructor gigante.")
                        .tipEntrevista("Ejemplos famosos en el ecosistema Java: `StringBuilder`, `HttpRequest.newBuilder()`, `ResponseEntity.ok().header(...).body(...)`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("PAT-003")
                        .categoria(CategoriaQuiz.PATRONES)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuándo conviene aplicar el patrón de comportamiento Strategy (como ModoQuizStrategy)?")
                        .opciones(
                                "Cuando necesitas limitar el pool de conexiones de base de datos a una sola instancia",
                                "Para encapsular algoritmos intercambiables en runtime evitando cadenas if/else",
                                "Cuando requieres recorrer una estructura de árbol sin exponer su representación interna",
                                "Cuando deseas añadir capas de compresión o cifrado envolviendo un flujo de entrada"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Ejemplo real en tu app: en lugar de un 'if (modo == ESTUDIO) ... else if (modo == ENTREVISTA) ...', creamos la interfaz ModoQuizStrategy y 3 clases separadas. Si mañana agregas un 4° modo, solo creas una clase nueva sin tocar las existentes.")
                        .tipEntrevista("¡Cuenta el caso real de este proyecto! En RoliCodeQuiz, EstudioStrategy, EntrevistaStrategy y RepasoErroresStrategy implementan Strategy + Factory.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("PAT-004")
                        .categoria(CategoriaQuiz.PATRONES)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuál es la diferencia esencial entre Factory Method y Abstract Factory?")
                        .opciones(
                                "Son exactamente el mismo patrón con nombres distintos según el lenguaje utilizado",
                                "Factory Method es un patrón estructural y Abstract Factory es de comportamiento",
                                "Factory Method crea un producto; Abstract Factory crea familias compatibles",
                                "Abstract Factory solo puede crear instancias singleton gestionadas por reflexión"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Factory Method resuelve 'qué implementación concreta crear' (ej. pasarela de pago). Abstract Factory garantiza coherencia entre múltiples objetos relacionados (ej. tema Oscuro: BotonOscuro + InputOscuro + ModalOscuro).")
                        .tipEntrevista("Conocer la categoría GoF (Creacionales, Estructurales, Comportamiento) ayuda a responder con orden y seguridad.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("PAT-005")
                        .categoria(CategoriaQuiz.PATRONES)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué patrón estructural añade comportamiento extra dinámicamente sin modificar la clase original?")
                        .codigoEjemplo("InputStream stream = new BufferedInputStream(\n    new FileInputStream(\"datos.txt\")\n);")
                        .opciones(
                                "Singleton",
                                "Observer",
                                "Prototype",
                                "Decorator"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Sintaxis explicada: 'new BufferedInputStream(new FileInputStream(\"datos.txt\"))' envuelve el lector de archivos básico dentro de un 'decorador' con búfer en memoria para leer más rápido, sin cambiar la interfaz InputStream.")
                        .tipEntrevista("Distingue Decorator (añade funcionalidad manteniendo la misma interfaz) de Adapter (traduce una interfaz incompatible a otra).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("PAT-006")
                        .categoria(CategoriaQuiz.PATRONES)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("¿Qué patrón estructural usa Spring internamente para @Transactional, @Cacheable y @Async?")
                        .opciones(
                                "Proxy (JDK Dynamic Proxy / CGLIB)",
                                "Prototype con clonación profunda",
                                "Flyweight para compartir instancias",
                                "Memento para restaurar estados"
                        )
                        .indiceCorrecto(0)
                        .explicacion("El patrón Proxy interpone un sustituto con la misma interfaz que intercepta las llamadas al objeto real para ejecutar lógica transversal (abrir/cerrar transacciones, validar seguridad, consultar caché).")
                        .tipEntrevista("Conectar Patrones GoF con cómo funciona Spring por debajo (Proxy para AOP, Template Method en JdbcTemplate, Front Controller en DispatcherServlet) te posiciona como Senior.")
                        .build(),

                // ======================= 8. SQL & CONSULTAS (6) =======================
                TriviaPregunta.builder()
                        .codigo("SQL-001")
                        .categoria(CategoriaQuiz.SQL)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la diferencia práctica entre INNER JOIN y LEFT JOIN en SQL?")
                        .codigoEjemplo("SELECT c.nombre, p.id\nFROM clientes c\nLEFT JOIN pedidos p ON p.cliente_id = c.id;")
                        .opciones(
                                "LEFT JOIN retorna únicamente los clientes que tienen al menos un pedido registrado",
                                "INNER trae solo coincidencias; LEFT conserva toda la tabla izquierda con NULL",
                                "LEFT JOIN aplica automáticamente DISTINCT para eliminar cualquier fila duplicada",
                                "INNER JOIN siempre ejecuta un producto cartesiano completo antes de evaluar el ON"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Sintaxis paso a paso: 'LEFT JOIN pedidos p ON p.cliente_id = c.id' trae TODOS los clientes de la izquierda aunque no tengan pedidos (sus columnas de pedido salen NULL). Si agregas 'WHERE p.id IS NULL', encuentras clientes que nunca han comprado.")
                        .tipEntrevista("¡Ojo con la trampa! Si filtras una columna de la tabla derecha en el `WHERE` (ej. `WHERE p.estado = 'PAGADO'`), conviertes el LEFT JOIN en un INNER JOIN; ese filtro debe ir en el `ON`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SQL-002")
                        .categoria(CategoriaQuiz.SQL)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la diferencia entre WHERE y HAVING en una consulta con GROUP BY?")
                        .codigoEjemplo("SELECT categoria, COUNT(*) AS total\nFROM productos\nWHERE activo = true\nGROUP BY categoria\nHAVING COUNT(*) > 5;")
                        .opciones(
                                "Son cláusulas equivalentes que el motor SQL reescribe de la misma forma al compilar",
                                "HAVING se evalúa antes que FROM para reducir las tablas leídas desde disco",
                                "WHERE filtra filas antes de agrupar; HAVING filtra grupos tras agregar",
                                "WHERE solo admite columnas numéricas y HAVING solo admite funciones de texto"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Sintaxis paso a paso: primero 'WHERE activo = true' descarta productos inactivos uno por uno; luego 'GROUP BY categoria' arma grupos; al final 'HAVING COUNT(*) > 5' solo muestra categorías con más de 5 productos.")
                        .tipEntrevista("Recitar el orden lógico de ejecución SQL (FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY) responde de golpe 3 preguntas típicas de entrevista.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SQL-003")
                        .categoria(CategoriaQuiz.SQL)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Por qué agregar demasiados índices a una tabla SQL puede degradar el rendimiento?")
                        .opciones(
                                "Porque impiden que el optimizador ejecute consultas SELECT con cláusula ORDER BY",
                                "Porque PostgreSQL bloquea la tabla completa al superar el límite de dos índices",
                                "Porque al crear índices secundarios se desactivan automáticamente las claves foráneas",
                                "Aceleran lecturas, pero encarecen cada INSERT/UPDATE/DELETE y consumen disco"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Un índice B-Tree reduce búsquedas de O(n) (Seq Scan) a O(log n) (Index Scan), pero tiene costo en escrituras y almacenamiento. Usa `EXPLAIN ANALYZE` para validar si el optimizador realmente lo usa.")
                        .tipEntrevista("Menciona índices compuestos y el principio del prefijo izquierdo: un índice en `(cliente_id, fecha)` sirve para filtrar por `cliente_id` o ambos, pero no eficientemente solo por `fecha`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SQL-004")
                        .categoria(CategoriaQuiz.SQL)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué significa cada letra de las propiedades ACID en transacciones relacionales?")
                        .opciones(
                                "Atomicity, Consistency, Isolation, Durability",
                                "Async, Cached, Indexed, Distributed",
                                "Authentication, Confidentiality, Integrity, Delivery",
                                "Auto-increment, Commit, Insert, Delete"
                        )
                        .indiceCorrecto(0)
                        .explicacion("ACID garantiza confiabilidad en operaciones críticas como transferencias bancarias: si falla el abono tras el cargo, Atomicity revierte todo (ROLLBACK) y Durability asegura que un COMMIT sobreviva a un apagón.")
                        .tipEntrevista("Conéctalo con Spring: `@Transactional` coordina el inicio, commit y rollback de la transacción ACID contra PostgreSQL.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SQL-005")
                        .categoria(CategoriaQuiz.SQL)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Por qué suele preferirse UNION ALL sobre UNION cuando no necesitas eliminar duplicados?")
                        .opciones(
                                "Porque UNION ALL ordena alfabéticamente el resultado final sin usar ORDER BY",
                                "UNION hace un sort/hash costoso para quitar duplicados; UNION ALL no",
                                "Porque UNION no soporta combinar columnas de tipo VARCHAR con distinto tamaño",
                                "Porque UNION ALL evita verificar que ambas consultas tengan el mismo número de columnas"
                        )
                        .indiceCorrecto(1)
                        .explicacion("`UNION` implica una operación implícita de `DISTINCT` sobre todo el conjunto combinado, consumiendo CPU y memoria extra. Si las consultas ya son disjuntas, `UNION ALL` evita ese costo.")
                        .tipEntrevista("Buen detalle de optimización SQL que demuestra que piensas en el plan de ejecución.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SQL-006")
                        .categoria(CategoriaQuiz.SQL)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("¿Qué ventaja ofrece ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salario DESC) frente a GROUP BY?")
                        .codigoEjemplo("SELECT nombre, dept, salario,\n  ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salario DESC) AS pos\nFROM empleados;")
                        .opciones(
                                "Colapsa todas las filas de cada departamento en un único registro con el salario máximo",
                                "Elimina la necesidad de crear índices sobre las columnas usadas en el ORDER BY",
                                "Calcula rankings por grupo sin colapsar las filas individuales",
                                "Permite modificar registros en paralelo bloqueando únicamente una partición de la tabla"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Sintaxis paso a paso: 'PARTITION BY dept' agrupa mentalmente por departamento sin borrar filas, 'ORDER BY salario DESC' ordena de mayor a menor y 'ROW_NUMBER()' numera 1, 2, 3... Así sacas el Top 3 salarios por departamento fácilmente.")
                        .tipEntrevista("Conoce la diferencia entre `ROW_NUMBER()` (1,2,3,4), `RANK()` (1,2,2,4) y `DENSE_RANK()` (1,2,2,3) ante empates.")
                        .build(),

                // ======================= 9. SEGURIDAD, HASH & AUTH (6) =======================
                TriviaPregunta.builder()
                        .codigo("SEC-001")
                        .categoria(CategoriaQuiz.SEGURIDAD)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Por qué debes guardar contraseñas con BCrypt o Argon2 y nunca con SHA-256 o MD5?")
                        .opciones(
                                "Porque BCrypt es reversible y permite recuperar la clave original si el usuario la olvida",
                                "Porque SHA-256 fue eliminado de la librería estándar de criptografía en Java 21",
                                "Porque BCrypt cifra la contraseña con una clave simétrica AES gestionada por Spring",
                                "Son lentos a propósito y usan salt único, frenando fuerza bruta y rainbow tables"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Ejemplo real: si dos usuarios ponen '123456', con SHA-256 tendrían el mismo hash y un atacante lo descubre en milisegundos. Con BCrypt, cada usuario recibe un Salt aleatorio distinto y cada intento cuesta tiempo de CPU, frenando ataques masivos.")
                        .tipEntrevista("En Spring Security menciona `BCryptPasswordEncoder` (o `DelegatingPasswordEncoder` / `Argon2PasswordEncoder`) y aclara: hashing ≠ cifrado ≠ encoding (Base64).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SEC-002")
                        .categoria(CategoriaQuiz.SEGURIDAD)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("En un JWT estándar (header.payload.signature), ¿el contenido del payload está cifrado?")
                        .opciones(
                                "No, solo va en Base64URL; la firma asegura integridad, no confidencialidad",
                                "Sí, el payload viaja cifrado con AES-256 usando la clave secreta del servidor",
                                "Sí, el payload se hashea con BCrypt para que ningún cliente pueda decodificarlo",
                                "No viaja en el token: el cliente solo recibe un identificador opaco consultado en BD"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Ejemplo real: pega cualquier JWT en jwt.io y verás el JSON del payload en texto claro porque Base64URL es solo codificación, no cifrado. La 3ª parte (signature) solo sirve para que el servidor detecte si alguien manipuló el token.")
                        .tipEntrevista("Menciona tiempos cortos para Access Token + Refresh Token con rotación, y cookies `HttpOnly; Secure; SameSite` frente a `localStorage` para mitigar XSS.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SEC-003")
                        .categoria(CategoriaQuiz.SEGURIDAD)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cómo se previene eficazmente una vulnerabilidad de SQL Injection en Java / Spring Data JPA?")
                        .codigoEjemplo("// MAL: \"SELECT * FROM users WHERE email = '\" + email + \"'\"\n// BIEN: consulta parametrizada / PreparedStatement")
                        .opciones(
                                "Codificando el parámetro en Base64 antes de concatenarlo dentro de la cadena SQL",
                                "Usando consultas parametrizadas (PreparedStatement, JPQL con :param o JPA)",
                                "Cambiando los endpoints sensibles de método GET a POST con cuerpo JSON",
                                "Validando la longitud máxima del campo únicamente con atributos HTML en el navegador"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Sintaxis explicada: si concatenas \"WHERE email = '\" + email + \"'\" y el usuario escribe \"' OR '1'='1\", rompe tu SQL. Con parámetros enlazados (findByEmail o :email), la BD trata ese texto como un dato inofensivo, nunca como comando SQL.")
                        .tipEntrevista("Señala que incluso usando JPA puedes introducir SQL Injection si construyes JPQL o nativeQuery concatenando strings con `+`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SEC-004")
                        .categoria(CategoriaQuiz.SEGURIDAD)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuál es la diferencia entre Autenticación (401) y Autorización (403) en Spring Security?")
                        .opciones(
                                "401 indica que el endpoint no existe y 403 indica que el cuerpo JSON es inválido",
                                "Ambos códigos son sinónimos y Spring Security los intercambia según el método HTTP",
                                "401 valida quién eres (identidad); 403 valida si tienes permisos para el recurso",
                                "401 valida los roles del usuario y 403 indica que el servidor falló al firmar el JWT"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Si un usuario envía un JWT válido de rol `USER` a un endpoint protegido con `@PreAuthorize(\"hasRole('ADMIN')\")`, está autenticado pero NO autorizado -> responde `403 Forbidden`.")
                        .tipEntrevista("Esta distinción (401 vs 403) es pregunta obligada en casi todas las entrevistas backend y fullstack.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SEC-005")
                        .categoria(CategoriaQuiz.SEGURIDAD)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué es CORS y por qué aparece cuando tu frontend corre en :5173 y Spring Boot en :8080?")
                        .opciones(
                                "Es un firewall del sistema operativo Linux que bloquea peticiones desde Postman o curl",
                                "Es un protocolo de cifrado TLS que reemplaza el certificado HTTPS en entornos locales",
                                "Es un ataque de inyección de scripts XSS dirigido a robar cookies del navegador",
                                "Regla del navegador que exige permiso del backend para leer respuestas de otro origen"
                        )
                        .indiceCorrecto(3)
                        .explicacion("El origen se compone de protocolo + dominio + puerto. Por eso `http://localhost:5173` y `http://localhost:8080` son orígenes distintos. El backend debe responder las cabeceras CORS (y las preflight `OPTIONS`) sin usar `*` combinado con credenciales.")
                        .tipEntrevista("Aclara que CORS lo aplica el navegador (por eso `curl` o Postman no muestran errores CORS) y nunca reemplaza la autenticación del backend.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SEC-006")
                        .categoria(CategoriaQuiz.SEGURIDAD)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("¿Qué protege la cabecera Content-Security-Policy (CSP) configurada en SecurityHeadersFilter?")
                        .opciones(
                                "Restringe qué scripts, estilos o iframes carga el navegador, mitigando XSS y clickjacking",
                                "Cifra el tráfico SQL entre el backend Spring Boot y el servidor de PostgreSQL",
                                "Reemplaza la validación de firma de los tokens JWT en los endpoints privados",
                                "Limita automáticamente el número de peticiones por minuto de cada dirección IP"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Con `script-src 'self'` y `frame-ancestors 'none'`, aunque un atacante lograra inyectar un `<script>` externo o meter tu web en un `<iframe>`, el navegador bloquea la ejecución.")
                        .tipEntrevista("¡Puedes presumir tu propio proyecto! Comenta que en tu portafolio implementaste un `OncePerRequestFilter` con CSP, HSTS, X-Frame-Options y X-Content-Type-Options.")
                        .build(),

                // ======================= 10. REST, MICROSERVICIOS & DEVOPS (12) =======================
                TriviaPregunta.builder()
                        .codigo("API-001")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("En APIs REST, ¿qué significa que un método HTTP como PUT o DELETE sea idempotente?")
                        .opciones(
                                "Que siempre responde 200 OK desde caché sin volver a consultar el servidor",
                                "Enviarlo 1 o N veces seguidas deja el recurso en el mismo estado final",
                                "Que el servidor rechaza automáticamente la segunda petición con código 409",
                                "Que el método no puede recibir cuerpo JSON ni modificar registros en la BD"
                        )
                        .indiceCorrecto(1)
                        .explicacion("`GET`, `PUT` y `DELETE` son idempotentes por especificación. `POST` no lo es (reintentar un POST de pago sin una `Idempotency-Key` puede cobrar dos veces). `PUT` reemplaza el recurso completo; `PATCH` actualiza parcialmente.")
                        .tipEntrevista("Saber distinguir `PUT` vs `PATCH` e idempotencia ante reintentos de red es clave para vacantes Java Backend.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-002")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué diferencia hay entre git merge y git rebase al integrar cambios de main en tu rama?")
                        .opciones(
                                "git rebase elimina los commits del repositorio remoto sin resolver conflictos locales",
                                "git merge solo funciona cuando no existe ningún archivo modificado en ambas ramas",
                                "merge crea un commit de unión; rebase reaplica tus commits en historial lineal",
                                "Ambos generan exactamente el mismo árbol de commits y los mismos hashes SHA-1"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Rebase genera un historial limpio y lineal, pero reescribe hashes de commits. Regla de oro: nunca hagas `rebase` sobre ramas compartidas públicas (`main`, `develop`) porque obligaría a `push --force` y rompería el trabajo del equipo.")
                        .tipEntrevista("Citar la regla de oro de no hacer rebase en ramas compartidas demuestra experiencia real trabajando en equipo.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-003")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué problema resuelve el patrón Circuit Breaker (Resilience4j) en microservicios?")
                        .opciones(
                                "Balancea el tráfico DNS entre múltiples regiones geográficas de manera equitativa",
                                "Cifra las llamadas HTTP internas entre microservicios mediante certificados mutuos",
                                "Reemplaza la base de datos relacional por un broker de eventos en memoria local",
                                "Evita fallos en cascada cortando llamadas a servicios caídos con fallback rápido"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Si el Servicio B tarda 30s en responder, los hilos del Servicio A se saturan esperando y cae todo el sistema. El Circuit Breaker 'abre el circuito' al detectar alta tasa de errores y protege los recursos del llamador.")
                        .tipEntrevista("Nombra los 3 estados del Circuit Breaker: `CLOSED` (normal), `OPEN` (fallo rápido / fallback) y `HALF_OPEN` (prueba controlada de recuperación).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-004")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("En el patrón Cache-Aside (Redis + @Cacheable en Spring), ¿qué pasa cuando ocurre un cache miss?")
                        .opciones(
                                "La app consulta la BD, guarda el resultado en Redis con TTL y lo devuelve",
                                "La API responde inmediatamente 404 Not Found para proteger la base de datos",
                                "Redis abre una conexión JDBC directa contra PostgreSQL para traer la fila",
                                "Spring deshabilita @Cacheable en el bean y reinicia el pool de conexiones"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Cache-Aside es el patrón más común: en *cache hit* responde en milisegundos desde Redis; en *cache miss* va a BD y rellena la caché. Al actualizar o borrar datos usa `@CacheEvict` o `@CachePut` para evitar datos obsoletos.")
                        .tipEntrevista("Menciona siempre el TTL (Time-To-Live) y la estrategia de invalidación de caché, porque 'invalidar caché' es uno de los problemas clásicos en producción.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-005")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Por qué se recomienda un Dockerfile Multi-Stage para empaquetar aplicaciones Spring Boot?")
                        .codigoEjemplo("FROM maven:3.9-eclipse-temurin-21 AS build\n...\nFROM eclipse-temurin:21-jre-alpine\nCOPY --from=build /app/target/*.jar app.jar")
                        .opciones(
                                "Permite ejecutar PostgreSQL y Spring Boot dentro del mismo proceso principal",
                                "Compila con JDK/Maven y copia solo el .jar a un JRE ligero y seguro",
                                "Es obligatorio en Docker porque las imágenes de Java 21 no aceptan un solo FROM",
                                "Evita declarar variables de entorno de producción incrustándolas en la imagen"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Sintaxis explicada: la etapa 'AS build' usa Maven + JDK (~600 MB) para compilar tu .jar. Luego 'COPY --from=build' copia SOLO el archivo app.jar a una imagen alpina con JRE (~150 MB), dejando fuera código fuente y herramientas de compilación.")
                        .tipEntrevista("Bonus: mencionar correr el contenedor con usuario no-root (`USER appuser`) demuestra mentalidad DevSecOps.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-006")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("¿Cuándo conviene comunicación asíncrona por eventos (Kafka) frente a HTTP/REST síncrono?")
                        .opciones(
                                "Siempre que necesites respuesta inmediata en el mismo milisegundo, como un login",
                                "Cuando el sistema es un monolito pequeño con una sola base de datos compartida",
                                "Para desacoplar servicios, absorber picos y disparar múltiples reacciones",
                                "Para reemplazar todas las consultas GET paginadas que realiza el frontend móvil"
                        )
                        .indiceCorrecto(2)
                        .explicacion("HTTP/REST es ideal para consultas y comandos que requieren respuesta inmediata. Los eventos (Kafka) brillan en flujos desacoplados y tolerantes a fallos, a cambio de abrazar consistencia eventual y mayor complejidad operativa.")
                        .tipEntrevista("Nunca digas 'microservicios y Kafka siempre son mejores': un Senior evalúa trade-offs (monolito modular vs microservicios, consistencia fuerte vs eventual).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-007")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("En los códigos de estado HTTP, ¿qué indica cada familia (2xx, 3xx, 4xx, 5xx)?")
                        .opciones(
                                "2xx error de cliente, 3xx éxito, 4xx redirección, 5xx recurso creado",
                                "2xx éxito, 3xx error de red, 4xx error del servidor, 5xx error del cliente",
                                "2xx redirección, 3xx caché válida, 4xx timeout, 5xx validación de formulario",
                                "2xx éxito, 3xx redirección, 4xx error del cliente, 5xx error del servidor"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Distinguir 4xx (culpa de la petición del cliente: reintentar igual no lo arregla) de 5xx (fallo en servidor o infraestructura: a menudo reintentable con backoff) es esencial para APIs y observabilidad.")
                        .tipEntrevista("Memoriza los indispensables: `200 OK`, `201 Created`, `204 No Content`, `400`, `401`, `403`, `404`, `409`, `429`, `500`, `502`, `503`, `504`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-008")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué códigos HTTP devuelve una API RESTful al crear un recurso (POST) y al borrarlo sin cuerpo (DELETE)?")
                        .opciones(
                                "201 Created al crear y 204 No Content al borrar sin cuerpo",
                                "200 OK al crear y 404 Not Found al confirmar que el borrado se completó",
                                "202 Accepted al crear y 301 Moved Permanently al eliminar el registro",
                                "204 No Content al crear y 500 Internal Server Error cuando el cuerpo va vacío"
                        )
                        .indiceCorrecto(0)
                        .explicacion("En Spring Boot puedes usar `ResponseEntity.status(HttpStatus.CREATED).body(dto)` para `201` y `ResponseEntity.noContent().build()` para `204`.")
                        .tipEntrevista("También conoce `202 Accepted` para operaciones asíncronas que se encolan (ej. generar un reporte pesado o publicar un evento en Kafka).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-009")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué representa cada código de error 4xx: 400, 409, 422 y 429?")
                        .opciones(
                                "Todos indican expiración del token JWT con distintos niveles de severidad",
                                "400 petición inválida, 409 conflicto, 422 error semántico, 429 rate limit",
                                "400 ruta inexistente, 409 servidor saturado, 422 sin permisos, 429 timeout",
                                "400 método prohibido, 409 JSON malformado, 422 recurso borrado, 429 error SSL"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Elegir códigos 4xx precisos permite que el frontend o app móvil reaccione bien (por ejemplo, ante `429` leer la cabecera `Retry-After` y esperar; ante `409` avisar que el correo ya existe).")
                        .tipEntrevista("Si un cliente intenta registrar un usuario con un correo duplicado, devolver `409 Conflict` es mucho más profesional que un `500` por excepción SQL.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-010")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("En producción detrás de un proxy/gateway, ¿qué diferencia hay entre 500, 502, 503 y 504?")
                        .opciones(
                                "500 indica JSON inválido, 502 token vencido, 503 sin rol admin y 504 ruta inexistente",
                                "Los cuatro códigos significan exactamente lo mismo: caída física del disco de BD",
                                "500 error interno, 502 bad gateway, 503 no disponible, 504 gateway timeout",
                                "500 timeout de red, 502 conflicto de datos, 503 rate limit y 504 error de CORS"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Cuando usas proxies/gateways (Nginx, Vercel, API Gateway -> Railway), un `502`/`504` suele indicar que el proxy no recibió respuesta válida o a tiempo del backend Spring Boot.")
                        .tipEntrevista("Saber leer estos 4 códigos en producción te ahorra horas al diagnosticar incidentes entre frontend, API Gateway y microservicios.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-011")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál de estas rutas sigue correctamente las convenciones de una API RESTful?")
                        .opciones(
                                "POST /api/crearNuevoProducto y GET /api/obtenerTodosLosProductos",
                                "GET /api/borrarProducto/15 y POST /api/actualizarSoloPrecioProducto",
                                "POST /api/accion?tipo=consultar&id=15&operacion=leerDetalle",
                                "POST /api/productos, GET /api/productos/{id} y DELETE /api/productos/{id}"
                        )
                        .indiceCorrecto(3)
                        .explicacion("En RESTful las URLs representan **recursos** (sustantivos en plural), la acción la indica el **método HTTP** (`GET/POST/PUT/PATCH/DELETE`), `@PathVariable` identifica un recurso específico (`/productos/15`) y `@RequestParam` sirve para filtros y paginación (`?page=0&size=20`).")
                        .tipEntrevista("Menciona también el principio **Stateless**: cada petición lleva toda la información necesaria (ej. JWT) sin depender de sesiones guardadas en RAM del servidor, permitiendo escalar horizontalmente.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-012")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Para qué sirve @RestControllerAdvice junto con @ExceptionHandler en Spring Boot?")
                        .codigoEjemplo("@RestControllerAdvice\npublic class GlobalExceptionHandler {\n  @ExceptionHandler(RecursoNoEncontradoException.class)\n  public ProblemDetail handleNotFound(RecursoNoEncontradoException ex) {\n    return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());\n  }\n}")
                        .opciones(
                                "Optimiza automáticamente las consultas JPQL convirtiéndolas a SQL nativo",
                                "Centraliza errores de controllers en JSON estándar sin exponer stack traces",
                                "Reemplaza @RestController en todas las clases que devuelven ResponseEntity",
                                "Desactiva las validaciones @Valid para manejar manualmente cada campo nulo"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Sintaxis explicada: '@RestControllerAdvice' vigila todos tus controllers. Si cualquiera lanza RecursoNoEncontradoException, '@ExceptionHandler' la atrapa y devuelve un JSON limpio 404 (ProblemDetail) sin filtrar rutas ni errores internos de Java.")
                        .tipEntrevista("Mencionar `ProblemDetail` (soporte nativo desde Spring Boot 3 / RFC 7807) demuestra que estás actualizado con Spring moderno.")
                        .build(),

                // ======================= 11. EXPLICARLO FÁCIL / HABILIDADES BLANDAS (8) =======================
                TriviaPregunta.builder()
                        .codigo("EXP-001")
                        .categoria(CategoriaQuiz.COMUNICACION)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("Si un entrevistador te pide explicar qué es una API REST a alguien que NO sabe programar, ¿qué ejemplo real funciona mejor?")
                        .opciones(
                                "Un mesero que lleva tu pedido a la cocina y te trae el plato sin entrar tú",
                                "Un cable de fibra óptica que convierte código Java directamente en tablas SQL",
                                "Una carpeta compartida donde cualquier cliente edita la base de datos a mano",
                                "Un antivirus que bloquea automáticamente todas las peticiones del navegador"
                        )
                        .indiceCorrecto(0)
                        .explicacion("La analogía del mesero explica en 10 segundos el contrato (menú = endpoints), la seguridad (no entras a la cocina = BD protegida) y la respuesta (plato = JSON).")
                        .tipEntrevista("Después de dar el ejemplo cotidiano, remata con 1 frase técnica: 'En nuestro caso, la app móvil pide datos al mesero (Spring Boot) y recibe JSON'.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("EXP-002")
                        .categoria(CategoriaQuiz.COMUNICACION)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué ejemplo cotidiano explica mejor el Polimorfismo a una persona sin conocimientos de programación?")
                        .opciones(
                                "Guardar una contraseña cifrada dentro de una caja fuerte con llave única",
                                "Un botón 'Encender' universal que cada aparato ejecuta a su manera",
                                "Copiar exactamente el mismo documento en varias carpetas del escritorio",
                                "Ordenar una lista de teléfonos alfabéticamente antes de buscar un nombre"
                        )
                        .indiceCorrecto(1)
                        .explicacion("El control remoto universal (o el pedal de acelerador en un auto eléctrico vs gasolina) ilustra perfecto: misma acción/interfaz, distinto comportamiento interno según el objeto.")
                        .tipEntrevista("Evita jerga como 'vtable' o 'dynamic dispatch' cuando te pidan explicarlo a negocio; usa el ejemplo simple y luego ofrece profundizar si lo desean.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("EXP-003")
                        .categoria(CategoriaQuiz.COMUNICACION)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cómo le explicarías a un gerente de negocio por qué usamos Apache Kafka (eventos asíncronos) al confirmar una compra?")
                        .opciones(
                                "Porque obliga al cliente a esperar en pantalla hasta imprimir su factura física",
                                "Porque reemplaza la base de datos relacional para no guardar historial de ventas",
                                "Como una cafetería con ticket: cobras rápido y cocina/factura trabajan en paralelo",
                                "Porque cifra las tarjetas bancarias sin necesidad de conectarse a internet"
                        )
                        .indiceCorrecto(2)
                        .explicacion("El ticket de cafetería muestra el valor de negocio: el cliente recibe confirmación inmediata, y si el sistema de correos o facturación está lento, la fila de caja no se detiene.")
                        .tipEntrevista("Al hablar con negocio o PMs, siempre conecta la tecnología con el impacto real: velocidad para el usuario, menos caídas y capacidad para picos de venta.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("EXP-004")
                        .categoria(CategoriaQuiz.COMUNICACION)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué ejemplo sencillo explica la diferencia entre Hashing de contraseñas (BCrypt) y Cifrado reversible?")
                        .opciones(
                                "Hashing es escribir una nota en inglés y cifrado es escribirla en español",
                                "Hashing guarda la contraseña en texto plano en dos servidores al mismo tiempo",
                                "Hashing comprime la contraseña en un archivo ZIP que el admin puede abrir",
                                "Cifrado es una caja con llave; hashing es una licuadora que no puedes deshacer"
                        )
                        .indiceCorrecto(3)
                        .explicacion("Si alguien roba el licuado (hash), no puede reconstruir la fresa original (contraseña). Para validar login, licuas lo que escribió el usuario y comparas si da el mismo resultado.")
                        .tipEntrevista("Esta analogía de la licuadora demuestra claridad mental: deja clarísimo por qué ni siquiera los programadores pueden 'ver' tu contraseña.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("EXP-005")
                        .categoria(CategoriaQuiz.COMUNICACION)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cómo explicarías qué es un Índice en SQL a alguien que no trabaja en tecnología?")
                        .opciones(
                                "El índice alfabético de un libro de mil páginas para no leer hoja por hoja",
                                "Un respaldo diario en la nube que duplica el servidor cada madrugada",
                                "Un filtro de seguridad que impide a usuarios externos ver ciertas columnas",
                                "Una regla que borra automáticamente los registros antiguos cada mes"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Además la misma analogía explica el costo: si agregas muchas páginas nuevas al libro (INSERT/UPDATE), también tienes que actualizar todos los índices que creaste.")
                        .tipEntrevista("Usar una analogía que además explica el trade-off (lectura rápida vs escritura más costosa) impresiona mucho en entrevistas.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("EXP-006")
                        .categoria(CategoriaQuiz.COMUNICACION)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué ejemplo de la vida diaria explica mejor para qué sirve una Caché (Redis) en una aplicación?")
                        .opciones(
                                "Contratar una empresa de mudanza cada vez que necesitas un lápiz nuevo",
                                "Dejar en tu escritorio las herramientas frecuentes en vez de bajar a la bodega",
                                "Tirar a la basura los archivos viejos para que la oficina se vea más limpia",
                                "Cerrar la tienda completa durante una hora para contar el inventario físico"
                        )
                        .indiceCorrecto(1)
                        .explicacion("El escritorio (RAM/Redis) es pequeño pero instantáneo; la bodega (PostgreSQL) guarda todo pero tarda más en ir y venir. Si cambia algo en bodega, actualizas tu escritorio (invalidación).")
                        .tipEntrevista("Remata mencionando cuándo NO cachear: datos que cambian cada segundo como el saldo exacto de una cuenta bancaria.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("EXP-007")
                        .categoria(CategoriaQuiz.COMUNICACION)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cómo le explicarías el patrón Circuit Breaker a un Product Manager preocupado por caídas de proveedores externos?")
                        .opciones(
                                "Es un botón manual para reiniciar la base de datos cuando hay muchos usuarios",
                                "Es un reporte semanal por correo que resume cuántos clientes compraron",
                                "Como la pastilla térmica de casa: corta un cuarto con fallo para salvar el resto",
                                "Es una copia exacta del sitio web alojada en el teléfono de cada cliente"
                        )
                        .indiceCorrecto(2)
                        .explicacion("Si el proveedor de envíos se cae, el Circuit Breaker 'baja la pastilla' temporalmente y muestra un mensaje amable o tarifa estimada, evitando que se caiga toda tu tienda.")
                        .tipEntrevista("Comunicar resiliencia como 'proteger la experiencia del cliente aunque falle un tercero' habla el idioma de negocio.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("EXP-008")
                        .categoria(CategoriaQuiz.COMUNICACION)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué ejemplo cotidiano ilustra mejor la Inyección de Dependencias y programar contra Interfaces?")
                        .opciones(
                                "Soldar directamente el cable de la licuadora a los cables internos de la pared",
                                "Construir una casa nueva cada vez que quieres cambiar un foco fundido",
                                "Escribir el manual de usuario después de haber vendido el electrodoméstico",
                                "Un enchufe estándar que permite cambiar de aparato sin tocar la instalación"
                        )
                        .indiceCorrecto(3)
                        .explicacion("El enchufe es la interfaz; la licuadora o cafetera son las implementaciones intercambiables (ej. Stripe o MercadoPago, o un Mock en pruebas). Puedes cambiar una sin romper la pared.")
                        .tipEntrevista("Esta analogía conecta en una sola imagen Interfaces, DIP (SOLID), Inyección de Dependencias y por qué facilita el testing con Mockito.")
                        .build()
        );
    }
}
