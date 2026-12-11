FROM eclipse-temurin:17-jdk-alpine AS build
WORKDIR /app
# Primero el wrapper y el pom para cachear las dependencias
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY src src
RUN ./mvnw -B -q package -DskipTests

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN addgroup -S labpresta && adduser -S labpresta -G labpresta \
    && mkdir -p /app/logs && chown labpresta:labpresta /app/logs
COPY --from=build /app/target/*.jar app.jar
USER labpresta
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
