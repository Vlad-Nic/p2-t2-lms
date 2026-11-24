import { createContext, useContext, useMemo, useState } from "react";
import { loadSession, clearSession } from "../services/session.js";

const AuthContext = createContext(null);

// Holds the logged-in user for the whole app. Any component can read it with useAuth().
export function AuthProvider({ authApi, children }) {
    const [user, setUser] = useState(() => loadSession()?.user ?? null);

    const value = useMemo(
        () => ({
            authApi,
            user,
            signIn: (loggedInUser) => setUser(loggedInUser),
            signOut: () => {
                clearSession();
                setUser(null);
            },
        }),
        [authApi, user],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used inside <AuthProvider>");
    }
    return context;
}
