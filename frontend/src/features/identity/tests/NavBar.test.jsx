import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import NavBar from "../../../components/organisms/NavBar.jsx";

function renderNav(user, onLogout = jest.fn()) {
    render(
        <MemoryRouter>
            <NavBar user={user} onLogout={onLogout} />
        </MemoryRouter>,
    );
    return onLogout;
}

test("a learner sees only the shared links and learner links", () => {
    renderNav({ firstName: "Liam", roles: ["LEARNER"] });
    expect(screen.getByRole("link", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Course catalogue" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "My learning" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Trainer workspace" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Manage assessments" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
});

test("a trainer sees shared and trainer links", () => {
    renderNav({ firstName: "Tina", roles: ["TRAINER"] });

    expect(screen.getByRole("link", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Course catalogue" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Trainer workspace" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Manage assessments" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "My learning" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Manage users" })).not.toBeInTheDocument();
});

test("a trainer sees shared and trainer links", () => {
    renderNav({ firstName: "Tina", roles: ["TRAINER"] });

    expect(screen.getByRole("link", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Course catalogue" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Trainer workspace" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Manage assessments" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "My learning" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Manage users" })).not.toBeInTheDocument();
});

test("an admin sees every link, and Log out calls onLogout", () => {
    const onLogout = renderNav({ firstName: "Alice", roles: ["ADMIN", "TRAINER"] });
    expect(screen.getAllByRole("link")).toHaveLength(5);
    expect(screen.getByRole("link", { name: "Manage assessments" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Admin" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "My learning" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(5);
    expect(screen.getByRole("link", { name: "Manage users" })).toHaveAttribute("href", "/admin/users");
    expect(screen.getByText("Alice (ADMIN, TRAINER)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(onLogout).toHaveBeenCalled();
});
