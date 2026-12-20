# 📐 Documento de Alcance y Arquitectura — RoliCodeQuiz

> [!IMPORTANT]
> **RoliCodeQuiz** es una aplicación web **Mobile-First (PWA)** integrada dentro de `portafolio-web`, diseñada como simulador de entrevistas técnicas y entrenador interactivo de **Java, POO, Spring, Spring Boot, JPA/Hibernate, JUnit 5, Mockito, Apache Kafka y Patrones de Diseño**, preparada para empaquetarse posteriormente como **app móvil Android**.

---

## 1. Objetivo y Propósito Dual

1. **Entrenamiento para entrevistas técnicas:** Practicar preguntas reales de nivel *Junior, Mid y Senior* con explicación técnica, fragmentos de código y *"qué busca evaluar el entrevistador"*.
2. **Aprendizaje práctico en el propio código:** El backend de **RoliCodeQuiz** está construido aplicando explícitamente los mismos conceptos que se estudian en la app:
   - **POO:** Encapsulamiento, herencia/interfaces, polimorfismo y composición.
   - **Spring Boot:** Inyección de dependencias por constructor, `@RestController`, `@Service`, `@Repository`, `@Component`, perfiles y configuración externa.
   - **JPA / Hibernate:** Entidades `@Entity`, `@Enumerated`, `@ElementCollection` / columnas estructuradas, índices y consultas derivadas con Spring Data JPA.
   - **Patrones de Diseño reales:**
     - **Strategy** (`ModoQuizStrategy`): cambia dinámicamente la selección de preguntas según el modo (`ESTUDIO`, `ENTREVISTA`, `REPASO_ERRORES`).
     - **Factory Method** (`QuizStrategyFactory`): resuelve la estrategia adecuada sin llenar el servicio de `if/else` gigantes.
     - **Singleton (gestionado por Spring):** todos los beans `@Service`, `@Repository` y `@Component` tienen ámbito singleton por defecto en el contenedor IoC.
     - **Builder / DTOs con Java `record`:** transferencia inmutable de datos entre capas sin exponer entidades JPA directamente.
   - **Testing Profesional:** Pruebas unitarias con **JUnit 5 + Mockito** (`@ExtendWith(MockitoExtension.class)`, `@Mock`, `@InjectMocks`, `when/verify`).

---

## 2. Alcance (In-Scope v1.0 vs. Fase Futura v2.0 Android)

| Módulo | ✅ Alcance v1.0 (Actual) | ⏳ Fase Futura v2.0 (Android) |
| :--- | :--- | :--- |
| **Temario Técnico** | 10 categorías clave (60 preguntas): POO & SOLID, Java Core, Spring/Boot, JPA, JUnit & Mockito, Kafka, Patrones de Diseño, SQL & Consultas, Seguridad (BCrypt/Hash/JWT/OWASP) y REST/Microservicios/DevOps. | System Design profundo, Kubernetes avanzado y algoritmos de entrevista. |
| **Modos de Práctica** | **Estudio** (por tema y nivel), **Simulacro de Entrevista** (mixto + temporizador), **Repaso de Fallos**. | Reto diario con notificaciones push y repetición espaciada (SM-2). |
| **Base de Datos** | Misma instancia **Supabase (PostgreSQL)** con tablas `trivia_*` independientes (y H2 en local). | Sincronización offline-first (SQLite/Room o IndexedDB sync). |
| **Experiencia Móvil** | **PWA Mobile-First** (`/quiz.html`), instalable en Android desde Chrome, navegación inferior táctil. | Empaquetado nativo `.apk`/`.aab` vía **Capacitor** o app **Kotlin + Jetpack Compose** consumiendo la misma API REST. |
| **Seguridad** | Credenciales movidas a variables de entorno (`.env.example`), CSP estricto (`'self'`), validación con Jakarta Validation. | Autenticación opcional con JWT / Supabase Auth para perfiles multi-dispositivo. |

---

## 3. Diagrama de Casos de Uso

```mermaid
flowchart LR
    Estudiante(["📱 Estudiante / Candidato"])

    subgraph RoliCodeQuiz ["RoliCodeQuiz (Mobile-First PWA + API Spring Boot)"]
        UC1["Explorar temario y progreso por categoría"]
        UC2["Iniciar Modo Estudio (por tema y dificultad)"]
        UC3["Iniciar Simulacro de Entrevista (cronometrado)"]
        UC4["Practicar Repaso de Fallos"]
        UC5["Responder pregunta y revisar explicación + tip de entrevista"]
        UC6["Guardar resultado de sesión y consultar historial/estadísticas"]
        UC7["Instalar como PWA en pantalla de inicio de Android"]
    end

    Estudiante --> UC1
    Estudiante --> UC2
    Estudiante --> UC3
    Estudiante --> UC4
    Estudiante --> UC5
    Estudiante --> UC6
    Estudiante --> UC7
```

---

## 4. Arquitectura en Capas y Patrones de Diseño

```mermaid
flowchart TD
    UI["📱 PWA Mobile-First (quiz.html + quiz.css + quiz/*.js)"]
    CTRL["🤵 QuizController (@RestController /api/trivia)"]
    SVC["🧠 QuizService (@Service)"]
    FAC["🏭 QuizStrategyFactory (Factory Method)"]
    STR1["EstudioStrategy"]
    STR2["EntrevistaStrategy"]
    STR3["RepasoErroresStrategy"]
    REPO["📦 JPA Repositories (Pregunta + Intento)"]
    DB["🗄️ PostgreSQL (Supabase) / H2 Local"]

    UI -->|JSON HTTP| CTRL
    CTRL -->|DTOs record| SVC
    SVC --> FAC
    FAC --> STR1
    FAC --> STR2
    FAC --> STR3
    SVC --> REPO
    STR1 --> REPO
    STR2 --> REPO
    STR3 --> REPO
    REPO --> DB
```

---

## 5. Modelo Entidad-Relación (Tablas `trivia_*` en Supabase)

Todas las tablas de este módulo llevan el prefijo `trivia_` para coexistir limpiamente en Supabase sin interferir con `producto`, `venta` ni `solicitud_contacto`.

```mermaid
erDiagram
    TRIVIA_PREGUNTA {
        Long id PK
        String codigo UK "Identificador único idempotente (ej. POO-001)"
        String categoria "POO, JAVA_CORE, SPRING_BOOT, JPA, TESTING, KAFKA, PATRONES"
        String dificultad "JUNIOR, MID, SENIOR"
        String enunciado "Pregunta de entrevista"
        String codigoEjemplo "Snippet Java opcional"
        String opcionA
        String opcionB
        String opcionC
        String opcionD
        Integer indiceCorrecto "0=A, 1=B, 2=C, 3=D"
        String explicacion "Explicación técnica detallada"
        String tipEntrevista "Qué busca el entrevistador"
    }

    TRIVIA_INTENTO {
        Long id PK
        String dispositivoId "ID anónimo del dispositivo/navegador"
        String modo "ESTUDIO, ENTREVISTA, REPASO_ERRORES"
        String categoriaFiltro "Opcional"
        Integer totalPreguntas
        Integer aciertos
        Integer tiempoSegundos
        LocalDateTime fechaCreacion
    }

    TRIVIA_RESPUESTA_FALLO {
        Long id PK
        String dispositivoId
        Long preguntaId FK
        Integer vecesFallada
        Boolean dominada
        LocalDateTime ultimoIntento
    }

    TRIVIA_PREGUNTA ||--o{ TRIVIA_RESPUESTA_FALLO : "registra fallos"
```

---

## 6. Contrato de API REST (`/api/trivia`)

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/trivia/resumen?dispositivoId=...` | Devuelve categorías con conteo de preguntas, estadísticas del usuario y cantidad de fallos pendientes. |
| `GET` | `/api/trivia/sesion?modo=ESTUDIO&categoria=POO&dificultad=JUNIOR&cantidad=10&dispositivoId=...` | Genera una sesión de preguntas aplicando el patrón **Strategy + Factory**. No expone `indiceCorrecto` si se desea evaluar en servidor, o entrega payload estructurado para validación inmediata. |
| `POST` | `/api/trivia/validar` | Valida una respuesta individual (`preguntaId`, `indiceSeleccionado`, `dispositivoId`), actualiza la tabla de fallos/dominio y devuelve `{ correcta, indiceCorrecto, explicacion, tipEntrevista }`. |
| `POST` | `/api/trivia/intentos` | Registra el resumen de una sesión completada (`aciertos`, `totalPreguntas`, `tiempoSegundos`, `modo`). |
| `GET` | `/api/trivia/intentos?dispositivoId=...` | Lista los últimos intentos del usuario para mostrar evolución y racha. |

---

## 7. Camino hacia Android Nativo

1. **Hoy (v1.0):** Al abrir `/quiz.html` en Chrome Android, el navegador detecta `manifest-quiz.json` y `sw-quiz.js` y ofrece **"Instalar RoliCodeQuiz"** como app a pantalla completa.
2. **Mañana (v2.0):**
   - **Ruta rápida (Capacitor):** Se envuelve la carpeta `static` apuntando a `https://rolicode-api-production.up.railway.app/api/trivia` y se compila el `.apk` / `.aab` con Android Studio.
   - **Ruta nativa (Kotlin + Jetpack Compose):** Se crea un proyecto Android que consume exactamente los mismos 5 endpoints de `/api/trivia`.
