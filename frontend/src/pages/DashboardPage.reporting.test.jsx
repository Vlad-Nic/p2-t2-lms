import { render, screen } from "@testing-library/react";
import { useAuth } from "../features/identity/auth/AuthContext.jsx";
import DashboardPage from "./DashboardPage.jsx";

jest.mock("../features/identity/auth/AuthContext.jsx", () => ({
    useAuth: jest.fn(),
}));

it.each([
    ["LEARNER", 7, "75%"],
    ["LEARNER", 100, "0%"],
    ["ADMIN", 1, null],
    ["TRAINER", 3, null],
])("shows the expected summary for %s account %s", (role, id, expectedRate) => {
    useAuth.mockReturnValue({ user: { id, firstName: "Casey", roles: [role] } });

    render(<DashboardPage />);

    const heading = screen.queryByRole("heading", { name: "My completion summary" });

    if (expectedRate === null) {
        expect(heading).not.toBeInTheDocument();
    } else {
        expect(heading).toBeVisible();
        expect(screen.getByText(expectedRate)).toBeVisible();
    }
});
