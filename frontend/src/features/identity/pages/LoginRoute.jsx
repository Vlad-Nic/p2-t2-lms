import { Navigate, useLocation, useNavigate } from "react-router-dom";
import LoginPage from "./LoginPage.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { homePathFor, hasAnyRole } from "../auth/roles.js";
import { rolesFor } from "../../../config/navigation.js";

// Connects LoginPage to the router. Once a user is set (just logged in, or already
// logged in), redirect once: back to the page they were heading to, else their home page.
export default function LoginRoute() {
    const { authApi, user, signIn } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    if (user) {
        const previousPath = location.state?.from;

        const permissionPath = previousPath?.startsWith("/my-learning/")
            ? "/my-learning"
            : previousPath;

        const destination =
            previousPath &&
                hasAnyRole(user, rolesFor(permissionPath))
                ? previousPath
                : homePathFor(user);

        return <Navigate to={destination} replace />;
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
