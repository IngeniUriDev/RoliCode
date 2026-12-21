# =====================================================================
# DOCKERFILE DE PRODUCCIÓN — ROLICODE (Java 21 + Spring Boot 4)
# =====================================================================
# Etapa 1: Compilar el proyecto con Maven y Java 21
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY . .
RUN chmod +x mvnw && ./mvnw clean package -DskipTests

# Etapa 2: Ejecutar el servidor ligero en producción (optimizado para 512MB - 1GB RAM)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "java ${JAVA_OPTS:--XX:MaxRAMPercentage=75.0} -Dspring.profiles.active=prod -jar app.jar"]
