import { Outlet, useNavigate } from "react-router-dom";
import NavBar from "../organisms/NavBar.jsx";
import { useAuth } from "../../features/identity/auth/AuthContext.jsx";

// Template: nav bar on top, the current page below. Used by every logged-in page.
export default function AppLayout() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    return (
        <div style={{ fontFamily: "sans-serif" }}>
            <header style={{ padding: "1rem 2rem", borderBottom: "1px solid #ddd" }}>
                <NavBar
                    user={user}
                    onLogout={() => {
                        signOut();
                        navigate("/login", { replace: true });
                    }}
                />
            </header>
            <main style={{ padding: "2rem" }}>
                <Outlet />
            </main>
        </div>
    );
}
