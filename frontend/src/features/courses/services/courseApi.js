// HTTP boundary for Module 2. No mock successes and no automatic write retries.
// Server endpoints/migrations and trusted JWT/team checks are still separate work.
export class CourseApiError extends Error {
    constructor(status, code, message, fieldErrors = []) {
        super(message);
        this.name = "CourseApiError";
        this.status = status;
        this.code = code;
        this.fieldErrors = fieldErrors;
    }
}

// Adapt the session format already used by the uploaded Identity frontend.
// This only reads its token; the server, never this browser code, verifies it.
function readSessionToken() {
    try {
        const session = JSON.parse(globalThis.sessionStorage?.getItem("lms.session") ?? "null");
        return typeof session?.accessToken === "string" ? session.accessToken : null;
    } catch {
        throw new CourseApiError(0, "SESSION_UNAVAILABLE", "Unable to read your session. Please sign in again.");
    }
}

// Match numeric Long-style identifiers without accepting unsafe JS integers.
function validId(value) {
    return (
        (typeof value === "string" || typeof value === "number") &&
        /^[1-9]\d*$/.test(String(value)) &&
        Number.isSafeInteger(Number(value))
    );
}

function resourceId(value) {
    if (!validId(value)) {
        throw new CourseApiError(400, "INVALID_ID", "A positive, safe numeric ID is required.");
    }
    return String(value);
}

function isCourse(value) {
    return value !== null && typeof value === "object" &&
        validId(value.id) && typeof value.title === "string" &&
        value.title.trim().length > 0 && typeof value.description === "string";
}

function isCategory(value) {
    return value !== null && typeof value === "object" &&
        validId(value.id) && typeof value.name === "string" && value.name.trim().length > 0;
}

function invalidResponse() {
    return new CourseApiError(502, "INVALID_RESPONSE", "The server returned an invalid response.");
}

// Injectable dependencies keep tests deterministic without changing production data.
export function createCourseApi({
                                    baseUrl = "/api/v1",
                                    getAccessToken = readSessionToken,
                                    fetchImpl = (...args) => globalThis.fetch(...args),
                                } = {}) {
    const base = baseUrl.replace(/\/+$/, "");

    async function request(path, { method = "GET", body, noContent = false } = {}) {
        const token = getAccessToken();
        if (typeof token !== "string" || token.trim().length === 0) {
            throw new CourseApiError(401, "AUTHENTICATION_REQUIRED", "Please sign in.");
        }
        const headers = { Accept: "application/json", Authorization: `Bearer ${token}` };
        const options = { method, headers, cache: "no-store" };
        if (body !== undefined) {
            if (body === null || typeof body !== "object" || Array.isArray(body)) {
                throw new CourseApiError(400, "INVALID_BODY", "A JSON object is required.");
            }
            headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(body);
        }

        let response;
        try {
            response = await fetchImpl(`${base}${path}`, options);
        } catch (error) {
            if (error?.name === "AbortError") throw error;
            throw new CourseApiError(0, "NETWORK_ERROR", "Unable to reach the server.");
        }

        if (!response.ok) {
            // Preserve HTTP status even if a proxy/backend returns HTML instead of JSON.
            const data = await response.json().catch(() => ({}));
            const code = typeof data?.code === "string" && /^[A-Z][A-Z0-9_]{0,99}$/.test(data.code)
                ? data.code : "HTTP_ERROR";
            const fields = response.status === 400 && Array.isArray(data?.fieldErrors)
                ? data.fieldErrors.filter((entry) =>
                    typeof entry?.field === "string" && typeof entry?.message === "string",
                ).map(({ field, message }) => ({ field, message }))
                : [];
            // Do not expose raw backend messages, stack traces or SQL in UI errors.
            throw new CourseApiError(response.status, code, "The request could not be completed.", fields);
        }
        if (noContent && response.status === 204) return undefined;
        if (response.status === 204) throw invalidResponse();
        if (noContent) throw invalidResponse();
        try {
            return await response.json();
        } catch {
            throw invalidResponse();
        }
    }

    async function courseRequest(path, options, expectedId) {
        const value = await request(path, options);
        if (!isCourse(value) || (expectedId !== undefined && String(value.id) !== String(expectedId))) {
            throw invalidResponse();
        }
        return value;
    }

    async function categoryRequest(path, options, expectedId) {
        const value = await request(path, options);
        if (!isCategory(value) || (expectedId !== undefined && String(value.id) !== String(expectedId))) {
            throw invalidResponse();
        }
        return value;
    }

    async function readPage(path, { query = "", categoryId = "", page = 0, size = 20 } = {}, checkItem) {
        if (!Number.isSafeInteger(page) || page < 0 || page > 2147483647 ||
            !Number.isSafeInteger(size) || size < 1 || size > 100 ||
            typeof query !== "string") {
            throw new CourseApiError(400, "INVALID_FILTERS", "Check the search and pagination values.");
        }
        const params = new URLSearchParams();
        if (query.trim()) params.set("query", query.trim());
        if (categoryId !== "") params.set("categoryId", resourceId(categoryId));
        params.set("page", String(page));
        params.set("size", String(size));
        const result = await request(`${path}?${params}`);
        if (!result || !Array.isArray(result.items) ||
            !result.items.every(checkItem) ||
            new Set(result.items.map((item) => String(item.id))).size !== result.items.length ||
            result.page !== page || result.size !== size ||
            !Number.isSafeInteger(result.totalElements) || result.totalElements < 0 ||
            !Number.isSafeInteger(result.totalPages) || result.totalPages < 0 ||
            result.totalPages !== Math.ceil(result.totalElements / size) ||
            result.items.length !== Math.min(size, Math.max(0, result.totalElements - page * size))) {
            throw invalidResponse();
        }
        return result;
    }

    const searchCoursesPage = (filters) => readPage("/courses", filters, isCourse);
    return {
        // Preserve the existing catalogue loader's array contract; pagination callers
        // use searchCoursesPage to retain totals instead of silently losing them.
        searchCoursesPage,
        searchCourses: async (filters) => (await searchCoursesPage(filters)).items,
        getCourse: (id) => courseRequest(`/courses/${resourceId(id)}`, undefined, id),
        createCourse: (body) => courseRequest("/courses", { method: "POST", body }),
        updateCourse: (id, body) =>
            courseRequest(`/courses/${resourceId(id)}`, { method: "PUT", body }, id),
        publishCourse: (id) =>
            courseRequest(`/courses/${resourceId(id)}/publish`, { method: "PATCH" }, id),
        archiveCourse: (id) =>
            courseRequest(`/courses/${resourceId(id)}/archive`, { method: "PATCH" }, id),
        softDeleteCourse: (id) =>
            request(`/courses/${resourceId(id)}`, { method: "DELETE", noContent: true }),
        // Categories return the complete page. Future pickers must handle pagination;
        // this method must not silently claim the first page is every category.
        listCategories: (filters) => readPage("/categories", filters, isCategory),
        createCategory: (body) => categoryRequest("/categories", { method: "POST", body }),
        updateCategory: (id, body) =>
            categoryRequest(`/categories/${resourceId(id)}`, { method: "PUT", body }, id),
        softDeleteCategory: (id) =>
            request(`/categories/${resourceId(id)}`, { method: "DELETE", noContent: true }),
    };
}

// Existing imports keep working; the factory is available for shared-client/session
// integration. Default calls use Identity's existing lms.session/accessToken format.
const api = createCourseApi();
export const searchCourses = (...args) => api.searchCourses(...args);
export const searchCoursesPage = (...args) => api.searchCoursesPage(...args);
export const getCourse = (...args) => api.getCourse(...args);
export const createCourse = (...args) => api.createCourse(...args);
export const updateCourse = (...args) => api.updateCourse(...args);
export const publishCourse = (...args) => api.publishCourse(...args);
export const archiveCourse = (...args) => api.archiveCourse(...args);
export const softDeleteCourse = (...args) => api.softDeleteCourse(...args);
export const listCategories = (...args) => api.listCategories(...args);
export const createCategory = (...args) => api.createCategory(...args);
export const updateCategory = (...args) => api.updateCategory(...args);
export const softDeleteCategory = (...args) => api.softDeleteCategory(...args);
