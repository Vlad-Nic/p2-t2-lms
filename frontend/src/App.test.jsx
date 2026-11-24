import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App.jsx";
import { createMockAuthApi } from "./features/identity/mocks/authMock.js";
import { saveSession, clearSession } from "./features/identity/services/session.js";

afterEach(() => clearSession());

test("shows the login page when nobody is logged in", () => {
    render(<App authApi={createMockAuthApi()} />);
    expect(screen.getByRole("heading", { name: "Log in to LMS" })).toBeInTheDocument();
});

test("restores a saved session and logs out", () => {
    saveSession({ accessToken: "t", user: { id: 7, firstName: "Liam", roles: ["LEARNER"] } });
    render(<App authApi={createMockAuthApi()} />);

    expect(screen.getByRole("heading", { name: "Welcome, Liam" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(screen.getByRole("heading", { name: "Log in to LMS" })).toBeInTheDocument();
});

test("register, return to login with a notice, then log in as the new user", async () => {
    render(<App authApi={createMockAuthApi()} />);

    fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
    expect(screen.getByRole("heading", { name: "Create your LMS account" })).toBeInTheDocument();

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
    expect(screen.getByText("Roles: LEARNER")).toBeInTheDocument();
});

test("the register screen can go back to login without registering", () => {
    render(<App authApi={createMockAuthApi()} />);

    fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(screen.getByRole("heading", { name: "Log in to LMS" })).toBeInTheDocument();
});
