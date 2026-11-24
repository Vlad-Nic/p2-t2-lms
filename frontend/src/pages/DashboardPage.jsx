import { useAuth } from "../features/identity/auth/AuthContext.jsx";

// Learner landing page. M6 can add dashboard widgets here.
export default function DashboardPage() {
    const { user } = useAuth();
    return (
        <section>
            <h1>Welcome, {user.firstName}</h1>
            <p>Roles: {user.roles.join(", ")}</p>
        </section>
    );
}
