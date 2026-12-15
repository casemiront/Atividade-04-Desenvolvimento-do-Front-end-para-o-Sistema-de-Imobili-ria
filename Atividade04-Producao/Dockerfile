FROM node:24-bookworm-slim AS web
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS api
WORKDIR /api
COPY backend/pom.xml ./
COPY backend/src ./src
COPY --from=web /web/dist ./src/main/resources/static
RUN mvn -B -ntp -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=api /api/target/imobiliaria-api-4.0.0.jar ./app.jar
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java","-Xmx240m","-XX:+UseSerialGC","-XX:ActiveProcessorCount=2","-jar","app.jar"]
