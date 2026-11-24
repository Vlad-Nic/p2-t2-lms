import { Navigate, useLocation, useNavigate } from "react-router-dom";
import LoginPage from "./LoginPage.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { homePathFor } from "../auth/roles.js";

// Connects LoginPage to the router. Once a user is set (just logged in, or already
// logged in), redirect once: back to the page they were heading to, else their home page.
export default function LoginRoute() {
    const { authApi, user, signIn } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    if (user) {
        return <Navigate to={location.state?.from ?? homePathFor(user)} replace />;
    }

    return (
        <LoginPage
            authApi={authApi}
            notice={location.state?.notice}
            onGoToRegister={() => navigate("/register")}
            onLoggedIn={signIn}
        />
    );
}
