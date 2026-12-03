import { NavLink } from "react-router-dom";
import Button from "../atoms/Button.jsx";
import { NAV_ITEMS } from "../../config/navigation.js";
import { hasAnyRole } from "../../features/identity/auth/roles.js";

// Organism: shows only the links the user's roles allow, the user's name, any extra
// actions passed in (e.g. the notification bell), and Log out.
export default function NavBar({ user, onLogout, actions }) {
    const items = NAV_ITEMS.filter((item) => hasAnyRole(user, item.roles));
    return (
        <nav aria-label="Main" style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
            <strong>LMS</strong>
            <ul style={{ display: "flex", gap: "1rem", listStyle: "none", margin: 0, padding: 0 }}>
                {items.map((item) => (
                    <li key={item.to}>
                        <NavLink to={item.to}>{item.label}</NavLink>
                    </li>
                ))}
            </ul>
            <span style={{ marginLeft: "auto" }}>
                {user.firstName} ({user.roles.join(", ")})
            </span>
            {actions}
            <Button onClick={onLogout}>Log out</Button>
        </nav>
    );
}
