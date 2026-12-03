import { createCourseApi, CourseApiError, getCourse } from "../services/courseApi.js";

// Fake HTTP responses exist only in tests, never as production fallback data.
const course = { id: 101, title: "Java Basics", description: "Java fundamentals." };
const category = { id: 3, name: "Programming" };
const page = (items) => ({ items, page: 0, size: 20, totalElements: items.length, totalPages: items.length ? 1 : 0 });
function response(body, status = 200) {
    return { ok: status >= 200 && status < 300, status, json: jest.fn().mockResolvedValue(body) };
}
function setup(result = response(course)) {
    const fetchImpl = jest.fn().mockResolvedValue(result);
    const api = createCourseApi({ fetchImpl, getAccessToken: () => "test-token-not-a-real-jwt" });
    return { api, fetchImpl };
}
afterEach(() => { sessionStorage.clear(); jest.restoreAllMocks(); });

test("reads a selected course with the current bearer token and no GET body", async () => {
    const { api, fetchImpl } = setup();
    await expect(api.getCourse(101)).resolves.toEqual(course);
    expect(fetchImpl).toHaveBeenCalledWith("/api/v1/courses/101", {
        method: "GET", cache: "no-store",
        headers: { Accept: "application/json", Authorization: "Bearer test-token-not-a-real-jwt" },
    });
});

test("encodes search filters and preserves the catalogue array contract", async () => {
    const { api, fetchImpl } = setup(response(page([course])));
    await expect(api.searchCourses({ query: " Java & React ", categoryId: "3" })).resolves.toEqual([course]);
    expect(fetchImpl.mock.calls[0][0]).toBe("/api/v1/courses?query=Java+%26+React&categoryId=3&page=0&size=20");
});

test("makes pagination totals available through a separate full-page method", async () => {
    const result = page([course]);
    const { api } = setup(response(result));
    await expect(api.searchCoursesPage()).resolves.toEqual(result);
});

test("returns an empty page as a real empty list", async () => {
    const { api } = setup(response(page([])));
    await expect(api.searchCourses()).resolves.toEqual([]);
});

test("returns category pagination without pretending the first page is every category", async () => {
    const { api } = setup(response(page([category])));
    await expect(api.listCategories()).resolves.toEqual(page([category]));
});

test.each([
    ["createCourse", [{ title: "New course" }], "/courses", "POST", course],
    ["updateCourse", [101, { title: "Updated" }], "/courses/101", "PUT", course],
    ["publishCourse", [101], "/courses/101/publish", "PATCH", course],
    ["archiveCourse", [101], "/courses/101/archive", "PATCH", course],
    ["createCategory", [{ name: "Programming" }], "/categories", "POST", category],
    ["updateCategory", [3, { name: "Programming" }], "/categories/3", "PUT", category],
])("%s uses the expected method, URL and JSON payload", async (name, args, path, method, body) => {
    const { api, fetchImpl } = setup(response(body));
    await expect(api[name](...args)).resolves.toEqual(body);
    const [url, options] = fetchImpl.mock.calls[0];
    expect(url).toBe(`/api/v1${path}`);
    expect(options.method).toBe(method);
    if (method === "POST" || method === "PUT") {
        expect(JSON.parse(options.body)).toEqual(args[args.length - 1]);
        expect(options.headers["Content-Type"]).toBe("application/json");
    } else {
        expect(options.body).toBeUndefined();
    }
});

test.each([
    ["softDeleteCourse", 101, "/courses/101"],
    ["softDeleteCategory", 3, "/categories/3"],
])("%s accepts 204 without parsing a nonexistent JSON body", async (name, id, path) => {
    const result = response(undefined, 204);
    const { api, fetchImpl } = setup(result);
    await expect(api[name](id)).resolves.toBeUndefined();
    expect(fetchImpl.mock.calls[0][0]).toBe(`/api/v1${path}`);
    expect(fetchImpl.mock.calls[0][1].method).toBe("DELETE");
    expect(result.json).not.toHaveBeenCalled();
});

test.each([400, 401, 403, 404, 409, 500])("preserves HTTP error status %s without leaking backend messages", async (status) => {
    const { api } = setup(response({ code: "COURSE_ERROR", message: "Private SQL details" }, status));
    await expect(api.getCourse(101)).rejects.toMatchObject({
        name: "CourseApiError", status, code: "COURSE_ERROR",
        message: "The request could not be completed.",
    });
});

test("retains validation field errors but not extra backend values", async () => {
    const { api } = setup(response({
        fieldErrors: [{ field: "title", message: "Required", rejectedValue: "private" }, null],
    }, 400));
    await expect(api.createCourse({})).rejects.toMatchObject({
        status: 400, fieldErrors: [{ field: "title", message: "Required" }],
    });
});

test("preserves a non-JSON error status instead of turning it into success", async () => {
    const result = response(null, 403);
    result.json.mockRejectedValue(new SyntaxError("HTML"));
    const { api } = setup(result);
    await expect(api.getCourse(101)).rejects.toMatchObject({ status: 403, code: "HTTP_ERROR" });
});

test("reports a network failure once without automatically repeating a write", async () => {
    const { api, fetchImpl } = setup();
    fetchImpl.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(api.createCourse({ title: "New" })).rejects.toMatchObject({ status: 0, code: "NETWORK_ERROR" });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
});

test.each([null, {}, [], { ...course, id: 102 }])("rejects malformed or mismatched course details: %p", async (body) => {
    const { api } = setup(response(body));
    await expect(api.getCourse(101)).rejects.toBeInstanceOf(CourseApiError);
});

test.each([
    { ...page([course]), totalPages: 8 },
    { ...page([course]), items: {} },
    { ...page([course]), items: [null] },
    { ...page([course]), page: 1 },
    { ...page([course]), totalElements: 2 },
])("rejects inconsistent page data", async (body) => {
    const { api } = setup(response(body));
    await expect(api.searchCourses()).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
});

test("rejects duplicate list IDs even when one is a numeric string", async () => {
    const { api } = setup(response(page([course, { ...course, id: "101" }])));
    await expect(api.searchCourses()).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
});

test.each([null, "", 0, -1, "101/other", Number.MAX_SAFE_INTEGER + 1])(
    "rejects an invalid ID before making a request: %p", async (id) => {
        const { api, fetchImpl } = setup();
        await expect(Promise.resolve().then(() => api.getCourse(id))).rejects.toMatchObject({ status: 400 });
        expect(fetchImpl).not.toHaveBeenCalled();
    },
);

test.each([{ page: -1 }, { page: 2147483648 }, { size: 101 }, { size: 0 }, { query: null }])(
    "rejects invalid pagination/search input before HTTP", async (filters) => {
        const { api, fetchImpl } = setup();
        await expect(api.searchCourses(filters)).rejects.toMatchObject({ status: 400 });
        expect(fetchImpl).not.toHaveBeenCalled();
    },
);

test("requires a token and does not guess identity, roles or team", async () => {
    const fetchImpl = jest.fn();
    const api = createCourseApi({ fetchImpl, getAccessToken: () => null });
    await expect(api.getCourse(101)).rejects.toMatchObject({ status: 401 });
    expect(fetchImpl).not.toHaveBeenCalled();
});

test("the default adapter reads the existing Identity session at request time", async () => {
    const originalFetch = globalThis.fetch;
    const fetchImpl = jest.fn().mockResolvedValue(response(course));
    globalThis.fetch = fetchImpl;
    try {
        sessionStorage.setItem("lms.session", JSON.stringify({ accessToken: "first-test-token" }));
        await getCourse(101);
        sessionStorage.setItem("lms.session", JSON.stringify({ accessToken: "second-test-token" }));
        await getCourse(101);
        expect(fetchImpl.mock.calls[0][1].headers.Authorization).toBe("Bearer first-test-token");
        expect(fetchImpl.mock.calls[1][1].headers.Authorization).toBe("Bearer second-test-token");
    } finally {
        globalThis.fetch = originalFetch;
    }
});

test("malformed stored sessions fail explicitly", async () => {
    sessionStorage.setItem("lms.session", "not-json");
    await expect(getCourse(101)).rejects.toMatchObject({ code: "SESSION_UNAVAILABLE" });
});

test("supports an injected API base and strips its trailing slash", async () => {
    const fetchImpl = jest.fn().mockResolvedValue(response(course));
    const api = createCourseApi({
        baseUrl: "/gateway/api/v1/", fetchImpl, getAccessToken: () => "test-token",
    });
    await api.getCourse("101");
    expect(fetchImpl.mock.calls[0][0]).toBe("/gateway/api/v1/courses/101");
});
