import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App.jsx";
import { createMockAuthApi } from "./features/identity/mocks/authMock.js";
import { saveSession, clearSession } from "./features/identity/services/session.js";

afterEach(() => clearSession());

function renderAt(path) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <App authApi={createMockAuthApi()} />
        </MemoryRouter>,
    );
}

function loginAs(email) {
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "Password123!" } });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
}

const LEARNER = { id: 7, firstName: "Liam", roles: ["LEARNER"] };

test("/ sends a visitor to the login page", () => {
    renderAt("/");
    expect(screen.getByRole("heading", { name: "Log in to LMS" })).toBeInTheDocument();
});

test.each([
    ["learner1@lms.dev", "Welcome, Liam"],
    ["trainer1@lms.dev", "Trainer workspace"],
    ["admin1@lms.dev", "Admin dashboard"],
])("%s lands on their role's home page", async (email, heading) => {
    renderAt("/login");
    loginAs(email);
    expect(await screen.findByRole("heading", { name: heading })).toBeInTheDocument();
});

test("a visitor opening a protected page logs in and lands on their role's home page", async () => {
    renderAt("/courses");
    expect(screen.getByRole("heading", { name: "Log in to LMS" })).toBeInTheDocument();

    loginAs("learner1@lms.dev");

    expect(await screen.findByRole("heading", { level: 1, name: "Welcome, Liam" })).toBeInTheDocument();
});

test("a learner opening /admin gets the 403 page", () => {
    saveSession({ accessToken: "t", user: LEARNER });
    renderAt("/admin");
    expect(screen.getByRole("heading", { name: "403 - Access denied" })).toBeInTheDocument();
});

test("a learner opening /trainer gets the 403 page", () => {
    saveSession({ accessToken: "t", user: LEARNER });
    renderAt("/trainer");
    expect(screen.getByRole("heading", { name: "403 - Access denied" })).toBeInTheDocument();
});

test("a logged-in user visiting /login or /register is sent home", () => {
    saveSession({ accessToken: "t", user: LEARNER });
    const { unmount } = renderAt("/login");
    expect(screen.getByRole("heading", { name: "Welcome, Liam" })).toBeInTheDocument();
    unmount();

    renderAt("/register");
    expect(screen.getByRole("heading", { name: "Welcome, Liam" })).toBeInTheDocument();
});

test("log out returns to the login page and clears the session", () => {
    saveSession({ accessToken: "t", user: LEARNER });
    renderAt("/dashboard");

    fireEvent.click(screen.getByRole("button", { name: "Log out" }));

    expect(screen.getByRole("heading", { name: "Log in to LMS" })).toBeInTheDocument();
    expect(sessionStorage.getItem("lms.session")).toBeNull();
});

test("register, see the notice on /login, then log in as the new user", async () => {
    renderAt("/login");

    fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
    fireEvent.change(screen.getByLabelText("First name"), { target: { value: "Nora" } });
    fireEvent.change(screen.getByLabelText("Last name"), { target: { value: "New" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "nora@lms.dev" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "Secret123" } });
    fireEvent.change(screen.getByLabelText("Confirm password"), { target: { value: "Secret123" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Account created for nora@lms.dev");

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "nora@lms.dev" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "Secret123" } });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByRole("heading", { name: "Welcome, Nora" })).toBeInTheDocument();
});

test("the register page's Log in button goes back to /login", () => {
    renderAt("/register");
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect(screen.getByRole("heading", { name: "Log in to LMS" })).toBeInTheDocument();
});

test("unknown addresses show the 404 page", () => {
    renderAt("/does-not-exist");
    expect(screen.getByRole("heading", { name: "404 - Page not found" })).toBeInTheDocument();
});
