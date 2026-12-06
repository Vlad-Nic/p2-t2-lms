import { render, screen } from "@testing-library/react";
import {
    MemoryRouter,
    Routes,
    Route,
    useLocation
} from "react-router-dom";

import LoginRoute from "../pages/LoginRoute.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

jest.mock("../auth/AuthContext.jsx", () => ({
    useAuth: jest.fn()
}));

function Destination() {
    const location = useLocation();

    return <p>{location.pathname}</p>;
}

function renderLoginRoute(roles, from) {
    useAuth.mockReturnValue({
        user: { id: 1, roles },
        authApi: {},
        signIn: jest.fn()
    });

    render(
        <MemoryRouter
            initialEntries={[
                {
                    pathname: "/login",
                    state: { from }
                }
            ]}
        >
            <Routes>
                <Route
                    path="/login"
                    element={<LoginRoute />}
                />

                <Route
                    path="*"
                    element={<Destination />}
                />
            </Routes>
        </MemoryRouter>
    );
}

beforeEach(() => {
    jest.clearAllMocks();
});

describe("LoginRoute redirects", () => {
    test.each([
        [
            ["LEARNER"],
            "/my-learning/101/assessments",
            "/my-learning/101/assessments"
        ],
        [
            ["TRAINER"],
            "/my-learning/101/assessments",
            "/trainer"
        ],
        [
            ["ADMIN"],
            "/my-learning/101/assessments",
            "/admin"
        ],
        [
            ["LEARNER"],
            "/my-learning",
            "/my-learning"
        ],
        [
            ["TRAINER"],
            "/trainer/assessments",
            "/trainer/assessments"
        ],
        [
            ["LEARNER"],
            "/trainer/assessments",
            "/dashboard"
        ],
        [
            ["LEARNER"],
            undefined,
            "/dashboard"
        ],
        [
            ["TRAINER"],
            undefined,
            "/trainer"
        ],
        [
            ["ADMIN"],
            undefined,
            "/admin"
        ]
    ])(
        "redirects user with roles %j from %s to %s",
        async (roles, from, expected) => {
            renderLoginRoute(roles, from);

            expect(
                await screen.findByText(expected, {
                    exact: true
                })
            ).toBeInTheDocument();
        }
    );
});