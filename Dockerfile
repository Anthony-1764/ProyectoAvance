FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src

COPY MesondelDesierto/pom.xml ./pom.xml
COPY MesondelDesierto/src ./src

RUN mvn -B -ntp -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app

COPY --from=build /src/target/MesondelDesierto-0.0.1-SNAPSHOT.jar app.jar

ENV SPRING_PROFILES_ACTIVE=deploy

EXPOSE 2424

CMD ["java", "-jar", "app.jar"]
