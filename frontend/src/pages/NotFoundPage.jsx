import { Link } from "react-router-dom";

// 404: no route matches the address.
export default function NotFoundPage() {
    return (
        <main style={{ fontFamily: "sans-serif", padding: "2rem" }}>
            <h1>404 - Page not found</h1>
            <Link to="/">Go to your home page</Link>
        </main>
    );
}
