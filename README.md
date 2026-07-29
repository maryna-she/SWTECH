# Online-Shop Projekt – SWSYS Sommersemester 2026

Eine maßgeschneiderte E-Commerce-Plattform, entwickelt im Rahmen des Moduls **SWSYS** (Sommersemester 2026).

---

## Tech Stack

| Bereich         | Technologie / Framework | Details & Bibliotheken |
| :-------------- | :---------------------- | :--------------------- |
| **Backend** | Java 21 + Spring Boot 3.x | Spring WebMVC, Spring Data JPA, Spring Security |
| **Frontend** | React + TypeScript      | Vite (`@vitejs/plugin-react`), `react-router-dom`, `axios` |
| **Datenbank** | MySQL 8.x               | JPA / Hibernate (`mysql-connector-j`, `ddl-auto: update`) |
| **API** | REST (JSON)             | Dokumentation via OpenAPI 3.1 (`springdoc-openapi`) |
| **Auth** | Spring Security + JWT   | `io.jsonwebtoken` (Stateless REST Authentication) |
| **Infrastruktur**| Docker                  | Docker Compose (Healthchecks & Service-Abhängigkeiten) |

---

## Pflichtfunktionen (Mindestanforderungen)

Folgende Features sind vollständig im Backend und Frontend implementiert:

### 1. Kundenkonto registrieren (Selbstregistrierung)
- Registrierungsformular im Frontend (Name, E-Mail, Passwort)
- Validierung der Eingaben (Frontend- & Backend-Validierung via Jakarta Bean Validation)
- Passwort-Hashing
- Eindeutigkeitsprüfung von E-Mail-Adressen in der MySQL-Datenbank

### 2. Authentifizierung & Autorisierung
- Login per E-Mail und Passwort mit JWT-Token-Generierung
- Client-seitige Token-Speicherung und automatische Übermittlung per `Authorization: Bearer <Token>` Header
- Rollenbasierte Zugriffskontrolle (`CUSTOMER`, `ADMIN`)
- Schutz sensibler REST-Endpunkte über Spring Security Filter Chains

### 3. Warenkorb & Checkout-Prozess
- Interaktiver Warenkorb: Hinzufügen, Entfernen und Anpassen von Produktmengen
- Mehrstufiger Checkout-Prozess (Initialisierung, Lieferadresse, Zahlungsinformationen)
- Transaktionale Bestellabwicklung im Backend (`@Transactional`) inklusive automatischer Lagerbestandsaktualisierung und Warenkorbleerung

### 4. Bestellhistorie
- Kundenspezifische Einsicht aller vergangenen Bestellungen
- Aufschlüsselung nach Bestelldatum, Positionen, Gesamtbetrag und aktuellem Status

### 5. Rücksendungsabwicklung (Returns)
- Anforderung von Rücksendungen durch den Kunden für bestehende Bestellungen
- Statusverwaltung (`REQUESTED`, `APPROVED`, `REJECTED`) mit administrativer Freigabe

---

## Projektstruktur

```text
.
├── backend/                        # Spring Boot Anwendung
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/shopproject/
│   │   │   │   ├── auth/           # Authentifizierung & JWT Security Config
│   │   │   │   ├── cart/           # Warenkorb (Controller, Service, Entity, Repository)
│   │   │   │   ├── order/          # Bestellverwaltung & Historie
│   │   │   │   ├── products/       # Produktkatalog & Lagerbestand
│   │   │   │   ├── returns/        # Rücksendeabwicklung
│   │   │   │   ├── review/         # Produktbewertungen
│   │   │   │   ├── security/       # Sicherheitskonfigurationen
│   │   │   │   ├── user/           # Benutzer- & Profilverwaltung
│   │   │   │   ├── wishlist/       # Wunschliste
│   │   │   │   └── exception/      # Globaler ExceptionHandler (@ControllerAdvice)
│   │   │   └── resources/
│   │   │       └── application.yml # Konfiguration (MySQL, JWT Secrets, Hibernate)
│   │   └── test/                   # Unit- & Integrationstests (JUnit 5, Mockito)
│   ├── Dockerfile.backend          # Docker Image für das Backend
│   ├── compose.yml                 # Docker Compose (Entwicklung)
│   ├── compose.prod.yml            # Docker Compose (Produktion)
│   └── pom.xml
│
├── frontend/                       # React + TypeScript (Vite Build)
│   ├── src/
│   │   ├── assets/                 # Statische Ressourcen (Bilder, Icons, etc.)
│   │   ├── components/             # Wiederverwendbare UI-Komponenten
│   │   ├── context/                # AuthContext & State Management
│   │   ├── pages/                  # Views (Shop, Cart, Checkout, Profile, Orders)
│   │   ├── services/               # API-Clients (axios-Instanzen & Endpunkte)
│   │   ├── styles/                 # Globale CSS / SCSS Styles
│   │   └── types/                  # TypeScript Interfaces & DTO-Typen
│   ├── Dockerfile.frontend         # Docker Image für das Frontend
│   ├── package.json
│   └── vite.config.ts
│
├── docs/                           # Dokumentation & Pflichtenheft (PDFs)
└── README.md

```

---

## Datenbank – Entitäten (Übersicht)

* **`UserEntity*`** / **`Customer`**: `id` (UUID), `email`, `password_hash`, `first_name`, `last_name`, `role`
* **`ProductEntity`**: `id` (UUID), `name`, `description`, `price`, `stock`
* **`CartEntity`** / **`CartItemEntity`**: `id`, `user_id`, `product_id`, `quantity`
* **`ShopOrderEntity`**: `id` (UUID), `user_id`, `created_at`, `status`, `total_amount`
* **`OrderItemEntity`**: `id`, `order_id`, `product_id`, `quantity`, `unit_price`
* **`DeliveryAddressEntity`**: `id`, `user_id`, `street_house_number`, `postal_code`, `country`
* **`ReturnEntity`**: `id`, `order_id`, `user_id`, `reason`, `status`, `created_at`

---

## REST API-Dokumentation (OpenAPI / Swagger)

Die interaktive API-Dokumentation wird automatisch beim Start des Backends generiert:

* **Swagger UI:** `http://localhost:8080/swagger-ui.html`
* **OpenAPI JSON Spec:** `http://localhost:8080/v3/api-docs`

---

## Lokales Setup & Inbetriebnahme

### Start via Docker Compose

Voraussetzung: [Docker Desktop](https://www.docker.com/) ist installiert und läuft.

1. Repository klonen und in die entsprechenden Verzeichnisse wechseln:
```bash
git clone <repository-url>
cd SWTECH
cd backend

```


2. Den produktiven Stack (MySQL, Backend, Frontend) via Docker Compose bauen und im Hintergrund starten:
```bash
docker-compose -f compose.prod.yml up --build -d

```


3. Die Dienste sind anschließend unter folgenden Adressen erreichbar:
* **Frontend:** `http://localhost:5173`
* **Backend API:** `http://localhost:8080`
* **Swagger Doku:** `http://localhost:8080/swagger-ui.html`



---

## Testing

* **Backend Unit- & Integrationstests:**
```bash
cd backend
./mvnw test
```

* **API Testing:** Manuell via Swagger UI oder Postman.
