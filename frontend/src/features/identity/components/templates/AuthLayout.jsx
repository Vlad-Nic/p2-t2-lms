// Template: centred card layout for the login and register screens.
export default function AuthLayout({ title, children, footer }) {
    return (
        <main className="auth-layout" style={{ maxWidth: 420, margin: "3rem auto", fontFamily: "sans-serif" }}>
            <h1>{title}</h1>
            {children}
            {footer && <div className="auth-layout__footer">{footer}</div>}
        </main>
    );
}
