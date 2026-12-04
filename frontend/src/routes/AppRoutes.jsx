import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../features/identity/auth/AuthContext.jsx";
import ProtectedRoute from "../features/identity/auth/ProtectedRoute.jsx";
import { homePathFor } from "../features/identity/auth/roles.js";
import LoginRoute from "../features/identity/pages/LoginRoute.jsx";
import RegisterRoute from "../features/identity/pages/RegisterRoute.jsx";
import AppLayout from "../components/templates/AppLayout.jsx";
import DashboardPage from "../pages/DashboardPage.jsx";
import PlaceholderPage from "../pages/PlaceholderPage.jsx";
import ForbiddenPage from "../pages/ForbiddenPage.jsx";
import NotFoundPage from "../pages/NotFoundPage.jsx";
import AdminDashboardPage from "../features/reporting/pages/AdminDashboardPage.jsx";
import CourseReviewsRoute from "../features/reviews/pages/CourseReviewsRoute.jsx";
import ReviewModerationPage from "../features/reviews/pages/ReviewModerationPage.jsx";
import { previewSummary } from "../features/reporting/mocks/previewSummary.js";
import { rolesFor } from "../config/navigation.js";

function HomeRedirect() {
    const { user } = useAuth();
    return <Navigate to={user ? homePathFor(user) : "/login"} replace />;
}

// All app routes in one place. Modules: replace a PlaceholderPage with your page
// and keep the roles in src/config/navigation.js up to date.
export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<LoginRoute />} />
            <Route path="/register" element={<RegisterRoute />} />
            <Route path="/forbidden" element={<ForbiddenPage />} />

            <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    {/* M2: replace with CourseCatalogPage */}
                    <Route path="/courses" element={<PlaceholderPage title="Course catalogue" owner="M2" />} />
                    {/* M5: reviews and rating for one course */}
                    <Route path="/courses/:courseId/reviews" element={<CourseReviewsRoute />} />

                    <Route element={<ProtectedRoute allowedRoles={rolesFor("/trainer")} />}>
                        <Route path="/trainer" element={<PlaceholderPage title="Trainer workspace" owner="M2/M3/M4" />} />
                    </Route>
                    <Route element={<ProtectedRoute allowedRoles={rolesFor("/admin")} />}>
                        {/* M6: admin dashboard (sample data until the reporting API exists) */}
                        <Route path="/admin" element={<AdminDashboardPage summary={previewSummary} />} />
                    </Route>
                    <Route element={<ProtectedRoute allowedRoles={rolesFor("/admin/reviews")} />}>
                        {/* M5: approve or hide submitted reviews */}
                        <Route path="/admin/reviews" element={<ReviewModerationPage />} />
                    </Route>
                </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}
