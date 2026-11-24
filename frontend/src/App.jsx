import { useState } from "react";
import LoginPage from "./features/identity/pages/LoginPage.jsx";
import { httpAuthApi } from "./features/identity/services/authApi.js";
import { mockAuthApi } from "./features/identity/mocks/authMock.js";
import { loadSession, clearSession } from "./features/identity/services/session.js";
import { USE_MOCK_API } from "./config/apiConfig.js";

const authApi = USE_MOCK_API ? mockAuthApi : httpAuthApi;

// Temporary shell: login, then a welcome screen. Routing and role-based
// navigation come next (P2-FE-003).
export default function App() {
    const [user, setUser] = useState(() => loadSession()?.user ?? null);

    if (!user) {
        return <LoginPage authApi={authApi} onLoggedIn={setUser} />;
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
