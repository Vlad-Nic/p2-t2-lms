import { render } from "@testing-library/react";
import { useAuth } from "../auth/AuthContext.jsx";

test("useAuth outside AuthProvider throws a clear error", () => {
    function Broken() {
        useAuth();
        return null;
    }
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Broken />)).toThrow("useAuth must be used inside <AuthProvider>");
    spy.mockRestore();
});
