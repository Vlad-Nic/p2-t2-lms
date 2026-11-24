import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App.jsx";
import { saveSession, clearSession } from "./features/identity/services/session.js";

afterEach(() => clearSession());

test("shows the login page when nobody is logged in", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "Log in to LMS" })).toBeInTheDocument();
});

test("restores a saved session and logs out", () => {
    saveSession({ accessToken: "t", user: { id: 7, firstName: "Liam", roles: ["LEARNER"] } });
    render(<App />);

    expect(screen.getByRole("heading", { name: "Welcome, Liam" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(screen.getByRole("heading", { name: "Log in to LMS" })).toBeInTheDocument();
});
