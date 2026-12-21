package com.portafolio.web.quiz.seed;

import com.portafolio.web.quiz.model.CategoriaQuiz;
import com.portafolio.web.quiz.model.DificultadQuiz;
import com.portafolio.web.quiz.model.TriviaPregunta;
import com.portafolio.web.quiz.repository.TriviaPreguntaRepository;
import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Precarga idempotente del banco inicial de preguntas de entrevista técnica en H2 / Supabase.
 * Verifica por código único antes de insertar para evitar duplicados al reiniciar el servidor.
 */
@Component
public class TriviaDataSeeder implements ApplicationRunner {

    private final TriviaPreguntaRepository preguntaRepository;

    public TriviaDataSeeder(TriviaPreguntaRepository preguntaRepository) {
        this.preguntaRepository = preguntaRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        for (TriviaPregunta pregunta : bancoInicial()) {
            if (!preguntaRepository.existsByCodigo(pregunta.getCodigo())) {
                preguntaRepository.save(pregunta);
            }
        }
    }

    private List<TriviaPregunta> bancoInicial() {
        return List.of(
                // ======================= 1. POO & SOLID =======================
                TriviaPregunta.builder()
                        .codigo("POO-001")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la diferencia principal entre una interfaz y una clase abstracta en Java moderno (Java 8+)?")
                        .opciones(
                                "Las interfaces no pueden tener ningún método con implementación",
                                "Una clase puede implementar múltiples interfaces, pero solo heredar de una clase abstracta que además puede tener estado mutable y constructores",
                                "Las clases abstractas no pueden tener métodos concretos",
                                "Las interfaces se instancian con 'new' directamente sin clase anónima"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Desde Java 8 las interfaces admiten métodos default y static, pero no pueden tener atributos de instancia mutables ni constructores. La herencia múltiple de tipos solo se logra con interfaces.")
                        .tipEntrevista("Menciona cuándo prefieres composición + interfaces frente a herencia: para desacoplar contratos y facilitar el testing con mocks.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-002")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué pilar de la POO permite que una referencia de tipo 'Notificador' ejecute el método enviar() de 'EmailNotificador' o 'SmsNotificador' en tiempo de ejecución?")
                        .codigoEjemplo("Notificador n = new SmsNotificador();\nn.enviar(\"Hola\");")
                        .opciones(
                                "Encapsulamiento",
                                "Polimorfismo dinámico (Dynamic Dispatch)",
                                "Sobrecarga estática (Overloading)",
                                "Serialización"
                        )
                        .indiceCorrecto(1)
                        .explicacion("El polimorfismo en tiempo de ejecución (sobrescritura/@Override) permite que la JVM resuelva qué implementación ejecutar según el objeto real en memoria, no el tipo de la variable.")
                        .tipEntrevista("Distingue claramente sobrecarga (compile-time, misma clase, distintos parámetros) de sobrescritura (runtime, herencia/interfaz).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-003")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué principio SOLID se viola cuando una subclase 'Cuadrado' rompe el comportamiento esperado de 'Rectangulo' al sobrescribir setAncho() y setAlto()?")
                        .opciones(
                                "Single Responsibility Principle (SRP)",
                                "Open/Closed Principle (OCP)",
                                "Liskov Substitution Principle (LSP)",
                                "Interface Segregation Principle (ISP)"
                        )
                        .indiceCorrecto(2)
                        .explicacion("El Principio de Sustitución de Liskov establece que cualquier subtipo debe poder sustituir a su tipo base sin alterar las propiedades ni invariantes esperadas por el cliente.")
                        .tipEntrevista("El ejemplo clásico Rectángulo/Cuadrado o Ave/Pingüino que lanza UnsupportedOperationException en volar() es favorito de entrevistadores.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-004")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cómo aplica Spring Boot el principio de Inversión de Dependencias (DIP) de SOLID?")
                        .opciones(
                                "Instanciando clases concretas con 'new' dentro de cada método del servicio",
                                "Haciendo que los módulos de alto nivel dependan de interfaces/abstracciones inyectadas por constructor en lugar de implementaciones concretas",
                                "Obligando a que todas las clases hereden de Object",
                                "Convirtiendo todos los atributos en públicos y estáticos"
                        )
                        .indiceCorrecto(1)
                        .explicacion("DIP dice que módulos de alto nivel no deben depender de módulos de bajo nivel, sino ambos de abstracciones. En Spring, inyectar interfaces (como ModoQuizStrategy o un Repository) cumple DIP.")
                        .tipEntrevista("Aclara la diferencia: DIP es el principio de diseño, IoC es el patrón arquitectónico y DI es la técnica concreta de implementación.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-005")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Por qué suele recomendarse 'favorecer composición sobre herencia'?")
                        .opciones(
                                "Porque Java no soporta la palabra clave extends",
                                "Porque la composición reduce el acoplamiento rígido, permite cambiar comportamiento en runtime y evita jerarquías frágiles",
                                "Porque la composición usa menos memoria RAM siempre",
                                "Porque los métodos privados solo funcionan con composición"
                        )
                        .indiceCorrecto(1)
                        .explicacion("La herencia acopla fuertemente la subclase a detalles internos de la superclase (problema de clase base frágil). Con composición delegas responsabilidades a colaboradores intercambiables.")
                        .tipEntrevista("Da un ejemplo real: el patrón Strategy (como en RoliCodeQuiz) usa composición para cambiar algoritmos sin crear subclases del servicio.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-006")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("Si sobrescribes equals() en una entidad o Value Object en Java, ¿qué contrato obligatorio debes respetar con hashCode()?")
                        .opciones(
                                "Si dos objetos tienen distinto hashCode(), equals() debe devolver true",
                                "Si a.equals(b) es true, entonces a.hashCode() == b.hashCode() obligatoriamente",
                                "hashCode() siempre debe devolver un número único por cada instancia",
                                "No existe ninguna relación si no usas ArrayList"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Las estructuras basadas en hash (HashMap, HashSet) buscan primero el bucket usando hashCode() y luego confirman con equals(). Romper este contrato causa bugs silenciosos donde un objeto 'no se encuentra' en el mapa.")
                        .tipEntrevista("Aclara que dos objetos distintos SÍ pueden tener el mismo hashCode (colisión), pero dos objetos iguales JAMÁS pueden tener hashCodes distintos.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-007")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuáles son los **4 pilares fundamentales** de la Programación Orientada a Objetos (POO)?")
                        .opciones(
                                "Clases, Objetos, Métodos y Constructores",
                                "Abstracción, Encapsulamiento, Herencia y Polimorfismo",
                                "Singleton, Factory, Strategy y Observer",
                                "Compilación, Interpretación, Garbage Collection y Concurrencia"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Los 4 pilares son: Abstracción (modelar lo esencial ocultando complejidad), Encapsulamiento (proteger el estado interno), Herencia (reutilizar/especializar comportamiento) y Polimorfismo (misma interfaz, múltiples comportamientos).")
                        .tipEntrevista("No solo recites los 4 nombres: da un ejemplo real de 1 línea para cada pilar (como una cuenta bancaria con saldo `private` para Encapsulamiento).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-008")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cómo aplica el pilar de **Encapsulamiento** una clase `CuentaBancaria` bien diseñada en Java?")
                        .codigoEjemplo("public class CuentaBancaria {\n  private BigDecimal saldo;\n  public void retirar(BigDecimal monto) {\n    if (monto.compareTo(saldo) > 0) throw new IllegalStateException();\n    saldo = saldo.subtract(monto);\n  }\n}")
                        .opciones(
                                "Declarando todos los atributos como `public` para acceder rápido sin métodos",
                                "Ocultando el estado interno (`private`) y exponiendo métodos controlados que validan las reglas de negocio antes de modificarlo",
                                "Haciendo todos los métodos `static`",
                                "Evitando crear constructores en la clase"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Encapsular no es solo poner getters y setters mecánicos: es proteger las invariantes del objeto impidiendo que quede en un estado inválido (como un saldo negativo).")
                        .tipEntrevista("Conoce también los 4 niveles de visibilidad en Java: `private` (solo clase), package-private/sin modificador (paquete), `protected` (paquete + subclases) y `public` (todos).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-009")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la diferencia entre **Sobrecarga (Overloading)** y **Sobrescritura (Overriding)** en Java?")
                        .codigoEjemplo("// Sobrecarga: calcular(int a) y calcular(int a, int b)\n// Sobrescritura: @Override public void enviar() en subclase")
                        .opciones(
                                "Son el mismo concepto con nombres en español e inglés",
                                "Sobrecarga ocurre en la MISMA clase con igual nombre y distintos parámetros (resuelta en compilación); Sobrescritura redefine un método heredado con la misma firma (resuelta en tiempo de ejecución)",
                                "Sobrecarga requiere usar @Override y Sobrescritura no",
                                "Sobrescritura solo funciona con métodos `private` y `static`"
                        )
                        .indiceCorrecto(1)
                        .explicacion("La sobrecarga (polimorfismo estático) diferencia métodos por número o tipo de parámetros (cambiar solo el tipo de retorno NO es sobrecarga válida). La sobrescritura (polimorfismo dinámico) cambia la implementación en una subclase.")
                        .tipEntrevista("Recuerda: los métodos `static`, `private` y `final` NO se pueden sobrescribir (`@Override`).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-010")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué logra el pilar de **Abstracción** en POO?")
                        .opciones(
                                "Copiar y pegar código entre varias clases",
                                "Mostrar únicamente los detalles esenciales (el QUÉ hace un objeto mediante interfaces/clases abstractas) y ocultar la complejidad interna del CÓMO lo hace",
                                "Convertir todos los tipos primitivos en String",
                                "Eliminar la necesidad de manejar excepciones"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Cuando usas una interfaz `PasarelaPago` con `cobrar(monto)`, tu negocio no necesita saber si por debajo usa Stripe, MercadoPago o PayPal ni cómo arman sus peticiones HTTP.")
                        .tipEntrevista("A diferencia del encapsulamiento (que protege datos a nivel de implementación), la abstracción se enfoca en el diseño de contratos simples a nivel de arquitectura.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-011")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué efecto tiene la palabra clave `final` en Java según dónde se aplique (clase, método o variable)?")
                        .opciones(
                                "Hace que el Garbage Collector borre el objeto al instante",
                                "En una clase impide heredar de ella; en un método impide sobrescribirlo; en una variable impide reasignar su valor o referencia",
                                "En una lista `final List<String> l`, impide agregar elementos con `l.add()`",
                                "Es equivalente a `static`"
                        )
                        .indiceCorrecto(1)
                        .explicacion("¡Ojo con la trampa! En `final List<String> lista = new ArrayList<>()`, `final` impide reasignar `lista = otraLista`, pero SÍ puedes hacer `lista.add(\"x\")` porque el objeto interno sigue siendo mutable.")
                        .tipEntrevista("Mencionar que `String` e `Integer` son clases `final` e inmutables, y distinguir referencia `final` de inmutabilidad real, suma muchos puntos.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("POO-012")
                        .categoria(CategoriaQuiz.POO)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("En diseño orientado a objetos, ¿por qué se busca **Alta Cohesión y Bajo Acoplamiento**?")
                        .opciones(
                                "Para meter toda la lógica del sistema en una sola clase gigante",
                                "Alta cohesión significa que cada clase agrupa responsabilidades estrechamente relacionadas; bajo acoplamiento significa mínimas dependencias entre clases, facilitando cambios y pruebas",
                                "Para eliminar todas las interfaces del proyecto",
                                "Porque Java limita a 5 métodos por clase"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Una clase con baja cohesión ('God Class') mezcla lógica de PDF, SQL y correos. Un sistema con bajo acoplamiento (usando interfaces e inyección de dependencias) permite cambiar un componente sin romper el resto.")
                        .tipEntrevista("Conéctalo con SOLID: Alta Cohesión se alinea con SRP (Single Responsibility) y Bajo Acoplamiento con DIP (Dependency Inversion).")
                        .build(),

                // ======================= 2. JAVA CORE =======================
                TriviaPregunta.builder()
                        .codigo("JAVA-001")
                        .categoria(CategoriaQuiz.JAVA_CORE)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué imprime el siguiente código en Java?")
                        .codigoEjemplo("String a = \"Java\";\nString b = \"Java\";\nString c = new String(\"Java\");\nSystem.out.println((a == b) + \" \" + (a == c) + \" \" + a.equals(c));")
                        .opciones(
                                "true true true",
                                "true false true",
                                "false false true",
                                "true false false"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Los literales 'a' y 'b' apuntan a la misma instancia en el String Pool (a == b es true). 'new String()' fuerza un nuevo objeto en el Heap (a == c es false), pero su contenido es igual (equals es true).")
                        .tipEntrevista("Enfatiza que '==' compara referencias de memoria y '.equals()' compara contenido lógico.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JAVA-002")
                        .categoria(CategoriaQuiz.JAVA_CORE)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la diferencia clave entre ArrayList y LinkedList en rendimiento?")
                        .opciones(
                                "LinkedList tiene acceso aleatorio O(1) por índice y ArrayList O(n)",
                                "ArrayList tiene acceso aleatorio O(1) por índice; LinkedList destaca en inserciones/eliminaciones O(1) en los extremos pero acceso O(n)",
                                "ArrayList no permite elementos duplicados",
                                "LinkedList es thread-safe por defecto"
                        )
                        .indiceCorrecto(1)
                        .explicacion("ArrayList usa un arreglo contiguo en memoria (excelente localidad de caché y get(i) en O(1)). LinkedList enlaza nodos doblemente enlazados.")
                        .tipEntrevista("En la práctica moderna, ArrayList suele superar a LinkedList incluso en iteraciones por localidad de caché de CPU; para colas usa ArrayDeque.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JAVA-003")
                        .categoria(CategoriaQuiz.JAVA_CORE)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué caracteriza a un 'record' introducido en Java 16+ (usado en los DTOs de RoliCodeQuiz)?")
                        .codigoEjemplo("public record UsuarioDto(Long id, String nombre) {}")
                        .opciones(
                                "Es mutable y genera getters y setters automáticamente",
                                "Es una clase final e inmutable que genera constructor canónico, accesores, equals(), hashCode() y toString()",
                                "Puede heredar de cualquier otra clase con extends",
                                "Se recomienda usarlo como entidad @Entity de JPA directamente"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Un record es ideal para DTOs y Value Objects: es implícitamente final, sus campos son final y evita código boilerplate. No es apto como @Entity JPA porque Hibernate necesita proxies y constructores sin argumentos.")
                        .tipEntrevista("Mencionar por qué NO usar records como @Entity JPA demuestra dominio real de Java moderno + Hibernate.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JAVA-004")
                        .categoria(CategoriaQuiz.JAVA_CORE)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("En Java Streams, ¿qué ocurre si defines filter() y map() pero NO llamas a una operación terminal como toList() o count()?")
                        .codigoEjemplo("lista.stream()\n     .filter(x -> x > 10)\n     .map(x -> x * 2);")
                        .opciones(
                                "Se ejecuta inmediatamente y modifica la lista original",
                                "No se ejecuta nada porque las operaciones intermedias son perezosas (lazy)",
                                "Lanza IllegalStateException en tiempo de ejecución",
                                "Crea hilos paralelos automáticamente"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Los Streams en Java son lazy: las operaciones intermedias (filter, map, sorted) solo construyen el pipeline y no procesan ningún elemento hasta invocar una operación terminal (toList, collect, forEach, reduce).")
                        .tipEntrevista("Recuerda también que un Stream solo puede consumirse una vez; reutilizarlo lanza IllegalStateException.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JAVA-005")
                        .categoria(CategoriaQuiz.JAVA_CORE)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuál es la diferencia entre Optional.orElse(f()) y Optional.orElseGet(() -> f())?")
                        .opciones(
                                "No hay diferencia, son sinónimos",
                                "orElse(f()) SIEMPRE ejecuta f() aunque el Optional tenga valor; orElseGet() solo evalúa el Supplier si el Optional está vacío",
                                "orElseGet() lanza excepción si el valor está presente",
                                "orElse() es más rápido cuando f() consulta la base de datos"
                        )
                        .indiceCorrecto(1)
                        .explicacion("En Java los argumentos de un método se evalúan antes de invocarlo. Por eso orElse(crearRegistro()) ejecuta crearRegistro() innecesariamente si ya había valor. orElseGet recibe una lambda perezosa.")
                        .tipEntrevista("Esta pregunta aparece muchísimo en entrevistas Mid/Senior: usa orElse solo para constantes y orElseGet para cálculos o llamadas a repositorios.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JAVA-006")
                        .categoria(CategoriaQuiz.JAVA_CORE)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("¿Qué ventaja principal aportan los Virtual Threads (Project Loom) en Java 21?")
                        .opciones(
                                "Reemplazan al Garbage Collector por manejo manual de memoria",
                                "Permiten ejecutar cientos de miles de tareas concurrentes bloqueantes de I/O con un costo de memoria mínimo, mapeando muchos hilos virtuales sobre pocos hilos del SO",
                                "Hacen que el código CPU-bound corra 10x más rápido en un solo núcleo",
                                "Eliminan la necesidad de sincronizar estado compartido mutable"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Los Virtual Threads son hilos ligeros gestionados por la JVM. Cuando uno se bloquea esperando red o BD, se desmonta del hilo portador (carrier thread) liberándolo para otro virtual thread.")
                        .tipEntrevista("Aclara que brillan en aplicaciones I/O-bound (APIs REST, consultas SQL) y no aceleran cálculos intensivos de CPU; además vigila el 'pinning' con synchronized.")
                        .build(),

                // ======================= 3. SPRING & SPRING BOOT =======================
                TriviaPregunta.builder()
                        .codigo("SPR-001")
                        .categoria(CategoriaQuiz.SPRING_BOOT)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es el alcance (scope) por defecto de un Bean anotado con @Service o @Component en Spring?")
                        .opciones(
                                "prototype (una nueva instancia por cada inyección)",
                                "singleton (una única instancia por contenedor ApplicationContext)",
                                "request (una instancia por petición HTTP)",
                                "session (una instancia por usuario)"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Por defecto los beans de Spring son singleton dentro del ApplicationContext. Por eso los @Service y @RestController deben ser stateless (sin atributos de instancia mutables por usuario).")
                        .tipEntrevista("Si un entrevistador pregunta '¿es seguro guardar datos del usuario actual en un campo de @Service?', la respuesta rotunda es NO por concurrencia entre hilos.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SPR-002")
                        .categoria(CategoriaQuiz.SPRING_BOOT)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Por qué se recomienda Inyección de Dependencias por constructor en lugar de @Autowired en campos privados?")
                        .opciones(
                                "Porque @Autowired en campos dejó de compilar en Spring Boot 3",
                                "Permite campos final (inmutabilidad), hace explícitas las dependencias obligatorias y facilita tests unitarios sin levantar el contexto de Spring",
                                "Porque la inyección por constructor crea beans prototype automáticamente",
                                "Porque evita escribir anotaciones @Service"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Con inyección por constructor puedes instanciar la clase directamente en un test con `new QuizService(mockRepo, ...)` sin reflexión, garantizas que el objeto nunca nace incompleto y detectas rápido dependencias circulares.")
                        .tipEntrevista("Menciona además que si la clase tiene un único constructor, Spring inyecta automáticamente sin siquiera necesitar escribir @Autowired.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SPR-003")
                        .categoria(CategoriaQuiz.SPRING_BOOT)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la diferencia entre @Controller y @RestController en Spring MVC?")
                        .opciones(
                                "@RestController solo acepta peticiones GET",
                                "@RestController combina @Controller + @ResponseBody, serializando el retorno directamente a JSON/XML en el cuerpo HTTP",
                                "@Controller no puede inyectar servicios",
                                "@RestController desactiva la validación con @Valid"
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
                                "Descarga dependencias de Maven en tiempo de ejecución",
                                "Escanea el classpath y registra beans automáticamente usando anotaciones @Conditional (como @ConditionalOnClass y @ConditionalOnMissingBean)",
                                "Genera archivos XML de configuración en cada arranque",
                                "Obliga a configurar manualmente el DataSource y EntityManagerFactory"
                        )
                        .indiceCorrecto(1)
                        .explicacion("@SpringBootApplication agrupa @Configuration, @EnableAutoConfiguration y @ComponentScan. Si detecta PostgreSQL + JPA en el classpath, autoconfigura DataSource y Hibernate a menos que tú definas tu propio bean.")
                        .tipEntrevista("Hablar de @ConditionalOnMissingBean demuestra que entiendes cómo sobrescribir el comportamiento por defecto de Spring Boot.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SPR-005")
                        .categoria(CategoriaQuiz.SPRING_BOOT)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué pasa si un método A() sin @Transactional llama a un método B() con @Transactional dentro de la MISMA clase?")
                        .codigoEjemplo("@Service\npublic class PagoService {\n  public void metodoA() { this.metodoB(); }\n  @Transactional\n  public void metodoB() { /* guarda en BD */ }\n}")
                        .opciones(
                                "Spring abre una transacción nueva normalmente",
                                "La anotación @Transactional en metodoB() NO se aplica porque la llamada interna 'this.metodoB()' no pasa por el proxy AOP de Spring",
                                "Spring lanza StackOverflowError",
                                "Se ejecuta en un hilo separado"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Spring AOP envuelve los beans en proxies dinámicos. Las auto-invocaciones (self-invocation) dentro de la misma instancia saltan el proxy y no disparan el interceptor transaccional.")
                        .tipEntrevista("Solución limpia: mover metodoB() a otro bean colaborador o anotar el punto de entrada público. Esta es una de las preguntas trampa más comunes en entrevistas Spring.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SPR-006")
                        .categoria(CategoriaQuiz.SPRING_BOOT)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("Por defecto, ¿ante qué tipo de excepciones hace rollback automático @Transactional en Spring?")
                        .opciones(
                                "Ante cualquier Exception incluyendo checked exceptions (IOException, SQLException)",
                                "Solo ante RuntimeException (unchecked) y Error, a menos que configures rollbackFor = Exception.class",
                                "Solo ante SQLException",
                                "Nunca hace rollback automático"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Por convención heredada de EJB, Spring solo revierte automáticamente ante RuntimeException y Error. Si lanzas una checked exception (ej. IOException), hará commit salvo que especifiques rollbackFor.")
                        .tipEntrevista("También menciona que usar @Transactional(readOnly = true) en consultas optimiza Hibernate (evita dirty checking) y permite enrutar a réplicas de lectura.")
                        .build(),

                // ======================= 4. JPA & HIBERNATE =======================
                TriviaPregunta.builder()
                        .codigo("JPA-001")
                        .categoria(CategoriaQuiz.JPA)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Por qué toda clase anotada con @Entity en JPA necesita un constructor sin argumentos (public o protected)?")
                        .opciones(
                                "Porque Java exige un constructor vacío en todas las clases",
                                "Porque Hibernate/JPA instancia las entidades dinámicamente mediante reflexión y proxies al leer filas de la base de datos",
                                "Porque Spring MVC no puede serializar JSON sin él",
                                "Porque las claves primarias @Id solo funcionan así"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Al hidratar un registro SQL en un objeto Java, el proveedor JPA crea la instancia vía reflexión usando el constructor sin argumentos. Hacerlo protected evita que código externo cree entidades incompletas.")
                        .tipEntrevista("En RoliCodeQuiz verás exactamente esto: constructor `protected TriviaPregunta()` para JPA y un Builder público para nuestro código.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JPA-002")
                        .categoria(CategoriaQuiz.JPA)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la estrategia de carga (FetchType) por defecto en @ManyToOne vs @OneToMany en JPA?")
                        .opciones(
                                "Ambos son LAZY por defecto",
                                "@ManyToOne es EAGER por defecto y @OneToMany es LAZY por defecto",
                                "@ManyToOne es LAZY y @OneToMany es EAGER",
                                "Ambos son EAGER por defecto"
                        )
                        .indiceCorrecto(1)
                        .explicacion("En la especificación JPA, las relaciones *ToOne (@ManyToOne, @OneToOne) son EAGER por defecto, mientras *ToMany (@OneToMany, @ManyToMany) son LAZY. Como buena práctica, cambia @ManyToOne a FetchType.LAZY.")
                        .tipEntrevista("Explicar que pones explícitamente `fetch = FetchType.LAZY` en @ManyToOne para evitar traer tablas enteras innecesariamente suma muchos puntos.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JPA-003")
                        .categoria(CategoriaQuiz.JPA)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué es el problema 'N+1' en Hibernate/JPA y cómo se resuelve habitualmente?")
                        .opciones(
                                "Tener más de 1 columna como clave primaria; se resuelve con @EmbeddedId",
                                "Ejecutar 1 consulta para traer N entidades padre y luego N consultas extra (una por cada hijo); se resuelve con JOIN FETCH, @EntityGraph o proyecciones DTO",
                                "Insertar N registros sin índice; se resuelve con ddl-auto=create",
                                "Usar más de un repositorio en el mismo servicio"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Si cargas 50 pedidos y recorres pedido.getCliente() en un ciclo, Hibernate puede lanzar 1 query para pedidos + 50 queries para clientes. Con `JOIN FETCH` en JPQL lo resuelves en una sola consulta SQL.")
                        .tipEntrevista("Menciona cómo lo detectas: activando logs SQL o herramientas como datasource-proxy en tests para contar queries ejecutadas.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JPA-004")
                        .categoria(CategoriaQuiz.JPA)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué provoca la famosa LazyInitializationException en Hibernate?")
                        .opciones(
                                "Olvidar anotar la clase con @Entity",
                                "Intentar acceder a una relación LAZY fuera de una sesión/transacción activa (por ejemplo, al serializar a JSON en el Controller)",
                                "Usar GenerationType.IDENTITY con PostgreSQL",
                                "Tener una tabla vacía en la base de datos"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Cuando cierra la transacción del @Service, la entidad pasa a estado detached y el proxy LAZY ya no tiene sesión para ir a la BD. La mejor práctica es mapear a DTOs dentro de @Transactional usando JOIN FETCH.")
                        .tipEntrevista("Advierte contra dejar `spring.jpa.open-in-view=true` en producción porque mantiene conexiones de BD abiertas durante la renderización HTTP.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JPA-005")
                        .categoria(CategoriaQuiz.JPA)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Por qué se recomienda `@Enumerated(EnumType.STRING)` en lugar del valor por defecto `EnumType.ORDINAL`?")
                        .opciones(
                                "Porque ORDINAL no funciona en PostgreSQL",
                                "Porque ORDINAL guarda números (0, 1, 2) y si reordenas o insertas un valor en el enum corrompes el significado de los datos existentes",
                                "Porque STRING ocupa menos bytes en disco",
                                "Porque ORDINAL no permite consultas WHERE"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Guardar el nombre del enum como texto (`JUNIOR`, `MID`, `SENIOR`) mantiene la base de datos legible y segura ante futuros cambios de orden en el código Java.")
                        .tipEntrevista("Buena práctica inmediata que puedes mostrar en tus propios proyectos de portafolio.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("JPA-006")
                        .categoria(CategoriaQuiz.JPA)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("¿Por qué `spring.jpa.hibernate.ddl-auto=update` es útil en desarrollo, pero arriesgado en producción crítica?")
                        .opciones(
                                "Porque borra toda la base de datos en cada reinicio",
                                "Porque no versiona cambios, no maneja bien renombrados/eliminaciones de columnas ni migraciones de datos; en producción se prefieren Flyway o Liquibase",
                                "Porque desactiva los índices de PostgreSQL",
                                "Porque impide usar transacciones @Transactional"
                        )
                        .indiceCorrecto(1)
                        .explicacion("En entornos empresariales se usa `ddl-auto=validate` junto con scripts versionados de Flyway o Liquibase para tener control total, auditoría y rollbacks predecibles.")
                        .tipEntrevista("Demostrar que conoces Flyway/Liquibase y la transición de `update` a `validate` diferencia a un dev Mid/Senior.")
                        .build(),

                // ======================= 5. JUNIT 5 & MOCKITO =======================
                TriviaPregunta.builder()
                        .codigo("TST-001")
                        .categoria(CategoriaQuiz.TESTING)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("En Mockito + JUnit 5, ¿qué diferencia hay entre `@Mock` y `@InjectMocks`?")
                        .codigoEjemplo("@ExtendWith(MockitoExtension.class)\nclass QuizServiceTest {\n  @Mock TriviaPreguntaRepository repo;\n  @InjectMocks QuizService service;\n}")
                        .opciones(
                                "@Mock crea la clase real y @InjectMocks crea una simulación",
                                "@Mock crea un objeto simulado de una dependencia; @InjectMocks crea la instancia real bajo prueba e inyecta los @Mock en ella",
                                "Ambos levantan el servidor Tomcat completo",
                                "@InjectMocks solo funciona con @SpringBootTest"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Con `@ExtendWith(MockitoExtension.class)` pruebas tu lógica de negocio aislada en milisegundos sin arrancar Spring ni base de datos.")
                        .tipEntrevista("Explica el patrón AAA (Arrange - Act - Assert) para estructurar cada test de forma limpia y legible.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("TST-002")
                        .categoria(CategoriaQuiz.TESTING)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué hace `verify(repository, times(1)).save(any())` en un test con Mockito?")
                        .opciones(
                                "Configura qué debe devolver el método save()",
                                "Comprueba que la clase bajo prueba invocó exactamente una vez el método save() sobre el mock",
                                "Ejecuta un INSERT real en H2",
                                "Reinicia el estado del mock antes del test"
                        )
                        .indiceCorrecto(1)
                        .explicacion("`when(...).thenReturn(...)` define comportamiento (stubbing), mientras `verify(...)` comprueba interacciones (behavior verification). También puedes usar `never()` para asegurar que algo NO se llamó.")
                        .tipEntrevista("Usa `ArgumentCaptor` cuando además quieras inspeccionar los valores exactos del objeto pasado a `save(...)`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("TST-003")
                        .categoria(CategoriaQuiz.TESTING)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuándo prefieres `@WebMvcTest` en lugar de `@SpringBootTest`?")
                        .opciones(
                                "Cuando quieres levantar toda la aplicación incluyendo repositorios y Kafka",
                                "Cuando solo quieres probar la capa web (Controller, rutas, serialización JSON, @Valid y códigos HTTP) mockeando los @Service, ejecutando mucho más rápido",
                                "Cuando quieres probar consultas SQL nativas en PostgreSQL",
                                "@WebMvcTest está deprecado en Spring Boot 3 y 4"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Los slice tests (`@WebMvcTest`, `@DataJpaTest`) cargan solo la porción necesaria del contexto de Spring, manteniendo una pirámide de pruebas rápida y estable.")
                        .tipEntrevista("Mencionar la pirámide de testing (muchos unitarios rápidos con Mockito, algunos slice/integración y pocos E2E) siempre impresiona bien.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("TST-004")
                        .categoria(CategoriaQuiz.TESTING)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Para qué sirve `@ParameterizedTest` con `@CsvSource` o `@ValueSource` en JUnit 5?")
                        .opciones(
                                "Para ejecutar el mismo test en paralelo en varios servidores",
                                "Para ejecutar un mismo método de prueba múltiples veces con distintos conjuntos de datos de entrada y salida esperada sin duplicar código",
                                "Para inyectar propiedades de application.properties",
                                "Para medir cobertura de líneas"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Reduce código repetitivo al probar casos límite (valores nulos, vacíos, negativos, bordes) de una regla de negocio o validador.")
                        .tipEntrevista("Da un ejemplo: probar descuentos por volumen (0, 4, 5, 10 unidades) en un solo @ParameterizedTest.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("TST-005")
                        .categoria(CategoriaQuiz.TESTING)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuál es la diferencia entre un `@Mock` y un `@Spy` en Mockito?")
                        .opciones(
                                "Un @Spy no permite usar verify()",
                                "Un @Mock simula todos los métodos devolviendo valores por defecto; un @Spy envuelve un objeto real y ejecuta sus métodos reales salvo los que stubbees explícitamente",
                                "Un @Mock solo sirve para clases final",
                                "No hay diferencia funcional"
                        )
                        .indiceCorrecto(1)
                        .explicacion("El `@Spy` (mock parcial) se usa con moderación cuando necesitas mantener el comportamiento real de una clase y sobrescribir solo un método específico (usando `doReturn(...).when(spy).metodo()`).")
                        .tipEntrevista("Señala que necesitar muchos `@Spy` suele ser señal de que la clase tiene demasiadas responsabilidades y podría dividirse (SRP).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("TST-006")
                        .categoria(CategoriaQuiz.TESTING)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("En Mockito, si mezclas un argumento literal con un matcher como `when(repo.buscar(1L, anyString()))`, ¿qué sucede?")
                        .opciones(
                                "Funciona normalmente sin advertencias",
                                "Lanza InvalidUseOfMatchersException: si usas un matcher en una llamada, TODOS los argumentos deben usar matchers (ej. eq(1L), anyString())",
                                "Ignora el primer parámetro y solo valida el segundo",
                                "Compila solo si activas lenient()"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Mockito registra matchers en una pila interna durante la evaluación de argumentos; si faltan matchers para algún parámetro, el conteo no coincide y lanza InvalidUseOfMatchersException.")
                        .tipEntrevista("Este es un error súper real del día a día; conocer `eq(...)` demuestra experiencia práctica escribiendo tests.")
                        .build(),

                // ======================= 6. APACHE KAFKA =======================
                TriviaPregunta.builder()
                        .codigo("KFK-001")
                        .categoria(CategoriaQuiz.KAFKA)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("En Apache Kafka, ¿qué relación existe entre un Topic y sus Particiones?")
                        .opciones(
                                "Un Topic solo puede tener una partición en todo el clúster",
                                "Un Topic se divide en una o más particiones ordenadas e inmutables (append-only logs) que permiten escalabilidad y procesamiento paralelo",
                                "Cada partición almacena solo el último mensaje recibido",
                                "Las particiones se borran automáticamente en cuanto un consumidor lee el mensaje"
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
                                "Los 6 consumidores leen las 4 particiones simultáneamente",
                                "4 consumidores procesan 1 partición cada uno y 2 consumidores quedan inactivos (idle) en espera",
                                "Kafka crea automáticamente 2 particiones nuevas",
                                "El Consumer Group falla al arrancar"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Dentro de un mismo Consumer Group, cada partición puede asignarse como máximo a UN consumidor a la vez para preservar el orden de lectura. Por eso el número de particiones marca el paralelismo máximo del grupo.")
                        .tipEntrevista("Si necesitas que DOS microservicios distintos reciban todos los eventos (ej. Facturación y Analítica), cada uno debe usar un `group.id` diferente.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("KFK-003")
                        .categoria(CategoriaQuiz.KAFKA)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Para qué sirve la clave (Key) de un mensaje al publicar en Kafka?")
                        .opciones(
                                "Cifra el contenido del evento con AES-256",
                                "Determina la partición destino mediante hash(key) % numParticiones, garantizando que todos los eventos con la misma clave lleguen en orden a la misma partición",
                                "Define el nombre del Consumer Group que lo leerá",
                                "Es obligatoria; Kafka rechaza mensajes con clave null"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Usar una clave como `pedidoId` asegura que los eventos `PEDIDO_CREADO`, `PEDIDO_PAGADO` y `PEDIDO_ENVIADO` vayan a la misma partición y se procesen en orden.")
                        .tipEntrevista("Advierte sobre 'hot partitions': si una sola clave genera el 80% del tráfico, esa partición se convierte en cuello de botella.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("KFK-004")
                        .categoria(CategoriaQuiz.KAFKA)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué significa configurar `acks=all` (o `-1`) en un Producer de Kafka?")
                        .opciones(
                                "El productor no espera confirmación alguna para máxima velocidad",
                                "El broker líder espera confirmación de todas las réplicas sincronizadas (ISR) antes de confirmar la escritura, maximizando durabilidad",
                                "Envía el mensaje a todos los topics del clúster",
                                "Desactiva la compresión de mensajes"
                        )
                        .indiceCorrecto(1)
                        .explicacion("`acks=0` (fire-and-forget), `acks=1` (solo líder) y `acks=all` (líder + todas las ISR, junto con `min.insync.replicas`). Es el trade-off clásico entre latencia y durabilidad.")
                        .tipEntrevista("Menciona `enable.idempotence=true` en el productor para evitar duplicados cuando hay reintentos de red.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("KFK-005")
                        .categoria(CategoriaQuiz.KAFKA)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("En Spring Kafka, ¿qué es una Dead Letter Topic (DLT) y cuándo se utiliza?")
                        .opciones(
                                "Un topic donde se guardan métricas de rendimiento",
                                "Un topic alterno al que se envían mensajes que fallaron tras agotar los reintentos (ej. JSON corrupto o error de negocio), evitando bloquear el consumo de la partición",
                                "Un topic temporal que se borra al reiniciar Spring Boot",
                                "El topic interno donde Kafka guarda los offsets"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Sin manejo de errores + DLT, un 'poison pill' (mensaje envenenado) bloquearía indefinidamente al consumidor en un bucle infinito de reintentos.")
                        .tipEntrevista("En Spring Kafka puedes mencionarlo junto con `@RetryableTopic` o `DefaultErrorHandler` + `DeadLetterPublishingRecoverer`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("KFK-006")
                        .categoria(CategoriaQuiz.KAFKA)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("En arquitecturas basadas en eventos con entrega 'at-least-once' en Kafka, ¿cómo evitas procesar dos veces el mismo pago?")
                        .opciones(
                                "Confiando en que la red nunca falla",
                                "Diseñando consumidores idempotentes (por ejemplo, registrando el eventId único en BD con restricción UNIQUE o tabla de deduplicación)",
                                "Poniendo auto.offset.reset=latest",
                                "Reduciendo el número de particiones a 1"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Si un consumidor procesa un mensaje y cae justo antes de hacer commit del offset, Kafka volverá a entregarlo. La idempotencia garantiza que procesarlo 1 o N veces produzca el mismo resultado final.")
                        .tipEntrevista("Bonus Senior: menciona el patrón Transactional Outbox para evitar inconsistencias entre guardar en PostgreSQL y publicar en Kafka.")
                        .build(),

                // ======================= 7. PATRONES DE DISEÑO (GoF) =======================
                TriviaPregunta.builder()
                        .codigo("PAT-001")
                        .categoria(CategoriaQuiz.PATRONES)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es el propósito del patrón creacional Singleton y cómo se implementa de forma segura en Java concurrente?")
                        .opciones(
                                "Crear una instancia nueva por cada hilo; se usa ThreadLocal",
                                "Garantizar una única instancia global con punto de acceso controlado; en Java puro se logra de forma thread-safe con un enum o Initialization-on-demand holder (o delegándolo a Spring IoC)",
                                "Clonar objetos complejos; se usa Cloneable",
                                "Ocultar la creación de familias de objetos; se usa Abstract Factory"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Un Singleton ingenuo con `if (instancia == null)` falla con múltiples hilos. En Java moderno, Joshua Bloch recomienda un `enum` de un solo elemento o holder estático; en Spring, el contenedor ya administra beans singleton.")
                        .tipEntrevista("Advierte sobre el abuso de Singleton manual: introduce estado global oculto y complica el testing unitario si no se inyecta.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("PAT-002")
                        .categoria(CategoriaQuiz.PATRONES)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué problema resuelve el patrón creacional Builder (como el que usamos en TriviaPregunta.builder())?")
                        .opciones(
                                "Evita que una clase tenga más de una instancia",
                                "Permite construir paso a paso objetos complejos con muchos atributos opcionales sin caer en constructores telescópicos confusos, favoreciendo objetos inmutables",
                                "Notifica automáticamente a múltiples observadores cuando cambia un estado",
                                "Convierte una interfaz incompatible en otra"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Cuando una clase tiene 8+ parámetros (muchos del mismo tipo String), un constructor largo es propenso a invertir argumentos por error. El Builder da legibilidad y permite validar invariantes en `build()`.")
                        .tipEntrevista("Ejemplos famosos en el ecosistema Java: `StringBuilder`, `HttpRequest.newBuilder()`, `ResponseEntity.ok().header(...).body(...)`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("PAT-003")
                        .categoria(CategoriaQuiz.PATRONES)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuándo aplicas el patrón de comportamiento Strategy (como ModoQuizStrategy en RoliCodeQuiz)?")
                        .opciones(
                                "Cuando necesitas encapsular una familia de algoritmos intercambiables y elegir cuál ejecutar en tiempo de ejecución sin cadenas gigantes de if/else",
                                "Cuando quieres limitar la creación de conexiones a BD a 1 instancia",
                                "Cuando necesitas recorrer una colección sin exponer su estructura interna",
                                "Cuando quieres añadir responsabilidades dinámicamente envolviendo objetos"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Strategy define una interfaz común y múltiples implementaciones concretas. Combinado con inyección de Spring (`List<Strategy>`), agregar un nuevo algoritmo no requiere tocar código existente (Open/Closed Principle).")
                        .tipEntrevista("¡Cuenta el caso real de este proyecto! En RoliCodeQuiz, EstudioStrategy, EntrevistaStrategy y RepasoErroresStrategy implementan Strategy + Factory.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("PAT-004")
                        .categoria(CategoriaQuiz.PATRONES)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuál es la diferencia esencial entre Factory Method y Abstract Factory?")
                        .opciones(
                                "Son exactamente el mismo patrón con nombres distintos",
                                "Factory Method delega la creación de UN tipo de producto a subclases o métodos fábrica; Abstract Factory crea FAMILIAS de productos relacionados que deben ser compatibles entre sí",
                                "Abstract Factory solo existe en JavaScript",
                                "Factory Method es un patrón estructural y Abstract Factory es de comportamiento"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Factory Method resuelve 'qué implementación concreta crear' (ej. pasarela de pago). Abstract Factory garantiza coherencia entre múltiples objetos relacionados (ej. tema Oscuro: BotonOscuro + InputOscuro + ModalOscuro).")
                        .tipEntrevista("Conocer la categoría GoF (Creacionales, Estructurales, Comportamiento) ayuda a responder con orden y seguridad.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("PAT-005")
                        .categoria(CategoriaQuiz.PATRONES)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué patrón estructural permite añadir comportamiento extra (como caché, logging o compresión) a un objeto dinámicamente sin modificar su clase original?")
                        .codigoEjemplo("InputStream stream = new BufferedInputStream(\n    new FileInputStream(\"datos.txt\")\n);")
                        .opciones(
                                "Decorator",
                                "Singleton",
                                "Observer",
                                "Prototype"
                        )
                        .indiceCorrecto(0)
                        .explicacion("Decorator implementa la misma interfaz que el objeto envuelto y delega en él añadiendo lógica antes o después. `java.io` (BufferedInputStream, GZIPInputStream) es el ejemplo clásico de Java.")
                        .tipEntrevista("Distingue Decorator (añade funcionalidad manteniendo la misma interfaz) de Adapter (traduce una interfaz incompatible a otra).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("PAT-006")
                        .categoria(CategoriaQuiz.PATRONES)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("¿Qué patrón estructural utiliza Spring internamente para implementar `@Transactional`, `@Cacheable` y `@Async` sin que tengas que ensuciar tu código de negocio?")
                        .opciones(
                                "Prototype",
                                "Proxy (JDK Dynamic Proxy / CGLIB)",
                                "Flyweight",
                                "Memento"
                        )
                        .indiceCorrecto(1)
                        .explicacion("El patrón Proxy interpone un sustituto con la misma interfaz que intercepta las llamadas al objeto real para ejecutar lógica transversal (abrir/cerrar transacciones, validar seguridad, consultar caché).")
                        .tipEntrevista("Conectar Patrones GoF con cómo funciona Spring por debajo (Proxy para AOP, Template Method en JdbcTemplate, Front Controller en DispatcherServlet) te posiciona como Senior.")
                        .build(),

                // ======================= 8. SQL & CONSULTAS =======================
                TriviaPregunta.builder()
                        .codigo("SQL-001")
                        .categoria(CategoriaQuiz.SQL)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la diferencia práctica entre `INNER JOIN` y `LEFT JOIN` en SQL?")
                        .codigoEjemplo("SELECT c.nombre, p.id\nFROM clientes c\nLEFT JOIN pedidos p ON p.cliente_id = c.id;")
                        .opciones(
                                "LEFT JOIN solo devuelve clientes que tienen al menos un pedido",
                                "INNER JOIN devuelve solo coincidencias en ambas tablas; LEFT JOIN devuelve todos los registros de la tabla izquierda y NULL en la derecha cuando no hay coincidencia",
                                "LEFT JOIN elimina duplicados automáticamente como DISTINCT",
                                "INNER JOIN es más lento porque siempre hace un producto cartesiano"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Un LEFT JOIN preserva todas las filas de `clientes` aunque no tengan pedidos; de hecho, agregar `WHERE p.id IS NULL` es el patrón clásico para encontrar clientes sin compras.")
                        .tipEntrevista("¡Ojo con la trampa! Si filtras una columna de la tabla derecha en el `WHERE` (ej. `WHERE p.estado = 'PAGADO'`), conviertes el LEFT JOIN en un INNER JOIN; ese filtro debe ir en el `ON`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SQL-002")
                        .categoria(CategoriaQuiz.SQL)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál es la diferencia entre `WHERE` y `HAVING` en una consulta con `GROUP BY`?")
                        .codigoEjemplo("SELECT categoria, COUNT(*) AS total\nFROM productos\nWHERE activo = true\nGROUP BY categoria\nHAVING COUNT(*) > 5;")
                        .opciones(
                                "Son exactamente iguales y pueden intercambiarse siempre",
                                "WHERE filtra filas individuales ANTES de agrupar; HAVING filtra los grupos DESPUÉS de aplicar funciones de agregación (COUNT, SUM, AVG)",
                                "HAVING se ejecuta antes que FROM",
                                "WHERE solo funciona con columnas numéricas"
                        )
                        .indiceCorrecto(1)
                        .explicacion("El orden lógico de evaluación SQL es: FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT. Filtrar primero con WHERE reduce los datos que GROUP BY debe procesar.")
                        .tipEntrevista("Recitar el orden lógico de ejecución SQL (FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY) responde de golpe 3 preguntas típicas de entrevista.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SQL-003")
                        .categoria(CategoriaQuiz.SQL)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Por qué agregar demasiados índices a una tabla SQL puede degradar el rendimiento?")
                        .opciones(
                                "Porque los índices impiden hacer consultas SELECT con ORDER BY",
                                "Porque aceleran las lecturas (SELECT/WHERE/JOIN), pero cada INSERT, UPDATE o DELETE debe actualizar todas las estructuras B-Tree de los índices y consume más disco/RAM",
                                "Porque PostgreSQL solo permite 2 índices por tabla",
                                "Porque los índices desactivan las claves foráneas"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Un índice B-Tree reduce búsquedas de O(n) (Seq Scan) a O(log n) (Index Scan), pero tiene costo en escrituras y almacenamiento. Usa `EXPLAIN ANALYZE` para validar si el optimizador realmente lo usa.")
                        .tipEntrevista("Menciona índices compuestos y el principio del prefijo izquierdo: un índice en `(cliente_id, fecha)` sirve para filtrar por `cliente_id` o ambos, pero no eficientemente solo por `fecha`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SQL-004")
                        .categoria(CategoriaQuiz.SQL)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué significa cada letra de las propiedades ACID en transacciones de bases de datos relacionales?")
                        .opciones(
                                "Async, Cached, Indexed, Distributed",
                                "Atomicity (todo o nada), Consistency (reglas válidas), Isolation (concurrencia aislada), Durability (persiste tras fallos)",
                                "Authentication, Confidentiality, Integrity, Delivery",
                                "Auto-increment, Commit, Insert, Delete"
                        )
                        .indiceCorrecto(1)
                        .explicacion("ACID garantiza confiabilidad en operaciones críticas como transferencias bancarias: si falla el abono tras el cargo, Atomicity revierte todo (ROLLBACK) y Durability asegura que un COMMIT sobreviva a un apagón.")
                        .tipEntrevista("Conéctalo con Spring: `@Transactional` coordina el inicio, commit y rollback de la transacción ACID contra PostgreSQL.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SQL-005")
                        .categoria(CategoriaQuiz.SQL)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Por qué suele preferirse `UNION ALL` sobre `UNION` cuando sabes que no habrá duplicados o no necesitas eliminarlos?")
                        .opciones(
                                "Porque UNION ALL ordena alfabéticamente el resultado",
                                "Porque UNION elimina duplicados haciendo un sort/hash costoso; UNION ALL concatena resultados directamente y es mucho más rápido",
                                "Porque UNION no permite combinar columnas de tipo VARCHAR",
                                "Porque UNION ALL crea una tabla temporal en disco obligatoriamente"
                        )
                        .indiceCorrecto(1)
                        .explicacion("`UNION` implica una operación implícita de `DISTINCT` sobre todo el conjunto combinado, consumiendo CPU y memoria extra. Si las consultas ya son disjuntas, `UNION ALL` evita ese costo.")
                        .tipEntrevista("Buen detalle de optimización SQL que demuestra que piensas en el plan de ejecución.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SQL-006")
                        .categoria(CategoriaQuiz.SQL)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("¿Qué ventaja ofrece una Window Function como `ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salario DESC)` frente a `GROUP BY`?")
                        .codigoEjemplo("SELECT nombre, dept, salario,\n  ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salario DESC) AS pos\nFROM empleados;")
                        .opciones(
                                "Colapsa todas las filas de cada departamento en un solo registro",
                                "Calcula rankings o acumulados por partición SIN colapsar las filas individuales, ideal para obtener el Top N por categoría",
                                "Reemplaza completamente la necesidad de índices",
                                "Solo existe en bases de datos NoSQL"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Mientras `GROUP BY` agrupa y reduce filas, las Window Functions conservan el detalle de cada fila añadiendo métricas sobre una 'ventana' de filas relacionadas. Combinado con un CTE (`WITH`), resuelve el clásico 'Top 3 salarios por departamento'.")
                        .tipEntrevista("Conoce la diferencia entre `ROW_NUMBER()` (1,2,3,4), `RANK()` (1,2,2,4) y `DENSE_RANK()` (1,2,2,3) ante empates.")
                        .build(),

                // ======================= 9. SEGURIDAD, HASH & AUTH =======================
                TriviaPregunta.builder()
                        .codigo("SEC-001")
                        .categoria(CategoriaQuiz.SEGURIDAD)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Por qué debes guardar contraseñas con **BCrypt** (o Argon2) y NUNCA con **SHA-256** o **MD5**?")
                        .opciones(
                                "Porque BCrypt es reversible para poder recuperar la contraseña si el usuario la olvida",
                                "Porque SHA-256/MD5 son demasiado rápidos (vulnerables a fuerza bruta con GPU) y sin salt automático; BCrypt es intencionalmente lento (factor de costo configurable) e incluye un Salt aleatorio único por contraseña",
                                "Porque SHA-256 no existe en Java 21",
                                "Porque BCrypt cifra la contraseña con una clave simétrica AES"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Las contraseñas SIEMPRE se hashean (función unidireccional, no cifrado reversible). El Salt único evita ataques de Rainbow Tables y hace que dos usuarios con la misma contraseña tengan hashes completamente distintos.")
                        .tipEntrevista("En Spring Security menciona `BCryptPasswordEncoder` (o `DelegatingPasswordEncoder` / `Argon2PasswordEncoder`) y aclara: hashing ≠ cifrado ≠ encoding (Base64).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SEC-002")
                        .categoria(CategoriaQuiz.SEGURIDAD)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("En un JWT (JSON Web Token) estándar `header.payload.signature`, ¿el contenido del `payload` está cifrado?")
                        .opciones(
                                "Sí, nadie puede leer el payload sin la clave secreta del servidor",
                                "No, solo está codificado en Base64URL y cualquiera puede leerlo; la firma garantiza integridad (que no fue alterado), NO confidencialidad",
                                "Sí, usa BCrypt sobre el JSON del usuario",
                                "El payload no viaja en el token, siempre se consulta en BD"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Un JWT firmado (JWS) asegura que el servidor emitió el token y que nadie modificó sus claims (como `role: ADMIN`), pero cualquier persona que intercepte el token puede decodificar el Base64URL. Por eso NUNCA pongas contraseñas ni datos sensibles en el payload.")
                        .tipEntrevista("Menciona tiempos cortos para Access Token + Refresh Token con rotación, y cookies `HttpOnly; Secure; SameSite` frente a `localStorage` para mitigar XSS.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SEC-003")
                        .categoria(CategoriaQuiz.SEGURIDAD)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cómo se previene eficazmente una vulnerabilidad de **SQL Injection** en Java / Spring Data JPA?")
                        .codigoEjemplo("// MAL: \"SELECT * FROM users WHERE email = '\" + email + \"'\"\n// BIEN: consulta parametrizada / PreparedStatement")
                        .opciones(
                                "Ocultando el formulario HTML con CSS",
                                "Usando consultas parametrizadas (PreparedStatement, parámetros `:email` en JPQL o Query Methods de Spring Data JPA) en lugar de concatenar strings del usuario",
                                "Aplicando Base64 al correo antes de concatenarlo en SQL",
                                "Cambiando GET por POST en el Controller"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Los parámetros enlazados (bind parameters) separan estrictamente el código SQL de los datos del usuario, haciendo imposible que un input como `' OR '1'='1` altere la estructura de la consulta.")
                        .tipEntrevista("Señala que incluso usando JPA puedes introducir SQL Injection si construyes JPQL o nativeQuery concatenando strings con `+`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SEC-004")
                        .categoria(CategoriaQuiz.SEGURIDAD)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuál es la diferencia entre **Autenticación (401)** y **Autorización (403)** en una API REST con Spring Security?")
                        .opciones(
                                "Son sinónimos y ambos devuelven 401",
                                "Autenticación (401 Unauthorized) verifica QUIÉN eres (identidad/token válido); Autorización (403 Forbidden) verifica QUÉ permisos o roles tienes para acceder a ese recurso",
                                "403 significa que el endpoint no existe",
                                "401 significa que el servidor falló internamente"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Si un usuario envía un JWT válido de rol `USER` a un endpoint protegido con `@PreAuthorize(\"hasRole('ADMIN')\")`, está autenticado pero NO autorizado -> responde `403 Forbidden`.")
                        .tipEntrevista("Esta distinción (401 vs 403) es pregunta obligada en casi todas las entrevistas backend y fullstack.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SEC-005")
                        .categoria(CategoriaQuiz.SEGURIDAD)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué es **CORS** y por qué suele aparecer en desarrollo Fullstack cuando el frontend corre en `:5173` y Spring Boot en `:8080`?")
                        .opciones(
                                "Es un firewall del servidor Linux que bloquea peticiones de Postman",
                                "Es un mecanismo de seguridad del NAVEGADOR (Same-Origin Policy) que bloquea lecturas de respuestas de otro origen salvo que el backend autorice explícitamente con cabeceras `Access-Control-Allow-Origin`",
                                "Es un protocolo de cifrado TLS para reemplazar HTTPS",
                                "Es un tipo de ataque XSS contra cookies"
                        )
                        .indiceCorrecto(1)
                        .explicacion("El origen se compone de protocolo + dominio + puerto. Por eso `http://localhost:5173` y `http://localhost:8080` son orígenes distintos. El backend debe responder las cabeceras CORS (y las preflight `OPTIONS`) sin usar `*` combinado con credenciales.")
                        .tipEntrevista("Aclara que CORS lo aplica el navegador (por eso `curl` o Postman no muestran errores CORS) y nunca reemplaza la autenticación del backend.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("SEC-006")
                        .categoria(CategoriaQuiz.SEGURIDAD)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("¿Qué protege la cabecera `Content-Security-Policy (CSP)` (como la configurada en `SecurityHeadersFilter` de este proyecto)?")
                        .opciones(
                                "Encripta el tráfico entre el cliente y PostgreSQL",
                                "Restringe desde qué orígenes el navegador puede cargar y ejecutar scripts, estilos o iframes, mitigando ataques de XSS y Clickjacking",
                                "Reemplaza la validación de JWT en el backend",
                                "Aumenta el límite de conexiones de HikariCP"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Con `script-src 'self'` y `frame-ancestors 'none'`, aunque un atacante lograra inyectar un `<script>` externo o meter tu web en un `<iframe>`, el navegador bloquea la ejecución.")
                        .tipEntrevista("¡Puedes presumir tu propio proyecto! Comenta que en tu portafolio implementaste un `OncePerRequestFilter` con CSP, HSTS, X-Frame-Options y X-Content-Type-Options.")
                        .build(),

                // ======================= 10. REST, MICROSERVICIOS & DEVOPS =======================
                TriviaPregunta.builder()
                        .codigo("API-001")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("En el diseño de APIs REST, ¿qué significa que un método HTTP como `PUT` o `DELETE` sea **idempotente**?")
                        .opciones(
                                "Que siempre devuelve código 200 OK sin consultar la BD",
                                "Que ejecutar la misma petición 1 vez o N veces consecutivas deja el recurso en el mismo estado final (a diferencia de POST, que puede crear N recursos duplicados)",
                                "Que no requiere cuerpo JSON",
                                "Que nunca modifica datos en el servidor"
                        )
                        .indiceCorrecto(1)
                        .explicacion("`GET`, `PUT` y `DELETE` son idempotentes por especificación. `POST` no lo es (reintentar un POST de pago sin una `Idempotency-Key` puede cobrar dos veces). `PUT` reemplaza el recurso completo; `PATCH` actualiza parcialmente.")
                        .tipEntrevista("Saber distinguir `PUT` vs `PATCH` e idempotencia ante reintentos de red es clave para vacantes Java Backend.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-002")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué diferencia hay entre `git merge` y `git rebase` al integrar cambios de `main` en tu rama de feature?")
                        .opciones(
                                "git rebase borra el historial completo del repositorio remoto",
                                "git merge conserva el historial ramificado creando un commit de unión; git rebase reaplica tus commits encima del último commit de main produciendo un historial lineal",
                                "git merge solo funciona si no hay conflictos",
                                "Son idénticos en el árbol de commits"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Rebase genera un historial limpio y lineal, pero reescribe hashes de commits. Regla de oro: nunca hagas `rebase` sobre ramas compartidas públicas (`main`, `develop`) porque obligaría a `push --force` y rompería el trabajo del equipo.")
                        .tipEntrevista("Citar la regla de oro de no hacer rebase en ramas compartidas demuestra experiencia real trabajando en equipo.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-003")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Qué problema resuelve el patrón **Circuit Breaker** (ej. Resilience4j) en una arquitectura de microservicios?")
                        .opciones(
                                "Balancea la carga DNS entre regiones de AWS",
                                "Evita fallos en cascada dejando de llamar temporalmente a un servicio caído o muy lento (estado OPEN), devolviendo un fallback rápido hasta que se recupere (HALF-OPEN -> CLOSED)",
                                "Encripta los mensajes entre microservicios",
                                "Reemplaza la base de datos relacional por Kafka"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Si el Servicio B tarda 30s en responder, los hilos del Servicio A se saturan esperando y cae todo el sistema. El Circuit Breaker 'abre el circuito' al detectar alta tasa de errores y protege los recursos del llamador.")
                        .tipEntrevista("Nombra los 3 estados del Circuit Breaker: `CLOSED` (normal), `OPEN` (fallo rápido / fallback) y `HALF_OPEN` (prueba controlada de recuperación).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-004")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("En el patrón de caché **Cache-Aside** (con Redis + `@Cacheable` en Spring), ¿qué ocurre cuando hay un *cache miss*?")
                        .opciones(
                                "La API devuelve 404 Not Found inmediatamente",
                                "La aplicación consulta la base de datos, guarda el resultado en Redis (con un TTL) y lo devuelve al cliente para que las siguientes lecturas sean rápidas",
                                "Redis consulta automáticamente a PostgreSQL sin pasar por la app",
                                "Se reinicia el pool de conexiones"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Cache-Aside es el patrón más común: en *cache hit* responde en milisegundos desde Redis; en *cache miss* va a BD y rellena la caché. Al actualizar o borrar datos usa `@CacheEvict` o `@CachePut` para evitar datos obsoletos.")
                        .tipEntrevista("Menciona siempre el TTL (Time-To-Live) y la estrategia de invalidación de caché, porque 'invalidar caché' es uno de los problemas clásicos en producción.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-005")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Por qué se recomienda usar un **Dockerfile Multi-Stage** para empaquetar aplicaciones Spring Boot?")
                        .codigoEjemplo("FROM maven:3.9-eclipse-temurin-21 AS build\n...\nFROM eclipse-temurin:21-jre-alpine\nCOPY --from=build /app/target/*.jar app.jar")
                        .opciones(
                                "Porque permite ejecutar dos bases de datos dentro del mismo contenedor",
                                "Porque compilas con JDK + Maven en una etapa y copias SOLO el .jar final a una imagen ligera con JRE, reduciendo drásticamente el tamaño y la superficie de ataque",
                                "Porque Docker no permite ejecutar Java 21 sin multi-stage",
                                "Porque evita usar variables de entorno"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Una imagen con Maven + JDK + código fuente pesa >600 MB y expone herramientas innecesarias. La imagen final con solo JRE + `.jar` pesa ~150-200 MB, despliega mucho más rápido y es más segura.")
                        .tipEntrevista("Bonus: mencionar correr el contenedor con usuario no-root (`USER appuser`) demuestra mentalidad DevSecOps.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-006")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.SENIOR)
                        .enunciado("¿Cuándo tiene sentido elegir una comunicación **asíncrona por eventos (Kafka)** frente a llamadas **síncronas HTTP/REST** entre microservicios?")
                        .opciones(
                                "Siempre que necesites respuesta inmediata en el mismo milisegundo (ej. validar login)",
                                "Cuando quieres desacoplar productor y consumidores, absorber picos de tráfico y disparar múltiples reacciones independientes (ej. al crear un pedido: notificar, facturar y actualizar analítica)",
                                "Cuando solo existe un monolito con una tabla",
                                "Para reemplazar todas las consultas GET del frontend"
                        )
                        .indiceCorrecto(1)
                        .explicacion("HTTP/REST es ideal para consultas y comandos que requieren respuesta inmediata. Los eventos (Kafka) brillan en flujos desacoplados y tolerantes a fallos, a cambio de abrazar consistencia eventual y mayor complejidad operativa.")
                        .tipEntrevista("Nunca digas 'microservicios y Kafka siempre son mejores': un Senior evalúa trade-offs (monolito modular vs microservicios, consistencia fuerte vs eventual).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-007")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("En los códigos de estado HTTP, ¿qué indica cada familia (`2xx`, `3xx`, `4xx`, `5xx`)?")
                        .opciones(
                                "2xx = error de cliente, 4xx = éxito, 5xx = redirección",
                                "2xx = éxito, 3xx = redirección, 4xx = error del cliente (petición inválida/auth/no encontrado), 5xx = error del servidor",
                                "4xx siempre significa que el servidor está caído",
                                "5xx significa que falta un parámetro en el JSON del cliente"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Distinguir 4xx (culpa de la petición del cliente: reintentar igual no lo arregla) de 5xx (fallo en servidor o infraestructura: a menudo reintentable con backoff) es esencial para APIs y observabilidad.")
                        .tipEntrevista("Memoriza los indispensables: `200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `429 Too Many Requests`, `500`, `502`, `503`, `504`.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-008")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Qué código HTTP debes devolver en una API RESTful cuando: (1) creas un recurso nuevo con `POST`, y (2) eliminas un recurso con `DELETE` sin cuerpo de respuesta?")
                        .opciones(
                                "200 OK en ambos casos siempre",
                                "201 Created (idealmente con cabecera `Location`) al crear, y 204 No Content al eliminar sin devolver body",
                                "404 Not Found al eliminar y 202 Accepted al crear",
                                "500 Internal Server Error si el body está vacío"
                        )
                        .indiceCorrecto(1)
                        .explicacion("En Spring Boot puedes usar `ResponseEntity.status(HttpStatus.CREATED).body(dto)` para `201` y `ResponseEntity.noContent().build()` para `204`.")
                        .tipEntrevista("También conoce `202 Accepted` para operaciones asíncronas que se encolan (ej. generar un reporte pesado o publicar un evento en Kafka).")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-009")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Cuándo usar `400 Bad Request`, `409 Conflict`, `422 Unprocessable Entity` y `429 Too Many Requests`?")
                        .opciones(
                                "Todos significan que el usuario no inició sesión",
                                "400 = sintaxis/validación básica inválida; 409 = conflicto de estado (ej. email ya registrado o stock insuficiente); 422 = JSON válido pero viola regla semántica; 429 = límite de rate limiting excedido",
                                "409 significa servidor sin memoria y 429 significa recurso borrado",
                                "Spring Boot solo permite devolver 400 y 500"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Elegir códigos 4xx precisos permite que el frontend o app móvil reaccione bien (por ejemplo, ante `429` leer la cabecera `Retry-After` y esperar; ante `409` avisar que el correo ya existe).")
                        .tipEntrevista("Si un cliente intenta registrar un usuario con un correo duplicado, devolver `409 Conflict` es mucho más profesional que un `500` por excepción SQL.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-010")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("En producción, ¿cuál es la diferencia entre los errores `500`, `502`, `503` y `504`?")
                        .opciones(
                                "Todos son errores de validación del formulario HTML",
                                "500 = excepción no controlada en tu app; 502 Bad Gateway = respuesta inválida de un servidor upstream; 503 Service Unavailable = servicio sobrecargado/en mantenimiento; 504 Gateway Timeout = el upstream tardó demasiado en responder",
                                "504 significa que la URL no existe en el servidor",
                                "502 significa que el token JWT expiró"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Cuando usas proxies/gateways (Nginx, Vercel, API Gateway -> Railway), un `502`/`504` suele indicar que el proxy no recibió respuesta válida o a tiempo del backend Spring Boot.")
                        .tipEntrevista("Saber leer estos 4 códigos en producción te ahorra horas al diagnosticar incidentes entre frontend, API Gateway y microservicios.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-011")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.JUNIOR)
                        .enunciado("¿Cuál de estas rutas sigue correctamente las convenciones de una **API RESTful** (recursos con sustantivos en plural + verbos HTTP)?")
                        .opciones(
                                "POST /api/crearNuevoProducto y GET /api/obtenerTodosLosProductos",
                                "POST /api/productos, GET /api/productos/{id}, DELETE /api/productos/{id} y GET /api/productos?categoria=java&page=0",
                                "GET /api/borrarProducto/15",
                                "POST /api/accion?tipo=consultar&id=15"
                        )
                        .indiceCorrecto(1)
                        .explicacion("En RESTful las URLs representan **recursos** (sustantivos en plural), la acción la indica el **método HTTP** (`GET/POST/PUT/PATCH/DELETE`), `@PathVariable` identifica un recurso específico (`/productos/15`) y `@RequestParam` sirve para filtros, búsqueda y paginación (`?page=0&size=20`).")
                        .tipEntrevista("Menciona también el principio **Stateless**: cada petición lleva toda la información necesaria (ej. JWT) sin depender de sesiones guardadas en RAM del servidor, permitiendo escalar horizontalmente.")
                        .build(),

                TriviaPregunta.builder()
                        .codigo("API-012")
                        .categoria(CategoriaQuiz.ARQUITECTURA_API)
                        .dificultad(DificultadQuiz.MID)
                        .enunciado("¿Para qué sirve `@RestControllerAdvice` + `@ExceptionHandler` en una API RESTful de Spring Boot?")
                        .codigoEjemplo("@RestControllerAdvice\npublic class GlobalExceptionHandler {\n  @ExceptionHandler(RecursoNoEncontradoException.class)\n  public ProblemDetail handleNotFound(RecursoNoEncontradoException ex) {\n    return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());\n  }\n}")
                        .opciones(
                                "Para ejecutar consultas SQL más rápido",
                                "Para centralizar el manejo de excepciones de todos los controllers y devolver respuestas de error JSON consistentes (como RFC 7807 `ProblemDetail`) sin filtrar stack traces internos",
                                "Para reemplazar la anotación @RestController",
                                "Para desactivar la validación @Valid"
                        )
                        .indiceCorrecto(1)
                        .explicacion("Evita repetir bloques `try/catch` en cada endpoint y garantiza que nunca se filtre un stack trace de Java/SQL al cliente (buena práctica OWASP), entregando un formato estándar de error.")
                        .tipEntrevista("Mencionar `ProblemDetail` (soporte nativo desde Spring Boot 3 / RFC 7807) demuestra que estás actualizado con Spring moderno.")
                        .build()
        );
    }
}
