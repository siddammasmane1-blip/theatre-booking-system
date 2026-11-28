# Theatre Ticket Booking Management System

Spring Boot + MySQL + Bootstrap 5 + vanilla JavaScript application for managing theatre ticket bookings and reports.

## Requirements
- JDK 17 or later
- Maven 3.8 or later (or import this project as an existing Maven project in Spring Tool Suite)
- MySQL Server running on `localhost:3306`

## Important: correct Spring Tool Suite run target

The application entry point is:

`com.theatre.booking.TheatreBookingApplication`

Do **not** run `org.springframework.boot.SpringApplication` directly. Doing so can produce `java.lang.IllegalStateException: No sources defined`.

### Run in Spring Tool Suite (STS)
1. Extract the ZIP file.
2. In STS, choose **File → Import → Maven → Existing Maven Projects**.
3. Select the extracted `theatre-booking-system` folder (the folder containing `pom.xml`) and finish the import.
4. Right-click the project → **Maven → Update Project**.
5. In Package Explorer, open `src/main/java` → `com.theatre.booking`.
6. Right-click `TheatreBookingApplication.java` → **Run As → Spring Boot App** (or **Java Application**).
7. If STS keeps launching the old incorrect configuration, open **Run → Run Configurations…**, delete the old launch entry that names `org.springframework.boot.SpringApplication`, then repeat step 6.

The Maven configuration also declares `com.theatre.booking.TheatreBookingApplication` as the packaged application's main class.

## Database configuration

Open `src/main/resources/application.properties` and set `spring.datasource.username` and `spring.datasource.password` to your local MySQL credentials. The supplied defaults are `root` / `root`. The application connects to `theatre_db`; `createDatabaseIfNotExist=true` asks MySQL to create it if needed.

## Run with Maven
From the folder containing `pom.xml`, run:

```bash
mvn clean spring-boot:run
```

To build an executable JAR:

```bash
mvn clean package
java -jar target/theatre-booking-system-1.0.0.jar
```

Open `http://localhost:8080` in your browser.
## Project Screenshots

### Homepage
![Homepage](images/Screenshot%202026-11-28%20155826.png)

### Booking Page
![Booking Page](images/Screenshot%202026-11-28%20155931.png)

### Confirmation Page
![Confirmation](images/Screenshot%202026-11-28%20160048.png)
