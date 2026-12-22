package com.portafolio.web.quiz.service;

import com.portafolio.web.quiz.dto.QuizDtos.BloqueLecturaDto;
import com.portafolio.web.quiz.dto.QuizDtos.PreguntaBloqueDto;
import java.util.List;
import org.springframework.stereotype.Service;

/**
 * Documentación atómica organizada en 12 carpetas temáticas con subtemas individuales (1 concepto a la vez).
 * Cada subtema incluye:
 *  - Explicación clara en puntos cortos
 *  - Ejemplo cotidiano fácil de explicar a alguien no técnico
 *  - Sección "No confundir con..." (mitos y confusiones comunes en entrevistas)
 *  - Ejemplo de código real + 2 preguntas (principal y alterna si te equivocas)
 */
@Service
public class LecturaService {

    private final List<BloqueLecturaDto> bloques = construirBloques();

    public List<BloqueLecturaDto> listarBloques() {
        return bloques;
    }

    private List<BloqueLecturaDto> construirBloques() {
        return List.of(
                // ===================== 01. POO: LOS 4 PILARES (1 SUBTEMA POR PILAR) =====================
                new BloqueLecturaDto(
                        "LEC-POO-1", "MOD-01-POO", "01. POO: Los 4 Pilares", "POO", 1,
                        "Pilar 1: Abstracción",
                        "La Abstracción consiste en mostrar solo el QUÉ hace un objeto y ocultar el CÓMO lo hace por dentro:\n"
                                + "• En Java se expresa con interfaces ('interface') o clases abstractas ('abstract class').\n"
                                + "• Permite que el resto del sistema dependa de contratos simples y no de detalles internos.",
                        "Ejemplo fácil: Al manejar un auto usas el volante y los pedales (la interfaz); no necesitas saber cómo funciona la inyección de gasolina ni las bujías por dentro.",
                        "No confundir con Encapsulamiento: Abstracción decide QUÉ operaciones simples exponer (diseño/contrato); Encapsulamiento protege los datos privados por dentro (implementación).",
                        "public interface PasarelaPago {\n  void cobrar(BigDecimal monto); // Solo dice QUÉ hace, no CÓMO\n}",
                        new PreguntaBloqueDto(
                                "¿Qué logra el pilar de Abstracción en POO?",
                                List.of(
                                        "Exponer solo el contrato esencial (qué hace) ocultando la complejidad interna",
                                        "Ocultar contraseñas de usuarios usando BCrypt en la base de datos",
                                        "Copiar código entre clases para evitar crear interfaces",
                                        "Convertir atributos privados en variables globales static"
                                ),
                                0,
                                "La abstracción simplifica el diseño exponiendo contratos claros (interfaces/clases abstractas) sin revelar detalles internos."
                        ),
                        new PreguntaBloqueDto(
                                "¿En qué se diferencia Abstracción de Encapsulamiento?",
                                List.of(
                                        "Son exactamente el mismo pilar con dos nombres distintos",
                                        "Abstracción define contratos simples (qué hace); Encapsulamiento protege el estado interno",
                                        "Abstracción solo existe en SQL y Encapsulamiento solo en Java",
                                        "Encapsulamiento usa interfaces y Abstracción usa variables private"
                                ),
                                1,
                                "La abstracción se enfoca en modelar contratos simples a nivel de diseño; el encapsulamiento protege los datos e invariantes internos."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-POO-2", "MOD-01-POO", "01. POO: Los 4 Pilares", "POO", 2,
                        "Pilar 2: Encapsulamiento",
                        "El Encapsulamiento protege el estado interno de un objeto para que nadie lo deje en un estado inválido:\n"
                                + "• Declaras los atributos como 'private'.\n"
                                + "• Expones métodos públicos que validan las reglas de negocio antes de modificar el dato.\n"
                                + "• Modificadores en Java: private (solo clase), sin modificador (paquete), protected (paquete + hijos), public (todos).",
                        "Ejemplo fácil: En una cuenta bancaria no puedes meter la mano a la bóveda y cambiar tu saldo a -500; tienes que pasar por el cajero (método retirar), que primero revisa si te alcanza el dinero.",
                        "No confundir Encapsulamiento con poner getters y setters mecánicos a todo: si pones 'setSaldo(nuevoSaldo)' sin validar nada, rompiste la protección real del objeto.",
                        "public class Cuenta {\n  private BigDecimal saldo;\n  public void retirar(BigDecimal monto) {\n    if (monto.compareTo(saldo) > 0) throw new IllegalStateException();\n    saldo = saldo.subtract(monto);\n  }\n}",
                        new PreguntaBloqueDto(
                                "¿Cómo aplica correctamente el Encapsulamiento una clase CuentaBancaria?",
                                List.of(
                                        "Dejando el saldo como public para acceder más rápido",
                                        "Ocultando el saldo como private y validando reglas antes de modificarlo",
                                        "Haciendo todos los métodos static",
                                        "Eliminando el constructor de la clase"
                                ),
                                1,
                                "Encapsular protege las invariantes del objeto impidiendo modificaciones directas que dejen estados inválidos."
                        ),
                        new PreguntaBloqueDto(
                                "¿Por qué poner getters y setters sin validación a todos los campos NO garantiza buen encapsulamiento?",
                                List.of(
                                        "Porque Java no permite métodos set() en clases públicas",
                                        "Porque permite que cualquiera modifique el estado saltándose las reglas de negocio",
                                        "Porque los setters hacen que la clase sea inmutable",
                                        "Porque impide guardar la clase con JPA"
                                ),
                                1,
                                "Un setter ciego expone el dato casi igual que hacerlo public; los métodos deben proteger las reglas del dominio."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-POO-3", "MOD-01-POO", "01. POO: Los 4 Pilares", "POO", 3,
                        "Pilar 3: Herencia (y cuándo usar Composición)",
                        "La Herencia ('extends') permite que una clase hija reutilice atributos y métodos de una clase padre:\n"
                                + "• En Java una clase solo puede heredar de UNA clase padre ('extends'), pero implementar MUCHAS interfaces ('implements').\n"
                                + "• Buena práctica moderna: favorece Composición (tener un objeto colaborador adentro) sobre herencias profundas y frágiles.",
                        "Ejemplo fácil: Herencia es 'un Perro ES un Animal'. Composición es 'un Auto TIENE un Motor': si mañana cambias de motor eléctrico a gasolina, no tienes que reconstruir todo el auto.",
                        "No confundir herencia de clases con implementar interfaces: heredar acopla fuertemente al padre; implementar una interfaz solo promete cumplir un contrato.",
                        "// Composición (recomendada): el servicio TIENE un repositorio\npublic class QuizService {\n  private final TriviaPreguntaRepository repo;\n}",
                        new PreguntaBloqueDto(
                                "¿Cuántas clases padre puede heredar ('extends') una clase en Java?",
                                List.of(
                                        "Solo una clase padre, pero puede implementar múltiples interfaces",
                                        "Todas las clases que necesite separadas por comas",
                                        "Ninguna, porque Java solo permite interfaces",
                                        "Hasta 3 clases abstractas como máximo"
                                ),
                                0,
                                "Java evita el problema del diamante permitiendo herencia simple de clases y múltiple de interfaces."
                        ),
                        new PreguntaBloqueDto(
                                "¿Por qué se recomienda 'favorecer composición sobre herencia' en sistemas reales?",
                                List.of(
                                        "Porque reduce el acoplamiento rígido y permite intercambiar colaboradores en runtime",
                                        "Porque la palabra extends fue eliminada en Java 21",
                                        "Porque la composición evita escribir constructores",
                                        "Porque la herencia no funciona en Spring Boot"
                                ),
                                0,
                                "La composición evita jerarquías rígidas (clase base frágil) y permite cambiar comportamiento fácilmente (como en Strategy)."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-POO-4", "MOD-01-POO", "01. POO: Los 4 Pilares", "POO", 4,
                        "Pilar 4: Polimorfismo (Overriding vs Overloading)",
                        "El Polimorfismo permite tratar distintos objetos bajo una misma interfaz y que cada uno responda a su manera:\n"
                                + "• Sobrescritura (Overriding / @Override): ocurre en tiempo de ejecución; la clase hija redefine el método heredado.\n"
                                + "• Sobrecarga (Overloading): mismo nombre de método en la MISMA clase con distintos parámetros (compilación).",
                        "Ejemplo fácil: El botón 'Encender' de un control remoto universal sirve para la TV, la bocina y el clima, pero cada aparato ejecuta su propia acción al recibir la señal.",
                        "No confundir Sobrecarga con Sobrescritura: cambiar solo el tipo de retorno NO es sobrecarga válida; y los métodos private, static o final NO se pueden sobrescribir.",
                        "Notificador n = new SmsNotificador();\nn.enviar(\"Código: 1234\"); // Ejecuta SmsNotificador en runtime",
                        new PreguntaBloqueDto(
                                "Si una referencia 'Notificador' ejecuta el método enviar() de 'SmsNotificador' en ejecución, ¿qué pilar es?",
                                List.of(
                                        "Encapsulamiento",
                                        "Polimorfismo dinámico (Sobrescritura)",
                                        "Sobrecarga estática",
                                        "Inyección SQL"
                                ),
                                1,
                                "La JVM resuelve en tiempo de ejecución qué implementación concreta ejecutar según el objeto real en memoria."
                        ),
                        new PreguntaBloqueDto(
                                "¿Cuál es la diferencia clave entre Sobrecarga (Overloading) y Sobrescritura (Overriding)?",
                                List.of(
                                        "Sobrecarga cambia parámetros en la misma clase; Sobrescritura redefine un método heredado",
                                        "Sobrecarga requiere @Override y Sobrescritura no",
                                        "Son exactamente lo mismo",
                                        "Sobrescritura solo funciona en métodos static"
                                ),
                                0,
                                "Sobrecarga se resuelve en compilación dentro de la misma clase; sobrescritura se resuelve en runtime entre padre/interfaz e hijo."
                        )
                ),

                // ===================== 02. JAVA CORE MODERNO (1 SUBTEMA POR HERRAMIENTA) =====================
                new BloqueLecturaDto(
                        "LEC-JAVA-1", "MOD-02-JAVA", "02. Java Core Moderno", "JAVA_CORE", 1,
                        "Lambdas (->) y Method References (::)",
                        "Permiten escribir funciones cortas sin crear clases anónimas largas:\n"
                                + "• La flecha '->' se lee: 'toma este parámetro y devuélveme esto'.\n"
                                + "• El doble dos puntos '::' es un atajo cuando la lambda solo llama a un método ya existente.\n"
                                + "• Funcionan con interfaces funcionales (interfaces con 1 solo método abstracto, ej. Predicate, Function).",
                        "Ejemplo fácil: En vez de redactar una carta formal de 1 página para decirle a alguien 'dame solo los mayores de 18', le pasas una nota rápida: 'persona -> persona.edad >= 18'.",
                        "No confundir '->' con un operador de comparación ni con punteros de C/C++: en Java es únicamente sintaxis para funciones cortas (lambdas).",
                        "lista.stream()\n  .filter(p -> p.getPrecio() > 100) // Lambda\n  .map(Producto::getNombre)         // Method Reference\n  .toList();",
                        new PreguntaBloqueDto(
                                "¿Qué significa la sintaxis 'Producto::getNombre' en Java moderno?",
                                List.of(
                                        "Un Method Reference: atajo legible equivalente a 'p -> p.getNombre()'",
                                        "Una herencia múltiple entre Producto y getNombre",
                                        "Una consulta SQL directa a la columna nombre",
                                        "Un operador para comparar dos direcciones de memoria"
                                ),
                                0,
                                "El doble dos puntos (::) referencia directamente un método existente cuando la lambda solo delega en él."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué requisito necesita una interfaz para poder implementarse con una Lambda '->'?",
                                List.of(
                                        "Tener al menos 5 métodos abstractos",
                                        "Ser una interfaz funcional (tener exactamente 1 método abstracto)",
                                        "Heredar de la clase Thread",
                                        "Estar anotada con @Entity"
                                ),
                                1,
                                "Las lambdas implementan interfaces funcionales (un único método abstracto), como Runnable, Predicate o Function."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-JAVA-2", "MOD-02-JAVA", "02. Java Core Moderno", "JAVA_CORE", 2,
                        "Streams (Pipeline Lazy vs Operación Terminal)",
                        "Un Stream procesa colecciones de forma declarativa (filter, map, sorted) sin modificar la lista original:\n"
                                + "• Operaciones intermedias (filter, map) son LAZY: solo arman el plan, NO ejecutan nada.\n"
                                + "• Operaciones terminales (toList, count, forEach) encienden el pipeline y producen el resultado.\n"
                                + "• Un Stream solo puede consumirse UNA vez.",
                        "Ejemplo fácil: Un Stream es una banda transportadora de fábrica apagada: puedes acomodar estaciones de filtrado y empaque, pero hasta que no aprietas el botón final (.toList()), nada se mueve.",
                        "No confundir Stream de colecciones (java.util.stream) con InputStream de archivos (java.io): el primero procesa datos en memoria; el segundo lee bytes de disco o red.",
                        "List<String> nombres = usuarios.stream()\n    .filter(u -> u.activo())\n    .map(Usuario::nombre)\n    .toList(); // Aquí se ejecuta todo",
                        new PreguntaBloqueDto(
                                "¿Qué pasa si escribes lista.stream().filter(...).map(...) sin ninguna operación terminal?",
                                List.of(
                                        "Modifica la lista original de inmediato",
                                        "No se ejecuta nada porque las operaciones intermedias son perezosas (lazy)",
                                        "Lanza NullPointerException",
                                        "Crea hilos paralelos automáticamente"
                                ),
                                1,
                                "Los Streams son lazy: necesitan una operación terminal (.toList, .count, .collect) para procesar elementos."
                        ),
                        new PreguntaBloqueDto(
                                "¿Un Stream modifica la colección original sobre la que se creó?",
                                List.of(
                                        "Sí, siempre borra los elementos filtrados de la lista original",
                                        "No, produce un resultado nuevo dejando intacta la fuente original",
                                        "Solo si se usa .map()",
                                        "Sí, a menos que la lista sea static"
                                ),
                                1,
                                "Los Streams son no destructivos: crean una nueva salida sin mutar la colección original."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-JAVA-3", "MOD-02-JAVA", "02. Java Core Moderno", "JAVA_CORE", 3,
                        "Optional<T> (orElse vs orElseGet)",
                        "Optional<T> hace explícito en el tipo de retorno que un valor puede no existir (evitando NullPointerException):\n"
                                + "• Se usa como valor de retorno en repositorios/servicios (ej. findById).\n"
                                + "• orElse(f()): SIEMPRE ejecuta f() aunque el Optional tenga valor.\n"
                                + "• orElseGet(() -> f()): solo ejecuta la lambda si el Optional está vacío.",
                        "Ejemplo fácil: Optional es una caja con etiqueta 'Puede venir vacía'. orElse(comprarPan()) compra pan SIEMPRE aunque la caja ya traiga pan; orElseGet(() -> comprarPan()) solo va a la tienda si la caja estaba vacía.",
                        "No usar Optional como campo de una @Entity JPA ni como parámetro de métodos: fue diseñado para valores de retorno.",
                        "Usuario u = repo.findById(id)\n    .orElseGet(() -> crearUsuarioInvitado()); // Solo corre si no existe",
                        new PreguntaBloqueDto(
                                "¿Cuál es la diferencia clave entre Optional.orElse(f()) y Optional.orElseGet(() -> f())?",
                                List.of(
                                        "Son exactamente iguales",
                                        "orElse() siempre ejecuta f(); orElseGet() solo ejecuta el Supplier si está vacío",
                                        "orElseGet() lanza excepción si hay valor",
                                        "orElse() es mejor para llamadas a base de datos"
                                ),
                                1,
                                "En Java los argumentos de un método se evalúan antes de invocarlo; por eso orElse() siempre ejecuta f(), mientras orElseGet() es perezoso."
                        ),
                        new PreguntaBloqueDto(
                                "¿Dónde se recomienda usar Optional<T> principalmente?",
                                List.of(
                                        "Como tipo de retorno de métodos que pueden no encontrar un resultado",
                                        "Como clave primaria @Id en entidades JPA",
                                        "En lugar de todos los tipos primitivos int y boolean",
                                        "Como parámetro obligatorio en todos los constructores"
                                ),
                                0,
                                "Optional está diseñado para retornos (como findById), haciendo explícita la posible ausencia de valor."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-JAVA-4", "MOD-02-JAVA", "02. Java Core Moderno", "JAVA_CORE", 4,
                        "Java record (DTOs Inmutables)",
                        "Introducido en Java 16+, 'record' crea clases portadoras de datos inmutables en una línea:\n"
                                + "• Genera automáticamente constructor canónico, accesores (id(), nombre()), equals(), hashCode() y toString().\n"
                                + "• Es implícitamente 'final' (no se puede heredar de él) y sus campos son 'final'.\n"
                                + "• Ideal para DTOs (respuestas/peticiones JSON) y Value Objects.",
                        "Ejemplo fácil: Un record es un ticket impreso sellado: trae todos los datos claros en 1 línea y nadie puede borrarle ni cambiarle el monto después de emitido.",
                        "No confundir record con @Entity de JPA: NO uses records como entidades Hibernate porque Hibernate necesita proxies y constructores vacíos mutables.",
                        "public record PreguntaPublicaDto(\n    Long id, String codigo, String enunciado\n) {}",
                        new PreguntaBloqueDto(
                                "¿Por qué NO se recomienda usar un Java 'record' como entidad @Entity de JPA/Hibernate?",
                                List.of(
                                        "Porque los records son final e inmutables y Hibernate necesita proxies y constructor sin argumentos",
                                        "Porque Jackson no puede convertir records a JSON",
                                        "Porque un record no puede tener más de 2 atributos",
                                        "Porque solo funciona con bases de datos H2"
                                ),
                                0,
                                "Hibernate requiere constructores sin argumentos y proxies dinámicos (que no funcionan con clases final e inmutables como record)."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué genera automáticamente el compilador al declarar 'public record UsuarioDto(Long id, String nombre) {}'?",
                                List.of(
                                        "Solo getters y setters mutables",
                                        "Constructor, accesores inmutables, equals(), hashCode() y toString()",
                                        "Una tabla SQL automática en PostgreSQL",
                                        "Un controlador REST en /api/usuarios"
                                ),
                                1,
                                "Un record elimina boilerplate generando constructor canónico, accesores, equals, hashCode y toString inmutables."
                        )
                ),

                // ===================== 03. SPRING FRAMEWORK (SEPARADO DE SPRING BOOT) =====================
                new BloqueLecturaDto(
                        "LEC-SPR-1", "MOD-03-SPRING", "03. Spring Framework (Core)", "SPRING_BOOT", 1,
                        "Contenedor IoC, Beans y Scope Singleton",
                        "Spring Framework (el núcleo) es un contenedor que gestiona el ciclo de vida de tus objetos (Beans):\n"
                                + "• IoC (Inversión de Control): el contenedor crea y conecta tus clases (@Component, @Service, @Repository).\n"
                                + "• Scope Singleton (por defecto): existe 1 sola instancia compartida por toda la aplicación.\n"
                                + "• Tus @Service deben ser stateless (sin guardar datos de un usuario en atributos de clase).",
                        "Ejemplo fácil: En vez de ir tú a sembrar, cosechar y cocinar cada ingrediente, el contenedor Spring es el jefe de cocina que te entrega cada utensilio listo en tu estación.",
                        "No confundir Spring Framework con Spring Boot: Spring Framework es el motor base (IoC, DI, AOP, MVC); Spring Boot es la capa superior que autoconfigura todo y trae Tomcat embebido.",
                        "@Service // Spring crea 1 sola instancia (Singleton) y la comparte\npublic class QuizService { ... }",
                        new PreguntaBloqueDto(
                                "¿Cuál es la diferencia fundamental entre Spring Framework y Spring Boot?",
                                List.of(
                                        "Son exactamente el mismo archivo jar con otro nombre comercial",
                                        "Spring Framework es el núcleo (IoC, DI, AOP, MVC); Spring Boot añade auto-configuración y servidor embebido",
                                        "Spring Boot reemplaza a Java por Kotlin obligatoriamente",
                                        "Spring Framework solo sirve para bases de datos NoSQL"
                                ),
                                1,
                                "Spring Boot se construye encima de Spring Framework para eliminar configuración manual mediante starters y auto-configuración."
                        ),
                        new PreguntaBloqueDto(
                                "¿Por qué un @Service Singleton de Spring debe ser stateless (sin datos de usuario en atributos)?",
                                List.of(
                                        "Porque muchos hilos de distintos usuarios comparten la misma instancia y se mezclarían sus datos",
                                        "Porque Java prohíbe variables dentro de clases anotadas",
                                        "Porque Spring destruye el servicio cada 5 segundos",
                                        "Porque los atributos privados no se guardan en RAM"
                                ),
                                0,
                                "Al compartirse 1 instancia entre todas las peticiones concurrentes, cualquier estado mutable por usuario causaría race conditions."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-SPR-2", "MOD-03-SPRING", "03. Spring Framework (Core)", "SPRING_BOOT", 2,
                        "Inyección de Dependencias (Constructor vs @Autowired)",
                        "La Inyección de Dependencias (DI) entrega a cada clase los colaboradores que necesita:\n"
                                + "• Inyección por constructor (recomendada): permite campos 'final', garantiza que el objeto nace completo y facilita tests sin levantar Spring.\n"
                                + "• Si una clase tiene un solo constructor, ni siquiera necesitas escribir @Autowired.\n"
                                + "• Evita @Autowired en campos privados (oculta dependencias y complica tests).",
                        "Ejemplo fácil: Un enchufe estándar en la pared: la lámpara recibe electricidad por el conector sin saber si viene de paneles solares o de la red pública.",
                        "No confundir DIP, IoC y DI: DIP es el principio SOLID (depender de interfaces), IoC es el patrón (ceder el control al contenedor) y DI es la técnica concreta (pasar dependencias por constructor).",
                        "@Service\npublic class InventarioService {\n  private final ProductoRepository repo;\n  public InventarioService(ProductoRepository repo) { this.repo = repo; }\n}",
                        new PreguntaBloqueDto(
                                "¿Por qué se prefiere Inyección por Constructor sobre @Autowired en campos privados?",
                                List.of(
                                        "Permite campos final, hace explícitas las dependencias y facilita tests unitarios sin levantar Spring",
                                        "Porque @Autowired en campos dejó de compilar en Java 21",
                                        "Porque convierte el bean automáticamente en scope prototype",
                                        "Porque evita usar repositorios JPA"
                                ),
                                0,
                                "Con constructor puedes instanciar 'new Servicio(mockRepo)' directo en un test y garantizar inmutabilidad con final."
                        ),
                        new PreguntaBloqueDto(
                                "Si una clase @Service tiene un único constructor, ¿es obligatorio anotarlo con @Autowired?",
                                List.of(
                                        "Sí, de lo contrario Spring lanza NullPointerException",
                                        "No, Spring lo detecta e inyecta automáticamente sin necesidad de escribir @Autowired",
                                        "Solo si usas PostgreSQL",
                                        "Sí, a menos que el constructor sea private"
                                ),
                                1,
                                "Desde Spring 4.3, un único constructor en un bean gestionado se inyecta automáticamente sin @Autowired."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-SPR-3", "MOD-03-SPRING", "03. Spring Framework (Core)", "SPRING_BOOT", 3,
                        "@Transactional y el Proxy AOP",
                        "@Transactional agrupa operaciones de BD en una unidad atómica ('todo o nada'):\n"
                                + "• Hace ROLLBACK automático ante RuntimeException y Error (no ante checked exceptions salvo configurar rollbackFor).\n"
                                + "• Usa @Transactional(readOnly = true) en lecturas para optimizar Hibernate.\n"
                                + "• Trampa del Proxy: llamar 'this.metodoB()' dentro de la MISMA clase salta el Proxy y NO abre transacción.",
                        "Ejemplo fácil: El Proxy es el guardia en la entrada del edificio: si llegas desde afuera te registra (abre transacción), pero si caminas de un cubículo a otro adentro (this.metodo()), nunca pasas por la puerta.",
                        "No confundir @Transactional con sincronización de hilos ('synchronized'): @Transactional coordina transacciones SQL en la BD, no bloquea hilos de Java en memoria.",
                        "@Transactional(readOnly = true)\npublic List<Producto> listar() { return repo.findAll(); }",
                        new PreguntaBloqueDto(
                                "¿Por qué falla @Transactional cuando metodoA() llama a this.metodoB() dentro de la misma clase?",
                                List.of(
                                        "Porque la llamada interna con 'this' salta el Proxy AOP de Spring",
                                        "Porque @Transactional solo funciona en métodos private",
                                        "Porque PostgreSQL no soporta transacciones anidadas",
                                        "Porque readOnly=true está activado por defecto"
                                ),
                                0,
                                "El interceptor transaccional vive en el Proxy que envuelve al bean; una auto-invocación directa no atraviesa ese Proxy."
                        ),
                        new PreguntaBloqueDto(
                                "¿Para qué sirve poner @Transactional(readOnly = true) en métodos de solo consulta?",
                                List.of(
                                        "Para impedir que cualquier usuario lea la tabla",
                                        "Optimiza Hibernate (evita dirty checking) y permite enrutar a réplicas de lectura",
                                        "Para borrar la caché de primer nivel automáticamente",
                                        "Para convertir las consultas en asíncronas"
                                ),
                                1,
                                "Indicar readOnly=true le avisa a Hibernate que no necesita rastrear cambios para flush, mejorando el rendimiento."
                        )
                ),

                // ===================== 04. SPRING BOOT (SU PROPIA CARPETA) =====================
                new BloqueLecturaDto(
                        "LEC-SB-1", "MOD-04-BOOT", "04. Spring Boot", "SPRING_BOOT", 1,
                        "Auto-Configuración, Starters y @SpringBootApplication",
                        "Spring Boot acelera crear aplicaciones listas para producción sobre Spring Framework:\n"
                                + "• Starters (ej. spring-boot-starter-webmvc, data-jpa): agrupan dependencias compatibles sin pelearte con versiones.\n"
                                + "• Auto-Configuración: revisa qué librerías existen en tu classpath y crea beans automáticamente usando @ConditionalOnClass y @ConditionalOnMissingBean.\n"
                                + "• Servidor embebido: trae Tomcat adentro del .jar; no necesitas instalar un servidor externo aparte.",
                        "Ejemplo fácil: Spring Framework son las piezas sueltas de una PC; Spring Boot es la PC ya armada y lista para prenderse, donde si conectas un mouse USB (una dependencia) instala el driver sola.",
                        "No confundir Spring Boot con un lenguaje distinto ni con un reemplazo de Spring MVC: Spring Boot configura automáticamente Spring MVC y Tomcat por debajo.",
                        "@SpringBootApplication // = @Configuration + @EnableAutoConfiguration + @ComponentScan\npublic class PortafolioWebApplication { ... }",
                        new PreguntaBloqueDto(
                                "¿Cómo decide Spring Boot qué beans configurar automáticamente al arrancar?",
                                List.of(
                                        "Descargando archivos XML desde internet en cada inicio",
                                        "Evaluando el classpath mediante anotaciones @Conditional (como @ConditionalOnClass y @ConditionalOnMissingBean)",
                                        "Leyendo únicamente el archivo index.html",
                                        "Preguntándole al usuario por consola en tiempo de arranque"
                                ),
                                1,
                                "La auto-configuración usa condiciones (@Conditional) para registrar beans solo cuando la librería está presente y tú no definiste un bean propio."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué ventaja aporta un Starter como 'spring-boot-starter-data-jpa' en pom.xml?",
                                List.of(
                                        "Agrupa dependencias compatibles (Hibernate, Spring Data, HikariCP) listas para usar",
                                        "Crea automáticamente una cuenta gratuita en Supabase",
                                        "Reemplaza el compilador de Java 21",
                                        "Elimina la necesidad de escribir repositorios"
                                ),
                                0,
                                "Los Starters evitan conflictos de versiones trayendo un conjunto probado de librerías para cada capacidad."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-SB-2", "MOD-04-BOOT", "04. Spring Boot", "SPRING_BOOT", 2,
                        "Perfiles (Profiles) y Variables de Entorno",
                        "Permiten ejecutar el MISMO .jar en tu PC (H2), en pruebas o en producción (Render + Supabase) sin cambiar código:\n"
                                + "• Perfiles: application.properties (local) y application-prod.properties (producción con -Dspring.profiles.active=prod).\n"
                                + "• Variables de entorno: ${SPRING_DATASOURCE_PASSWORD} lee secretos del servidor sin subirlos a GitHub.\n"
                                + "• Regla 12-Factor App: jamás hardcodees contraseñas ni llaves en archivos versionados.",
                        "Ejemplo fácil: Es como un enchufe con selector de voltaje (110V en casa, 220V en Europa): el aparato (.jar) es exactamente el mismo, solo cambia la configuración del entorno.",
                        "No confundir perfiles con ramas de Git: no creas una rama 'produccion' con contraseñas escritas; mantienes el mismo código y cambias variables de entorno en Render.",
                        "# En application-prod.properties:\nserver.port=${PORT:8080}\nspring.datasource.password=${SPRING_DATASOURCE_PASSWORD}",
                        new PreguntaBloqueDto(
                                "¿Por qué en application-prod.properties usamos ${SPRING_DATASOURCE_PASSWORD} en vez de escribir la contraseña directa?",
                                List.of(
                                        "Para leer el secreto desde variables de entorno del servidor sin exponerlo en el repositorio Git",
                                        "Porque Spring Boot no acepta caracteres especiales en properties",
                                        "Para que PostgreSQL genere una contraseña aleatoria cada minuto",
                                        "Porque Docker no puede leer archivos .properties"
                                ),
                                0,
                                "Externalizar secretos en variables de entorno protege credenciales y permite usar el mismo artefacto .jar en cualquier entorno."
                        ),
                        new PreguntaBloqueDto(
                                "¿Cómo se activa el perfil 'prod' en el Dockerfile de RoliCode?",
                                List.of(
                                        "Con -Dspring.profiles.active=prod al lanzar java -jar",
                                        "Renombrando pom.xml a pom-prod.xml",
                                        "Eliminando application.properties manualmente",
                                        "Cambiando el puerto 8080 a 5432"
                                ),
                                0,
                                "La propiedad spring.profiles.active=prod le indica a Spring Boot cargar application-prod.properties sobre la configuración base."
                        )
                ),

                // ===================== 05. JPA & HIBERNATE =====================
                new BloqueLecturaDto(
                        "LEC-JPA-1", "MOD-05-JPA", "05. JPA & Hibernate", "JPA", 1,
                        "Entidades (@Entity, @Id y @Enumerated)",
                        "JPA es la especificación estándar de Java y Hibernate es su implementación más usada:\n"
                                + "• @Entity + @Id: mapea una clase Java a una tabla SQL.\n"
                                + "• Constructor sin argumentos (protected): obligatorio para que Hibernate cree instancias vía reflexión.\n"
                                + "• @Enumerated(EnumType.STRING): guarda texto legible ('JUNIOR') en lugar de números (0, 1, 2).",
                        "Ejemplo fácil: Guardar 'JUNIOR' en tu libreta en vez de '0'. Si mañana insertas 'TRAINEE' al inicio de tu lista, el número '0' cambiaría de significado y arruinaría los registros antiguos.",
                        "No confundir JPA con Hibernate: JPA es el contrato/interfaz (las reglas); Hibernate es el motor concreto que genera y ejecuta el SQL por debajo.",
                        "@Entity\npublic class TriviaPregunta {\n  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)\n  private Long id;\n  @Enumerated(EnumType.STRING)\n  private DificultadQuiz dificultad;\n  protected TriviaPregunta() {}\n}",
                        new PreguntaBloqueDto(
                                "¿Cuál es la relación entre JPA y Hibernate?",
                                List.of(
                                        "JPA es la especificación (estándar) y Hibernate es una implementación concreta de JPA",
                                        "Hibernate es una base de datos SQL que reemplaza a PostgreSQL",
                                        "JPA es un framework de frontend para consumir Hibernate",
                                        "Son competidores incompatibles que nunca se usan juntos"
                                ),
                                0,
                                "JPA define las anotaciones e interfaces estándar (@Entity, EntityManager) y Hibernate es el proveedor ORM que las implementa."
                        ),
                        new PreguntaBloqueDto(
                                "¿Por qué se prefiere @Enumerated(EnumType.STRING) sobre EnumType.ORDINAL?",
                                List.of(
                                        "Porque ORDINAL guarda números y reordenar o insertar un valor en el enum corrompe los datos existentes",
                                        "Porque PostgreSQL no soporta enteros",
                                        "Porque STRING impide hacer consultas WHERE",
                                        "Porque ORDINAL solo funciona en H2"
                                ),
                                0,
                                "Guardar el nombre como texto mantiene la base de datos legible e inmune a cambios de orden en el enum."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-JPA-2", "MOD-05-JPA", "05. JPA & Hibernate", "JPA", 2,
                        "FetchType LAZY vs EAGER (Qué es y qué NO es)",
                        "Controla cuándo Hibernate trae los registros de una tabla relacionada:\n"
                                + "• EAGER: trae los datos relacionados de inmediato en la misma operación aunque no los uses.\n"
                                + "• LAZY: retrasa la consulta de la relación hasta el momento exacto en que tu código la pide.\n"
                                + "• Buena práctica: pon @ManyToOne(fetch = FetchType.LAZY) para no traer tablas enteras sin necesidad.",
                        "Ejemplo fácil: EAGER es un mesero que te trae entrada, plato fuerte, postre y café de golpe aunque solo pediste agua. LAZY solo te trae el postre si después lo pides (ahorra memoria y SQL).",
                        "No confundir LAZY con seguridad anti-bots: LAZY NO sirve para retrasar peticiones maliciosas ni frenar bots (eso se hace con Rate Limiting HTTP 429, WAF o CAPTCHA). LAZY es únicamente para rendimiento de memoria y base de datos.",
                        "@ManyToOne(fetch = FetchType.LAZY, optional = false)\n@JoinColumn(name = \"pregunta_id\")\nprivate TriviaPregunta pregunta;",
                        new PreguntaBloqueDto(
                                "¿Para qué sirve realmente FetchType.LAZY en JPA/Hibernate?",
                                List.of(
                                        "Para retrasar ataques de bots y bloquear peticiones HTTP sospechosas",
                                        "Para evitar cargar relaciones innecesarias de la BD hasta que tu código las pida, ahorrando RAM y SQL",
                                        "Para cifrar las columnas sensibles antes de guardarlas",
                                        "Para desactivar las transacciones @Transactional"
                                ),
                                1,
                                "FetchType.LAZY es una estrategia de rendimiento de datos (carga bajo demanda); contra bots se usa Rate Limiting (429) o WAF."
                        ),
                        new PreguntaBloqueDto(
                                "¿Cuál es el FetchType por defecto en @ManyToOne vs @OneToMany en JPA?",
                                List.of(
                                        "@ManyToOne es EAGER por defecto y @OneToMany es LAZY por defecto",
                                        "Ambos son LAZY por defecto",
                                        "@ManyToOne es LAZY y @OneToMany es EAGER",
                                        "Ambos son EAGER por defecto"
                                ),
                                0,
                                "Las relaciones *ToOne son EAGER por defecto en JPA, por eso suele cambiarse explícitamente a FetchType.LAZY."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-JPA-3", "MOD-05-JPA", "05. JPA & Hibernate", "JPA", 3,
                        "El Problema N+1 y JOIN FETCH",
                        "Uno de los problemas de rendimiento más famosos en entrevistas Java:\n"
                                + "• Ocurre cuando haces 1 consulta para traer N registros padre y luego recorres su relación LAZY en un bucle, disparando N consultas extra (1 + N queries).\n"
                                + "• Solución: usar 'JOIN FETCH' en JPQL o '@EntityGraph' para traer padre e hijo en 1 sola consulta SQL.\n"
                                + "• También evita LazyInitializationException mapeando a DTO dentro de @Transactional.",
                        "Ejemplo fácil: Ir al supermercado 1 vez con la lista completa (JOIN FETCH) en vez de ir 1 vez por la lista y hacer 50 viajes separados por cada artículo (N+1).",
                        "No confundir JOIN normal con JOIN FETCH en JPQL: un JOIN normal solo filtra; JOIN FETCH además le ordena a Hibernate hidratar y llenar la relación en memoria en esa misma query.",
                        "@Query(\"SELECT f FROM TriviaFallo f JOIN FETCH f.pregunta WHERE f.dominada = false\")\nList<TriviaFallo> findPendientesConPregunta();",
                        new PreguntaBloqueDto(
                                "¿Cómo se resuelve el problema N+1 en Spring Data JPA?",
                                List.of(
                                        "Usando JOIN FETCH en JPQL o @EntityGraph para traerlo en 1 sola consulta SQL",
                                        "Borrando todos los índices de la tabla",
                                        "Poniendo ddl-auto=create-drop en producción",
                                        "Agregando Thread.sleep() dentro del bucle"
                                ),
                                0,
                                "JOIN FETCH trae en un único viaje SQL tanto la entidad principal como su relación asociada."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué causa la excepción LazyInitializationException en Hibernate?",
                                List.of(
                                        "Intentar leer una relación LAZY cuando la sesión/transacción de Hibernate ya se cerró",
                                        "Olvidar poner un índice en la tabla",
                                        "Usar PostgreSQL en lugar de H2",
                                        "Tener más de 10 columnas en la entidad"
                                ),
                                0,
                                "Fuera de @Transactional la entidad queda detached y el proxy LAZY ya no tiene conexión activa para ir a la BD."
                        )
                ),

                // ===================== 06. JUNIT 5 & MOCKITO =====================
                new BloqueLecturaDto(
                        "LEC-TST-1", "MOD-06-TEST", "06. JUnit 5 & Mockito", "TESTING", 1,
                        "Pruebas Unitarias y Patrón AAA",
                        "Una prueba unitaria valida una sola clase aislada en milisegundos (sin Tomcat ni BD):\n"
                                + "• Arrange (Preparar): creas datos de entrada y configuras respuestas de tus mocks.\n"
                                + "• Act (Actuar): ejecutas el método real que quieres probar.\n"
                                + "• Assert (Verificar): compruebas el resultado con assertEquals/assertTrue y verify().",
                        "Ejemplo fácil: Probar el tablero de un avión en un simulador de vuelo antes de fabricar o despegar el avión real.",
                        "No confundir Prueba Unitaria con Prueba de Integración: la unitaria corre en milisegundos con Mockito (sin Spring ni BD); la de integración (@SpringBootTest) levanta contexto y BD real.",
                        "@Test\nvoid debeCalcularDescuento() {\n  // Arrange -> Act -> Assert\n}",
                        new PreguntaBloqueDto(
                                "¿Qué significan las 3 fases del patrón AAA en JUnit?",
                                List.of(
                                        "Arrange (preparar), Act (ejecutar), Assert (verificar)",
                                        "Auth, Access, Audit",
                                        "Async, Await, Apply",
                                        "Array, Abstract, Annotation"
                                ),
                                0,
                                "Dividir cada test en Arrange, Act y Assert hace evidente qué se prepara, qué se prueba y qué se espera."
                        ),
                        new PreguntaBloqueDto(
                                "¿Por qué las pruebas unitarias con Mockito son mucho más rápidas que @SpringBootTest?",
                                List.of(
                                        "Porque prueban la lógica aislada en memoria sin arrancar Tomcat, Hibernate ni la BD",
                                        "Porque se saltan todas las aserciones assertEquals",
                                        "Porque corren directamente dentro de PostgreSQL",
                                        "Porque desactivan el compilador de Java"
                                ),
                                0,
                                "Sin levantar el contenedor de Spring ni conexiones JDBC, cientos de pruebas unitarias corren en menos de 1 segundo."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-TST-2", "MOD-06-TEST", "06. JUnit 5 & Mockito", "TESTING", 2,
                        "@Mock vs @InjectMocks vs @Spy",
                        "Las 3 anotaciones más preguntadas de Mockito:\n"
                                + "• @Mock: crea un objeto 100% simulado (devuelve valores vacíos/por defecto salvo que uses when()).\n"
                                + "• @InjectMocks: crea la instancia REAL de la clase bajo prueba e inyecta los @Mock dentro.\n"
                                + "• @Spy: envuelve un objeto REAL y ejecuta su código real salvo los métodos que stubbees.",
                        "Ejemplo fácil: En una película, @InjectMocks es el actor protagonista real; @Mock es un doble de acción que solo hace lo que le dices en el guion.",
                        "No confundir @Mock con @InjectMocks: jamás pongas @Mock a la clase que quieres probar (o estarías probando un cascarón vacío).",
                        "@ExtendWith(MockitoExtension.class)\nclass QuizServiceTest {\n  @Mock TriviaPreguntaRepository repo;\n  @InjectMocks QuizService service;\n}",
                        new PreguntaBloqueDto(
                                "¿Qué diferencia hay entre @Mock y @InjectMocks en Mockito?",
                                List.of(
                                        "@Mock simula una dependencia; @InjectMocks crea la clase real e inyecta los mocks",
                                        "@Mock crea la clase real y @InjectMocks simula el repositorio",
                                        "Ambas requieren @SpringBootTest",
                                        "@InjectMocks solo sirve para interfaces"
                                ),
                                0,
                                "@Mock sustituye colaboradores externos (repositorios/APIs) y @InjectMocks instancia la clase real bajo prueba."
                        ),
                        new PreguntaBloqueDto(
                                "¿Cuándo se usa @Spy en Mockito?",
                                List.of(
                                        "Cuando quieres envolver un objeto real y sobrescribir solo un método específico",
                                        "Cuando quieres levantar una base de datos H2",
                                        "Para reemplazar @Test en JUnit 5",
                                        "Para desactivar verify()"
                                ),
                                0,
                                "@Spy es un mock parcial: conserva el comportamiento real salvo en los métodos que stubbees explícitamente."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-TST-3", "MOD-06-TEST", "06. JUnit 5 & Mockito", "TESTING", 3,
                        "when(), verify(), ArgumentCaptor y @WebMvcTest",
                        "Cómo controlar y verificar interacciones en Mockito y Spring:\n"
                                + "• when(repo.findById(1L)).thenReturn(...): define qué responderá el mock (stubbing).\n"
                                + "• verify(repo, times(1)).save(any()): comprueba que tu código SÍ llamó a save() 1 vez.\n"
                                + "• ArgumentCaptor: captura el objeto exacto pasado a save() para inspeccionar sus campos.\n"
                                + "• @WebMvcTest: levanta solo la capa web (Controller, JSON, @Valid, códigos HTTP).",
                        "Ejemplo fácil: when() es darle el guion a un actor; verify() es revisar la cámara de seguridad para confirmar que el repartidor entregó el paquete exactamente 1 vez.",
                        "No mezclar valores fijos con matchers en Mockito: 'when(repo.buscar(1L, anyString()))' falla; usa 'eq(1L)' junto a 'anyString()'.",
                        "when(repo.findById(10L)).thenReturn(Optional.of(p));\nservice.validar(req);\nverify(falloRepo, times(1)).save(any());",
                        new PreguntaBloqueDto(
                                "¿Para qué sirve verify(repo, never()).save(any()) en un test?",
                                List.of(
                                        "Para comprobar que el método save() NO fue invocado en ningún momento",
                                        "Para borrar todos los registros del repositorio",
                                        "Para hacer que save() devuelva null",
                                        "Para saltar el test automáticamente"
                                ),
                                0,
                                "verify(..., never()) garantiza que ante un error o validación fallida no se guardó nada en la base de datos."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué ocurre si escribes when(repo.buscar(1L, anyString())) sin usar eq(1L)?",
                                List.of(
                                        "Lanza InvalidUseOfMatchersException: si usas un matcher, todos los args deben usar matchers",
                                        "Funciona sin problema",
                                        "Ignora el primer parámetro",
                                        "Solo falla en PostgreSQL"
                                ),
                                0,
                                "Mockito exige consistencia: o todos los argumentos son valores literales o todos usan matchers (como eq(1L), anyString())."
                        )
                ),

                // ===================== 07. SQL & POSTGRESQL =====================
                new BloqueLecturaDto(
                        "LEC-SQL-1", "MOD-07-SQL", "07. SQL & PostgreSQL", "SQL", 1,
                        "INNER JOIN vs LEFT JOIN (y la trampa del WHERE)",
                        "Unir tablas correctamente es base de cualquier prueba técnica SQL:\n"
                                + "• INNER JOIN: devuelve solo filas que existen en AMBAS tablas.\n"
                                + "• LEFT JOIN: devuelve TODAS las filas de la tabla izquierda y NULL a la derecha si no hay pareja.\n"
                                + "• Truco clásico: LEFT JOIN + 'WHERE derecha.id IS NULL' encuentra registros sin relación (ej. clientes sin pedidos).",
                        "Ejemplo fácil: Tienes lista de alumnos (izquierda) y lista de entregas de tarea (derecha). INNER JOIN muestra solo quienes entregaron; LEFT JOIN muestra a TODOS los alumnos (con espacio vacío en quienes no entregaron).",
                        "No filtrar la tabla derecha en el WHERE tras un LEFT JOIN (ej. WHERE p.estado = 'PAGADO'), porque descarta los NULL y lo convierte sin querer en un INNER JOIN: ese filtro va en el ON.",
                        "SELECT c.nombre, p.id FROM clientes c\nLEFT JOIN pedidos p ON p.cliente_id = c.id\nWHERE p.id IS NULL; -- clientes sin pedidos",
                        new PreguntaBloqueDto(
                                "¿Qué ocurre si en un LEFT JOIN filtras una columna de la tabla derecha dentro del WHERE (ej. WHERE p.estado = 'PAGADO')?",
                                List.of(
                                        "Descarta las filas con NULL y convierte el LEFT JOIN en un INNER JOIN",
                                        "Devuelve el doble de registros",
                                        "Acelera el índice automáticamente",
                                        "Lanza un error de sintaxis SQL"
                                ),
                                0,
                                "Al comparar NULL = 'PAGADO' el resultado es falso, eliminando las filas izquierdas sin coincidencia; el filtro debe ir en el ON."
                        ),
                        new PreguntaBloqueDto(
                                "¿Cómo encuentras todos los clientes que NUNCA han hecho un pedido en SQL?",
                                List.of(
                                        "Con LEFT JOIN pedidos p ON p.cliente_id = c.id y WHERE p.id IS NULL",
                                        "Con INNER JOIN pedidos p ON p.cliente_id = c.id",
                                        "Con GROUP BY c.id HAVING COUNT(*) > 1",
                                        "Con UNION ALL entre clientes y pedidos"
                                ),
                                0,
                                "LEFT JOIN preserva todos los clientes y WHERE p.id IS NULL deja únicamente los que no tuvieron coincidencia."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-SQL-2", "MOD-07-SQL", "07. SQL & PostgreSQL", "SQL", 2,
                        "WHERE vs HAVING y Orden Lógico SQL",
                        "SQL NO se ejecuta en el orden en que lo escribes; su orden lógico es:\n"
                                + "1) FROM / JOIN -> 2) WHERE (filtra filas) -> 3) GROUP BY (agrupa) -> 4) HAVING (filtra grupos) -> 5) SELECT -> 6) ORDER BY -> 7) LIMIT.\n"
                                + "• WHERE filtra filas individuales ANTES de agrupar.\n"
                                + "• HAVING filtra grupos DESPUÉS de aplicar COUNT, SUM o AVG.",
                        "Ejemplo fácil: WHERE es sacar las manzanas podridas ANTES de empacarlas en cajas; HAVING es descartar cajas ya empacadas que pesen menos de 5 kilos.",
                        "No usar HAVING para filtros simples que no usan agregaciones (como HAVING activo = true): ponlo en WHERE para reducir filas antes de agrupar y mejorar velocidad.",
                        "SELECT categoria, COUNT(*) FROM productos\nWHERE activo = true\nGROUP BY categoria\nHAVING COUNT(*) > 5;",
                        new PreguntaBloqueDto(
                                "¿Cuál es la diferencia práctica entre WHERE y HAVING?",
                                List.of(
                                        "WHERE filtra filas antes de agrupar; HAVING filtra grupos después de agregar",
                                        "HAVING se ejecuta antes que FROM",
                                        "Son sinónimos intercambiables",
                                        "WHERE solo sirve para columnas numéricas"
                                ),
                                0,
                                "WHERE reduce filas individuales antes del GROUP BY; HAVING filtra los grupos resultantes usando agregaciones."
                        ),
                        new PreguntaBloqueDto(
                                "Según el orden lógico SQL, ¿qué cláusula se evalúa primero: SELECT, WHERE o FROM?",
                                List.of(
                                        "SELECT",
                                        "FROM (y JOINs)",
                                        "ORDER BY",
                                        "HAVING"
                                ),
                                1,
                                "El motor siempre resuelve primero FROM/JOIN, luego WHERE, GROUP BY, HAVING, SELECT y finalmente ORDER BY."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-SQL-3", "MOD-07-SQL", "07. SQL & PostgreSQL", "SQL", 3,
                        "Índices B-Tree, ACID y Window Functions (OVER)",
                        "Herramientas de nivel Mid/Senior en bases de datos:\n"
                                + "• Índices B-Tree: aceleran búsquedas (O(n) -> O(log n)), pero encarecen INSERT/UPDATE/DELETE.\n"
                                + "• ACID: Atomicity (todo o nada), Consistency (reglas), Isolation (concurrencia), Durability (persiste).\n"
                                + "• Window Functions (ROW_NUMBER() OVER (PARTITION BY ...)): calculan rankings por grupo SIN colapsar filas.",
                        "Ejemplo fácil: Un índice SQL es el índice alfabético de un libro de 1,000 páginas. ROW_NUMBER() OVER es ponerle una medalla (1°, 2°, 3°) a cada empleado dentro de su departamento sin borrar su fila.",
                        "No confundir GROUP BY con OVER (PARTITION BY): GROUP BY colapsa muchas filas en 1 sola; OVER conserva todas las filas individuales añadiendo el cálculo.",
                        "SELECT nombre, dept, salario,\n  ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salario DESC) AS pos\nFROM empleados;",
                        new PreguntaBloqueDto(
                                "¿Por qué NO debes crear índices en absolutamente todas las columnas de una tabla?",
                                List.of(
                                        "Porque cada INSERT/UPDATE/DELETE debe actualizar todos los índices y consume más disco/RAM",
                                        "Porque los índices impiden usar ORDER BY",
                                        "Porque PostgreSQL solo permite 1 índice por tabla",
                                        "Porque desactivan las llaves foráneas"
                                ),
                                0,
                                "Los índices aceleran lecturas a cambio de mayor costo en escrituras y almacenamiento."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué diferencia a ROW_NUMBER() OVER (PARTITION BY dept ...) de GROUP BY dept?",
                                List.of(
                                        "OVER conserva cada fila individual añadiendo su ranking, mientras GROUP BY colapsa filas",
                                        "Son exactamente iguales",
                                        "OVER borra los duplicados de la tabla",
                                        "GROUP BY solo funciona en PostgreSQL"
                                ),
                                0,
                                "Las Window Functions calculan métricas sobre una ventana de filas sin colapsar el resultado."
                        )
                ),

                // ===================== 08. APACHE KAFKA & MICROSERVICIOS =====================
                new BloqueLecturaDto(
                        "LEC-KFK-1", "MOD-08-KAFKA", "08. Kafka & Microservicios", "KAFKA", 1,
                        "Topics, Particiones, Keys y Consumer Groups",
                        "Cómo escala Apache Kafka manteniendo orden:\n"
                                + "• Topic = canal de eventos dividido en Particiones ordenadas e inmutables.\n"
                                + "• Key = decide la partición destino (hash(key) % N) para mantener orden por entidad (ej. pedidoId).\n"
                                + "• Consumer Group = cada partición la lee máximo 1 consumidor del mismo grupo a la vez.",
                        "Ejemplo fácil: Un supermercado (Topic) con 4 cajas (Particiones). Si todos los trámites del Cliente 99 pasan por la Caja 2 (Key=99), salen en orden. Si hay 6 cajeros para 4 cajas, 2 quedan esperando.",
                        "No confundir Kafka con una cola tradicional donde el mensaje se borra al leerse: en Kafka los eventos persisten según su política de retención y varios Consumer Groups pueden leerlos.",
                        "kafkaTemplate.send(\"pedidos\", pedidoId, eventoPedido);",
                        new PreguntaBloqueDto(
                                "Si un Topic tiene 4 particiones y un Consumer Group tiene 6 consumidores activos, ¿qué pasa?",
                                List.of(
                                        "4 consumidores leen 1 partición cada uno y 2 quedan inactivos (idle)",
                                        "Los 6 leen las 4 particiones al mismo tiempo",
                                        "Kafka crea 2 particiones nuevas solo",
                                        "El clúster se reinicia"
                                ),
                                0,
                                "El paralelismo máximo de un Consumer Group es igual al número de particiones del topic."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué garantiza usar 'pedidoId' como Key al publicar eventos en Kafka?",
                                List.of(
                                        "Que todos los eventos de ese pedido lleguen en orden a la misma partición",
                                        "Que el mensaje se cifre con AES-256",
                                        "Que el mensaje se borre tras 1 segundo",
                                        "Que solo exista 1 partición en todo el clúster"
                                ),
                                0,
                                "Kafka garantiza orden estricto dentro de una misma partición; la clave enruta eventos relacionados a la misma."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-KFK-2", "MOD-08-KAFKA", "08. Kafka & Microservicios", "KAFKA", 2,
                        "Idempotencia, Dead Letter Topic (DLT) y acks=all",
                        "Cómo hacer un sistema de eventos confiable en producción:\n"
                                + "• acks=all: el líder espera confirmación de todas las réplicas sincronizadas (ISR) para máxima durabilidad.\n"
                                + "• Idempotencia: procesar 1 o N veces el mismo evento deja el mismo estado final (evita cobros dobles).\n"
                                + "• Dead Letter Topic (DLT): aparta mensajes corruptos tras agotar reintentos para no bloquear la fila.",
                        "Ejemplo fácil: Si una carta llega con dirección ilegible ('poison pill'), el cartero la pasa a 'cartas devueltas' (DLT) para no detener el reparto de toda la ciudad.",
                        "No asumir que Kafka entrega siempre 'exactamente una vez' sin esfuerzo: el modo más común es 'at-least-once', por eso tu consumidor debe ser idempotente (ej. guardar eventId UNIQUE).",
                        "// Consumidor idempotente:\n// Guardar eventId con UNIQUE en PostgreSQL evita procesar 2 veces",
                        new PreguntaBloqueDto(
                                "¿Para qué sirve una Dead Letter Topic (DLT) en Spring Kafka?",
                                List.of(
                                        "Aislar mensajes fallidos tras reintentos para no bloquear el consumo de la partición",
                                        "Guardar contraseñas de los brokers",
                                        "Borrar los offsets cada medianoche",
                                        "Reemplazar el pool de conexiones HikariCP"
                                ),
                                0,
                                "La DLT evita que un mensaje corrupto genere un bucle infinito de reintentos que detenga la partición."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué significa configurar acks=all en un Producer de Kafka?",
                                List.of(
                                        "El líder espera confirmación de todas las réplicas sincronizadas (ISR) antes de confirmar",
                                        "No espera confirmación alguna",
                                        "Envía el mensaje a todos los topics",
                                        "Desactiva la idempotencia"
                                ),
                                0,
                                "acks=all maximiza durabilidad garantizando que el mensaje quedó replicado antes de darlo por escrito."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-KFK-3", "MOD-08-KAFKA", "08. Kafka & Microservicios", "ARQUITECTURA_API", 3,
                        "Caché Redis (Cache-Aside) y Circuit Breaker",
                        "Dos patrones clave para velocidad y resiliencia en producción:\n"
                                + "• Cache-Aside (Redis + @Cacheable): buscas primero en Redis (RAM); solo si falta (cache miss) vas a BD y lo guardas con un TTL.\n"
                                + "• Circuit Breaker (Resilience4j): corta temporalmente llamadas a un servicio caído o lento (CLOSED -> OPEN -> HALF_OPEN) devolviendo un fallback rápido.",
                        "Ejemplo fácil: Redis es dejar en tu escritorio las herramientas que usas diario en vez de bajar a la bodega. Circuit Breaker es la pastilla térmica de tu casa que corta un cuarto con corto para no quemar toda la casa.",
                        "No usar Redis como única base de datos permanente para datos críticos financieros sin respaldo SQL, ni olvidar el TTL o @CacheEvict al actualizar datos.",
                        "@Cacheable(value = \"productos\", key = \"#id\")\npublic Producto obtener(Long id) { return repo.findById(id).orElseThrow(); }",
                        new PreguntaBloqueDto(
                                "¿Qué ocurre en el patrón Cache-Aside cuando hay un 'cache miss'?",
                                List.of(
                                        "La app consulta la BD, guarda el resultado en Redis con TTL y lo devuelve al cliente",
                                        "La API devuelve 404 Not Found inmediatamente",
                                        "Redis abre una conexión directa a PostgreSQL por su cuenta",
                                        "Se apaga el servidor Spring Boot"
                                ),
                                0,
                                "En un cache miss la aplicación lee de la fuente de verdad (BD) y rellena la caché para acelerar las siguientes lecturas."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué problema evita un Circuit Breaker en microservicios?",
                                List.of(
                                        "Evita fallos en cascada dejando de llamar temporalmente a un servicio caído o muy lento",
                                        "Cifra los tokens JWT",
                                        "Reemplaza el uso de índices en SQL",
                                        "Comprime las imágenes del frontend"
                                ),
                                0,
                                "Al pasar a estado OPEN y responder un fallback rápido, evita que los hilos del llamador se saturen esperando."
                        )
                ),

                // ===================== 09. SEGURIDAD & API RESTFUL =====================
                new BloqueLecturaDto(
                        "LEC-SEC-1", "MOD-09-SEG", "09. Seguridad & API RESTful", "SEGURIDAD", 1,
                        "BCrypt + Salt vs SHA-256 y Cifrado",
                        "Cómo proteger contraseñas correctamente (OWASP):\n"
                                + "• Hashing es IRREVERSIBLE (no se puede desencriptar).\n"
                                + "• Nunca uses MD5 ni SHA-256 para contraseñas: son demasiado rápidos para ataques de fuerza bruta con GPU.\n"
                                + "• Usa BCrypt o Argon2: son lentos a propósito (factor de costo) e incluyen un Salt aleatorio único por contraseña.",
                        "Ejemplo fácil: Cifrado es una caja con llave (puedes abrirla). Hashing (BCrypt) es una licuadora: puedes comprobar si otro licuado sabe igual, pero jamás puedes 'des-licuarlo' para sacar la fresa entera.",
                        "No confundir Hashing (irreversible: BCrypt), Cifrado (reversible con llave: AES) y Encoding (solo cambio de formato sin seguridad: Base64).",
                        "PasswordEncoder encoder = new BCryptPasswordEncoder(12);\nString hash = encoder.encode(clavePlana);\nboolean ok = encoder.matches(clavePlana, hash);",
                        new PreguntaBloqueDto(
                                "¿Por qué se usa BCrypt/Argon2 en vez de SHA-256 para guardar contraseñas?",
                                List.of(
                                        "Porque son lentos a propósito e incluyen Salt único, frenando fuerza bruta y rainbow tables",
                                        "Porque BCrypt permite desencriptar la contraseña si el usuario la olvida",
                                        "Porque SHA-256 fue eliminado de Java 21",
                                        "Porque BCrypt usa cifrado simétrico AES"
                                ),
                                0,
                                "El factor de costo configurable y el Salt aleatorio por usuario hacen a BCrypt/Argon2 resistentes a ataques masivos."
                        ),
                        new PreguntaBloqueDto(
                                "¿Cuál es la diferencia entre Hashing y Cifrado?",
                                List.of(
                                        "Hashing es irreversible (unidireccional); Cifrado es reversible usando una clave",
                                        "Son exactamente lo mismo",
                                        "Cifrado es irreversible y Hashing es reversible",
                                        "Hashing solo funciona con Base64"
                                ),
                                0,
                                "Para contraseñas siempre usamos hashing unidireccional; el cifrado se usa cuando necesitamos recuperar el dato original."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-SEC-2", "MOD-09-SEG", "09. Seguridad & API RESTful", "SEGURIDAD", 2,
                        "JWT (Firma vs Cifrado) y 401 vs 403",
                        "Autenticación stateless y control de acceso:\n"
                                + "• JWT (header.payload.signature): el payload va en Base64URL (cualquiera puede leerlo); la firma garantiza integridad (que nadie lo alteró), NO confidencialidad.\n"
                                + "• 401 Unauthorized: no estás autenticado (falta identidad/token válido).\n"
                                + "• 403 Forbidden: sí estás autenticado, pero tu rol no tiene permiso para ese recurso.",
                        "Ejemplo fácil: Un JWT es un gafete plastificado con holograma oficial (cualquiera lee tu nombre, nadie puede falsificar el holograma). 401 es llegar sin boleto al concierto; 403 es tener boleto general e intentar pasar al VIP.",
                        "No guardar contraseñas ni datos bancarios dentro del payload de un JWT pensando que está cifrado: cualquiera puede decodificar Base64URL en segundos.",
                        "// En Spring Security:\n// Sin token válido -> 401 Unauthorized\n// Con token USER entrando a /admin -> 403 Forbidden",
                        new PreguntaBloqueDto(
                                "¿El payload de un JWT estándar está cifrado?",
                                List.of(
                                        "No, solo está codificado en Base64URL; la firma garantiza integridad, no confidencialidad",
                                        "Sí, viaja cifrado con BCrypt",
                                        "Sí, nadie puede leerlo sin la clave privada",
                                        "El payload no viaja en el token"
                                ),
                                0,
                                "Un JWS (JWT firmado) evita manipulaciones, pero su payload es legible al decodificar Base64URL."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué código HTTP corresponde cuando un usuario autenticado con rol USER intenta entrar a un recurso solo de ADMIN?",
                                List.of(
                                        "403 Forbidden",
                                        "401 Unauthorized",
                                        "201 Created",
                                        "502 Bad Gateway"
                                ),
                                0,
                                "401 indica falta de autenticación (quién eres); 403 indica falta de autorización/permisos (qué puedes hacer)."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-SEC-3", "MOD-09-SEG", "09. Seguridad & API RESTful", "ARQUITECTURA_API", 3,
                        "API RESTful, Códigos HTTP y @RestControllerAdvice",
                        "Cómo diseñar APIs profesionales y limpias:\n"
                                + "• URLs con sustantivos en plural (/api/productos/{id}), la acción la dice el verbo HTTP.\n"
                                + "• Idempotencia: GET, PUT y DELETE repetidos dejan el mismo estado; POST crea nuevos recursos.\n"
                                + "• Códigos clave: 201 Created, 204 No Content, 400 Bad Request, 409 Conflict, 429 Rate Limit, 500/502/503/504.\n"
                                + "• @RestControllerAdvice centraliza errores en JSON (ProblemDetail) sin filtrar stack traces.",
                        "Ejemplo fácil: La URL es la dirección de la casa y el método HTTP es la acción. Apretar 'Piso 5' en un elevador 5 veces es idempotente (PUT); pedir 'otro café' (POST) te trae 5 cafés.",
                        "No confundir PUT con PATCH: PUT reemplaza el recurso completo; PATCH actualiza solo los campos enviados.",
                        "@RestControllerAdvice\npublic class GlobalExceptionHandler {\n  // Respuestas JSON estándar RFC 7807 sin filtrar detalles internos\n}",
                        new PreguntaBloqueDto(
                                "¿Qué diferencia hay entre PUT y PATCH en una API RESTful?",
                                List.of(
                                        "PUT reemplaza el recurso completo; PATCH actualiza parcialmente solo algunos campos",
                                        "PATCH borra el recurso y PUT lo consulta",
                                        "Son exactamente iguales",
                                        "PUT no puede llevar cuerpo JSON"
                                ),
                                0,
                                "PUT realiza un reemplazo completo del recurso (idempotente), mientras PATCH aplica modificaciones parciales."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué indican los códigos 502 Bad Gateway y 504 Gateway Timeout en producción?",
                                List.of(
                                        "Que un proxy/gateway recibió respuesta inválida (502) o tardó demasiado (504) del backend",
                                        "Que el usuario olvidó llenar un campo del formulario",
                                        "Que el token JWT es válido",
                                        "Que el recurso se creó correctamente"
                                ),
                                0,
                                "502 y 504 son errores del lado servidor/infraestructura entre un proxy (Vercel/Nginx/Render) y el servicio backend."
                        )
                ),

                // ===================== 10. PATRONES CREACIONALES (5) =====================
                new BloqueLecturaDto(
                        "LEC-CRE-1", "MOD-10-CREA", "10. Patrones Creacionales (5)", "PATRONES", 1,
                        "Singleton y Builder (Aplicación práctica)",
                        "Cómo se aplican los 2 creacionales más frecuentes:\n"
                                + "• Singleton: garantiza 1 sola instancia global. En Java puro se hace thread-safe con un enum o holder estático; en Spring el contenedor ya gestiona los beans como Singleton.\n"
                                + "• Builder: construye paso a paso objetos con muchos campos opcionales evitando constructores largos y favoreciendo inmutabilidad.",
                        "Ejemplo fácil: Singleton es el Presidente de un país (solo hay 1 a la vez). Builder es armar una hamburguesa pidiendo ingredientes por nombre (.queso().tocino().build()).",
                        "No abusar de Singleton manual con variables estáticas globales porque complica las pruebas unitarias: deja que Spring lo inyecte por constructor.",
                        "// Builder real en RoliCodeQuiz:\nTriviaPregunta p = TriviaPregunta.builder()\n    .codigo(\"POO-001\").enunciado(\"...\").build();",
                        new PreguntaBloqueDto(
                                "¿Qué problema resuelve el patrón Builder en código real?",
                                List.of(
                                        "Construir objetos con muchos parámetros de forma legible y segura, evitando constructores telescópicos",
                                        "Limitar una clase a una sola instancia",
                                        "Conectar dos interfaces incompatibles",
                                        "Notificar a suscriptores ante un evento"
                                ),
                                0,
                                "Builder evita errores al pasar muchos parámetros del mismo tipo y permite validar invariantes en build()."
                        ),
                        new PreguntaBloqueDto(
                                "¿Cómo se gestiona normalmente el patrón Singleton en una app Spring Boot?",
                                List.of(
                                        "Lo administra automáticamente el contenedor IoC de Spring en @Service/@Repository/@Component",
                                        "Creando hilos nuevos manualmente en cada petición",
                                        "Usando herencia múltiple",
                                        "Guardando el objeto en localStorage"
                                ),
                                0,
                                "Spring crea una única instancia por bean en el ApplicationContext y la inyecta donde haga falta."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-CRE-2", "MOD-10-CREA", "10. Patrones Creacionales (5)", "PATRONES", 2,
                        "Factory Method, Abstract Factory y Prototype",
                        "Los otros 3 patrones creacionales y dónde se aplican:\n"
                                + "• Factory Method: delega la creación de UN tipo de objeto (ej. QuizStrategyFactory devuelve la estrategia según el modo).\n"
                                + "• Abstract Factory: crea FAMILIAS completas de objetos compatibles (ej. TemaOscuro crea BotonOscuro + ModalOscuro).\n"
                                + "• Prototype: clona un objeto ya configurado en vez de crearlo desde cero.",
                        "Ejemplo fácil: Factory Method = pizzería que según tu pedido hornea Pepperoni o Vegetariana. Abstract Factory = mueblería que te entrega Silla + Mesa + Sofá del mismo estilo. Prototype = fotocopiar un contrato prellenado y cambiar solo el nombre.",
                        "No confundir Factory Method (crea 1 producto) con Abstract Factory (crea familias de productos relacionados que deben combinar entre sí).",
                        "// Factory Method real en RoliCodeQuiz:\nModoQuizStrategy s = strategyFactory.obtener(ModoQuiz.ENTREVISTA);",
                        new PreguntaBloqueDto(
                                "¿Cuál es la diferencia clave entre Factory Method y Abstract Factory?",
                                List.of(
                                        "Factory Method crea un tipo de producto; Abstract Factory crea familias de productos compatibles",
                                        "Son sinónimos exactos",
                                        "Abstract Factory es un patrón de comportamiento",
                                        "Factory Method solo sirve para clonar objetos"
                                ),
                                0,
                                "Factory Method resuelve qué implementación concreta instanciar; Abstract Factory asegura compatibilidad entre varios objetos relacionados."
                        ),
                        new PreguntaBloqueDto(
                                "¿Cuándo conviene aplicar el patrón creacional Prototype?",
                                List.of(
                                        "Cuando copiar una instancia ya configurada es más simple o barato que reconstruirla desde cero",
                                        "Cuando solo debe existir una instancia en toda la JVM",
                                        "Cuando quieres encadenar filtros HTTP",
                                        "Cuando quieres traducir una API externa"
                                ),
                                0,
                                "Prototype crea objetos nuevos clonando un prototipo existente (como plantillas preconfiguradas)."
                        )
                ),

                // ===================== 11. PATRONES ESTRUCTURALES (7) =====================
                new BloqueLecturaDto(
                        "LEC-EST-1", "MOD-11-ESTR", "11. Patrones Estructurales (7)", "PATRONES", 1,
                        "Adapter, Facade y Bridge (Aplicación práctica)",
                        "Cómo conectar módulos y ocultar complejidad:\n"
                                + "• Adapter: traduce una interfaz externa incompatible a la que espera tu sistema (ej. envolver el SDK de Stripe dentro de tu interfaz PasarelaPago).\n"
                                + "• Facade: expone un método simple que orquesta varios servicios complejos por debajo (ej. checkoutFacade.pagar()).\n"
                                + "• Bridge: separa la abstracción de su implementación para que ambas crezcan independientes.",
                        "Ejemplo fácil: Adapter = adaptador de enchufe europeo a americano. Facade = botón 'Modo Cine' que prende TV, audio y baja luces en 1 toque. Bridge = control remoto separado de la marca de TV.",
                        "No confundir Adapter con Facade: Adapter hace compatible una interfaz ajena ya existente; Facade simplifica un subsistema complejo creando una puerta de entrada nueva.",
                        "// Adapter:\nclass StripeAdapter implements PasarelaPago {\n  public void cobrar(BigDecimal m) { stripeSdk.charge(m); }\n}",
                        new PreguntaBloqueDto(
                                "Si integras una librería de pagos externa cuyos métodos no coinciden con tu interfaz interna, ¿qué patrón aplicas?",
                                List.of(
                                        "Adapter",
                                        "Flyweight",
                                        "Singleton",
                                        "Memento"
                                ),
                                0,
                                "Adapter envuelve la clase incompatible y traduce las llamadas hacia tu propia interfaz."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué patrón estructural simplifica la llamada a 4 servicios internos detrás de una sola puerta sencilla?",
                                List.of(
                                        "Facade",
                                        "Iterator",
                                        "Prototype",
                                        "Observer"
                                ),
                                0,
                                "Facade oculta la coordinación compleja de múltiples subsistemas ofreciendo una interfaz simple al cliente."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-EST-2", "MOD-11-ESTR", "11. Patrones Estructurales (7)", "PATRONES", 2,
                        "Decorator, Proxy, Composite y Flyweight",
                        "Los otros 4 estructurales en Java y Spring:\n"
                                + "• Decorator: añade capacidades envolviendo el objeto manteniendo la misma interfaz (ej. BufferedInputStream en java.io).\n"
                                + "• Proxy: intermediario con igual interfaz que controla acceso o añade lógica transversal (ej. @Transactional en Spring AOP).\n"
                                + "• Composite: trata igual a 1 elemento individual y a un grupo en árbol (ej. archivos y carpetas).\n"
                                + "• Flyweight: comparte datos inmutables repetidos para ahorrar RAM (ej. String Pool e Integer.valueOf(-128..127)).",
                        "Ejemplo fácil: Decorator = ponerte una chamarra encima de tu playera. Proxy = tu tarjeta de débito representando tu cuenta bancaria. Composite = carpetas y archivos. Flyweight = 10,000 árboles compartiendo 1 sola textura en un juego.",
                        "No confundir Decorator con Proxy: Decorator suele apilarse dinámicamente para sumar funciones nuevas; Proxy controla acceso, carga perezosa o aspectos transversales (seguridad/transacciones).",
                        "InputStream in = new BufferedInputStream(new FileInputStream(\"a.txt\")); // Decorator",
                        new PreguntaBloqueDto(
                                "¿Qué patrón estructural utiliza Spring internamente para @Transactional y @Cacheable?",
                                List.of(
                                        "Proxy (JDK Dynamic Proxy / CGLIB)",
                                        "Composite",
                                        "Flyweight",
                                        "Bridge"
                                ),
                                0,
                                "Spring genera un Proxy que intercepta la llamada al método para abrir/cerrar transacciones o consultar caché."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué patrón estructural aplica Java en BufferedInputStream envolviendo FileInputStream?",
                                List.of(
                                        "Decorator",
                                        "Singleton",
                                        "Strategy",
                                        "Visitor"
                                ),
                                0,
                                "Decorator envuelve un objeto implementando la misma interfaz (InputStream) para añadir buffering dinámicamente."
                        )
                ),

                // ===================== 12. PATRONES DE COMPORTAMIENTO (11) =====================
                new BloqueLecturaDto(
                        "LEC-COM-1", "MOD-12-COMP", "12. Patrones de Comportamiento (11)", "PATRONES", 1,
                        "Strategy, State y Template Method",
                        "3 patrones esenciales para eliminar cadenas gigantes de if/else:\n"
                                + "• Strategy: el cliente elige entre varios algoritmos intercambiables en runtime (ej. ModoQuizStrategy en tu app).\n"
                                + "• State: el objeto cambia su comportamiento automáticamente según su estado interno (ej. Pedido PENDIENTE vs ENVIADO).\n"
                                + "• Template Method: una clase base fija el esqueleto de un algoritmo y deja pasos variables a subclases (ej. JdbcTemplate).",
                        "Ejemplo fácil: Strategy = Google Maps cambiando entre ruta Auto, A pie o Bicicleta. State = un semáforo cambiando qué permite hacer en Rojo/Amarillo/Verde. Template Method = receta fija de bebida caliente (hervir agua -> [café o té] -> servir).",
                        "No confundir Strategy con State: en Strategy el cliente elige el algoritmo y las estrategias no se conocen entre sí; en State el propio objeto transiciona de un estado a otro.",
                        "// Strategy real en RoliCodeQuiz:\nModoQuizStrategy est = strategyFactory.obtener(modo);\nreturn est.seleccionarPreguntas(solicitud);",
                        new PreguntaBloqueDto(
                                "¿Cuál es la diferencia clave entre Strategy y State?",
                                List.of(
                                        "En Strategy el cliente elige un algoritmo intercambiable; en State el objeto cambia comportamiento según sus transiciones de estado",
                                        "Son exactamente el mismo patrón",
                                        "State solo sirve para bases de datos",
                                        "Strategy es un patrón creacional"
                                ),
                                0,
                                "Strategy encapsula algoritmos independientes elegidos desde fuera; State modela una máquina de estados con transiciones."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué patrón de comportamiento aplica Spring en JdbcTemplate definiendo pasos fijos (abrir/cerrar conexión) y dejando la consulta al desarrollador?",
                                List.of(
                                        "Template Method",
                                        "Flyweight",
                                        "Prototype",
                                        "Adapter"
                                ),
                                0,
                                "Template Method fija la estructura invariante del algoritmo y delega pasos concretos."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-COM-2", "MOD-12-COMP", "12. Patrones de Comportamiento (11)", "PATRONES", 2,
                        "Observer, Chain of Responsibility y Mediator",
                        "Cómo comunicar muchos componentes sin enredar el código:\n"
                                + "• Observer: cuando ocurre un evento, todos los suscriptores son notificados automáticamente (ej. ApplicationEvent / Kafka).\n"
                                + "• Chain of Responsibility: una petición pasa por una cadena de filtros/manejadores (ej. Spring SecurityFilterChain).\n"
                                + "• Mediator: centraliza la comunicación entre varios objetos para que no dependan todos de todos.",
                        "Ejemplo fácil: Observer = campanita de notificaciones de YouTube. Chain = soporte técnico Nivel 1 -> Nivel 2 -> Ingeniero Senior. Mediator = torre de control de un aeropuerto coordinando aviones.",
                        "No confundir Observer con Mediator: Observer es uno-a-muchos (un emisor avisa a suscriptores); Mediator coordina interacciones complejas muchos-a-muchos desde un punto central.",
                        "// Observer en Spring:\neventPublisher.publishEvent(new PedidoCreadoEvent(pedidoId));",
                        new PreguntaBloqueDto(
                                "¿Qué patrón de comportamiento sigue la cadena de filtros de Spring Security (SecurityFilterChain)?",
                                List.of(
                                        "Chain of Responsibility",
                                        "Memento",
                                        "Builder",
                                        "Composite"
                                ),
                                0,
                                "Cada filtro procesa su parte (CORS, JWT, roles) y delega al siguiente en la cadena."
                        ),
                        new PreguntaBloqueDto(
                                "¿Qué analogía explica mejor el patrón Mediator?",
                                List.of(
                                        "Una torre de control de aeropuerto que coordina a todos los aviones para que no se hablen todos contra todos",
                                        "Un adaptador de enchufe de viaje",
                                        "Una fotocopiadora de contratos",
                                        "Un índice alfabético de un libro"
                                ),
                                0,
                                "Mediator reduce el acoplamiento N-a-N centralizando la comunicación en un mediador."
                        )
                ),
                new BloqueLecturaDto(
                        "LEC-COM-3", "MOD-12-COMP", "12. Patrones de Comportamiento (11)", "PATRONES", 3,
                        "Command, Memento, Iterator, Visitor e Interpreter",
                        "Los últimos 5 patrones de comportamiento del catálogo GoF:\n"
                                + "• Command: encapsula una operación como objeto para encolarla o soportar Undo/Redo (ej. comanda de restaurante).\n"
                                + "• Memento: guarda y restaura instantáneas de estado sin romper encapsulamiento (ej. Save Game / Ctrl+Z).\n"
                                + "• Iterator: recorre colecciones sin exponer cómo están guardadas (ej. Iterator de Java / for-each).\n"
                                + "• Visitor: añade nuevas operaciones sobre objetos sin modificar sus clases (ej. inspector fiscal).\n"
                                + "• Interpreter: evalúa una gramática o expresiones (ej. Spring Expression Language SpEL).",
                        "Ejemplo fácil: Command = comanda escrita en cocina. Memento = punto de guardado en un videojuego. Iterator = botón 'Siguiente canción'. Visitor = inspector que visita distintos negocios. Interpreter = calculadora evaluando '5 + 3 * 2'.",
                        "No confundir Command con Memento: Command encapsula la ACCIÓN ejecutada; Memento guarda la FOTO del estado interno para restaurarlo después (suelen usarse juntos para Undo/Redo).",
                        "// Iterator en Java:\nfor (Producto p : listaProductos) { /* usa Iterator internamente */ }",
                        new PreguntaBloqueDto(
                                "¿Qué patrón de comportamiento captura una instantánea del estado interno para poder restaurarlo (Ctrl+Z / Save Game)?",
                                List.of(
                                        "Memento",
                                        "Iterator",
                                        "Bridge",
                                        "Abstract Factory"
                                ),
                                0,
                                "Memento guarda el estado interno de un objeto de forma encapsulada para restaurarlo cuando se necesite."
                        ),
                        new PreguntaBloqueDto(
                                "¿Dónde usa Spring el patrón Interpreter?",
                                List.of(
                                        "Al evaluar expresiones en Spring Expression Language (SpEL), como en @Value o @PreAuthorize",
                                        "Al crear pools de conexiones HikariCP",
                                        "Al generar claves primarias @Id",
                                        "Al comprimir respuestas HTTP con GZIP"
                                ),
                                0,
                                "SpEL interpreta y evalúa expresiones declarativas usando un árbol de sintaxis (patrón Interpreter)."
                        )
                )
        );
    }
}
