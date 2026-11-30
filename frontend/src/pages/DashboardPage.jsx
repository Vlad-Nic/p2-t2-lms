import { useAuth } from "../features/identity/auth/AuthContext.jsx";
import LearnerCompletionSummary from "../features/reporting/components/organisms/LearnerCompletionSummary.jsx";
import { getPreviewCompletionSummary } from "../features/reporting/mocks/previewCompletionSummary.js";

export default function DashboardPage() {
    const { user } = useAuth();

    return (
        <section>
            <h1>Welcome, {user.firstName}</h1>
            <p>Roles: {user.roles.join(", ")}</p>

            {user.roles.includes("LEARNER") && (
                <>
                    <LearnerCompletionSummary summary={getPreviewCompletionSummary(user.id)} />
                    <p>Completion summary uses sample data.</p>
                </>
            )}
        </section>
    );
}
