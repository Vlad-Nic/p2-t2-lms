import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import NavBar from "../../../components/organisms/NavBar.jsx";
import { NAV_ITEMS } from "../../../config/navigation.js";

function renderNav(user, onLogout = jest.fn()) {
    render(
        <MemoryRouter>
            <NavBar user={user} onLogout={onLogout} />
        </MemoryRouter>,
    );
    return onLogout;
}

test("a learner sees only the shared links", () => {
    renderNav({ firstName: "Liam", roles: ["LEARNER"] });
    expect(screen.getByRole("link", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Course catalogue" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Trainer workspace" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
});

test("an admin sees every link, and Log out calls onLogout", () => {
    const onLogout = renderNav({ firstName: "Alice", roles: ["ADMIN", "TRAINER"] });
    expect(screen.getAllByRole("link")).toHaveLength(NAV_ITEMS.length);
    expect(screen.getByText("Alice (ADMIN, TRAINER)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(onLogout).toHaveBeenCalled();
});
