FROM maven:3.9-eclipse-temurin-21 AS build
COPY . .
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre
COPY --from=build /target/AwareGaming-0.0.1-SNAPSHOT.jar AwareGaming.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "AwareGaming.jar"]