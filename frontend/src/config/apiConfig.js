// Shared frontend settings.
// USE_MOCK_API = true: screens use in-memory mock data, no backend needed.
// Switch to false once the Spring Boot endpoints exist.
export const USE_MOCK_API = true;

// Relative path: in dev, Vite proxies /api to http://localhost:8080 (see vite.config.js).
export const API_BASE_URL = "/api/v1";
