 import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <header className="atelier-navbar">

            <Link to="/dashboard" className="brand-section">

                <div className="brand-icon">S.</div>

                <div className="brand-text">
                    <h2>Study Planner</h2>
                </div>

            </Link>

            <div className="navbar-right">

                <div className="user-profile">
                    <div className="user-avatar">
                        {(user.name || "S").charAt(0).toUpperCase()}
                    </div>

                    <span>{user.name || "Student"}</span>
                </div>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Sign Out ↗
                </button>

            </div>

        </header>
    );
}

export default Navbar;