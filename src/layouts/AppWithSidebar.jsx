// React & Router Utilities
import React from "react";
import { Outlet } from "react-router-dom";

// Components
import Sidebar from "../components/Sidebar/Sidebar.jsx";

// Files
import "./AppWithSidebar.css";

// UI
function AppWithSidebar() {
    return (
        <section className="app-with-sidebar">

            <Sidebar/>
            <Outlet/>

        </section>
    );
};

export default AppWithSidebar;