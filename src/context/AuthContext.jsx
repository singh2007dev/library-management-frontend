import { useState } from "react";
import { AuthContext } from "./AuthContext.js";

export function AuthProvider({ children }) {

    const [user, setUser] = useState(() => {
    const data = localStorage.getItem("user");

    if (!data || data === "undefined") {
        return null;
    }

    return JSON.parse(data);
});

    const login = (userData) => {
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("user")
        localStorage.removeItem("token");
    };

    return (
        <AuthContext.Provider value={{user,login,logout}}>
            {children}
        </AuthContext.Provider>
    );
}
