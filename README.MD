# Full-Stack AI-Powered Task Manager

A production-ready, full-stack task management web application built with a responsive React UI, stateless JWT security architectures, and an intelligent backend AI integration ecosystem.

### Live Production Application
* **Live Deployment URL:** [http://65.2.70.232/](http://65.2.70.232/)

---

## Architectural Technology Stack & Design Choices

### Frontend Architecture (React & Tailwind CSS)
* **React & JavaScript:** Selected for predictable, component-driven reactive UI lifecycle state management.
* **Tailwind CSS:** Utilized to implement a clean, fast, utility-first design layout that scales fluidly across mobile, tablet, and desktop viewports.
* **Axios (with Interceptors):** Custom request interceptor pipelines ensure the application automatically handles security token persistence straight from the browser's local storage across hard page refreshes, resolving token-loss bugs elegantly.

### Backend Infrastructure (Spring Boot & Spring Security)
* **Spring Boot (Java):** Selected for its production-grade robustness, out-of-the-box dependency inversion, and enterprise security filter implementations.
* **Spring Security & stateless JWT:** Built a stateless access validation filter pipeline that safely decrypts and authenticates JSON Web Tokens passed in the custom inbound authorization header (`Bearer <token>`).
* **Spring Data JPA & Hibernate:** Simplifies the data access layer, abstracting object-to-relational mappings seamlessly.

### Data Layer & Cloud Infrastructure
* **AWS RDS (MySQL instance):** Ensures structural relational integrity, dedicated data isolation, and consistent query runtime execution completely separate from the hosting machine.
* **AWS EC2 (Ubuntu Linux Server):** Houses the runtime application services.
* **Nginx Reverse Proxy Router:** Operates as a single public entry point on Port 80. It serves the static React production assets directly and transparently routes all requests prefixed with `/api/` down to the local Spring Boot instance running on port 8080. This eliminates Cross-Origin Resource Sharing (CORS) edge-cases in production entirely.

---

## Security & AI Best Practices
To align fully with modern engineering compliance:
* **Hidden API Keys:** The Google Gemini API key and production database credentials are kept strictly server-side. They are dynamically injected via the server's cloud environment profile configuration, preventing sensitive cryptographic vectors from exposure on GitHub or client browsers.
* **Defensive AI Model Processing:** The application integrates the **`gemini-2.5-flash`** model due to its high parsing velocity. The backend includes a clean, defensive text-scrubbing sequence that dynamically strips raw Markdown code blocks (` ```json ` blocks) before binding the data to strongly-typed internal DTO configurations.
* **Graceful Fallbacks:** If the third-party AI service experiences an unexpected timeout or network error, a fallback intercept handles the exception cleanly, warning the user without breaking the core application or crashing the server thread.

---

##  Local Workspace Configuration Setup

### Prerequisites
* Java Development Kit (JDK 17 or 21)
* Node.js & npm environment packages
* A local instance of MySQL
