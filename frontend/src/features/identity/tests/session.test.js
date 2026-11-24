import { saveSession, loadSession, clearSession } from "../services/session.js";

afterEach(() => clearSession());

test("saves, loads and clears the session", () => {
    expect(loadSession()).toBeNull();
    saveSession({ accessToken: "t", user: { id: 1 }, extra: "ignored" });
    expect(loadSession()).toEqual({ accessToken: "t", user: { id: 1 } });
    clearSession();
    expect(loadSession()).toBeNull();
});

test("corrupted storage is treated as no session", () => {
    sessionStorage.setItem("lms.session", "{not json");
    expect(loadSession()).toBeNull();
});
