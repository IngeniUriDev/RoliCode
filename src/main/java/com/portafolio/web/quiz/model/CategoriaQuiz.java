package com.portafolio.web.quiz.model;

/**
 * Enumeración de las categorías técnicas cubiertas en RoliCodeQuiz.
 * En Java, un enum puede encapsular atributos y comportamiento propios (POO).
 */
public enum CategoriaQuiz {
    POO("POO & SOLID", "Pilares de POO, abstracción, polimorfismo y principios SOLID"),
    JAVA_CORE("Java Core", "Collections, Streams, JVM, inmutabilidad y concurrencia"),
    SPRING_BOOT("Spring & Boot", "IoC, DI, Beans, AOP, REST, Security y auto-configuración"),
    JPA("JPA & Hibernate", "Entidades, relaciones, FetchType, N+1 y transacciones"),
    TESTING("JUnit & Mockito", "Pruebas unitarias, mocks, stubs, TDD y verificación"),
    KAFKA("Apache Kafka", "Topics, particiones, consumer groups, offsets y eventos"),
    PATRONES("Patrones de Diseño", "Creacionales, Estructurales y de Comportamiento (GoF)"),
    SQL("SQL & Consultas", "JOINs, índices, GROUP BY/HAVING, ACID, CTEs y optimización"),
    SEGURIDAD("Seguridad, Hash & Auth", "BCrypt, Salt, JWT, Spring Security, CORS, CSRF y OWASP"),
    ARQUITECTURA_API("REST, Microservicios & DevOps", "HTTP, idempotencia, caché Redis, Circuit Breaker, Docker y Git"),
    COMUNICACION("Explicarlo Fácil (Ejemplos)", "Explicar conceptos técnicos con ejemplos cotidianos para entrevistas");

    private final String titulo;
    private final String descripcion;

    CategoriaQuiz(String titulo, String descripcion) {
        this.titulo = titulo;
        this.descripcion = descripcion;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getDescripcion() {
        return descripcion;
    }
}
