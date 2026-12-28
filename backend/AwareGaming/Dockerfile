# Imagen del back, la misma en local (`docker compose --profile app`) y en producción (docs/DEPLOY.md).
# La configuración llega por variables de entorno: en la imagen no hay ningún secreto.
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN sh ./mvnw -B -q dependency:go-offline
COPY src/ src/
# Sin tests: los corre scripts/verify.sh
RUN sh ./mvnw -B -q clean package -DskipTests && mv target/AwareGaming-*.jar app.jar

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=build /app/app.jar ./
USER app
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=60s --start-interval=2s \
  CMD wget -q -O /dev/null http://localhost:8080/actuator/health || exit 1
# La JVM toma la memoria del contenedor, no la de la máquina
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
