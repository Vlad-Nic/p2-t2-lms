import { useState } from "react";
import LoginPage from "./features/identity/pages/LoginPage.jsx";
import RegisterPage from "./features/identity/pages/RegisterPage.jsx";
import { httpAuthApi } from "./features/identity/services/authApi.js";
import { mockAuthApi } from "./features/identity/mocks/authMock.js";
import { loadSession, clearSession } from "./features/identity/services/session.js";
import { USE_MOCK_API } from "./config/apiConfig.js";

const defaultAuthApi = USE_MOCK_API ? mockAuthApi : httpAuthApi;

// Temporary shell: login/register, then a welcome screen. Routing and role-based
// navigation come next (P2-FE-003).
export default function App({ authApi = defaultAuthApi }) {
    const [user, setUser] = useState(() => loadSession()?.user ?? null);
    const [view, setView] = useState("login");
    const [notice, setNotice] = useState("");

    if (!user && view === "register") {
        return (
            <RegisterPage
                authApi={authApi}
                onGoToLogin={() => setView("login")}
                onRegistered={(email) => {
                    setNotice(`Account created for ${email}. You can now log in.`);
                    setView("login");
                }}
            />
        );
    }

    if (!user) {
        return (
            <LoginPage
                authApi={authApi}
                notice={notice}
                onLoggedIn={setUser}
                onGoToRegister={() => {
                    setNotice("");
                    setView("register");
                }}
            />
        );
    }

    return (
        <main style={{ fontFamily: "sans-serif", padding: "2rem" }}>
            <h1>Welcome, {user.firstName}</h1>
            <p>Roles: {user.roles.join(", ")}</p>
            <button
                type="button"
                onClick={() => {
                    clearSession();
                    setUser(null);
                }}
            >
                Log out
            </button>
        </main>
    );
}
