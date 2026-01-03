// React & Router Utilities
import React from 'react';
import {NavLink} from 'react-router-dom';

// Files
import "./Sidebar.css";
import SidebarLogo from "../../assets/icons/sidebar-logo.png";
import SidebarSaas from "../../assets/icons/sidebar-saas.png";
import SidebarDashboard from "../../assets/icons/sidebar-dashboard.png";
import SidebarProjects from "../../assets/icons/sidebar-projects.png";
import SidebarTeam from "../../assets/icons/sidebar-team.png";
import SidebarCalendar from "../../assets/icons/sidebar-calendar.png";
import SidebarReports from "../../assets/icons/sidebar-reports.png";
import SidebarSettings from "../../assets/icons/sidebar-settings.png";

// UI
function Sidebar() {
    return (
        <aside className='sidebar'>

            <img src={SidebarLogo} alt="Logo" title="Logo"/>

            <div className='sidebar-links'>
                <NavLink to="/saas" className="sidebar-link">
                    <img src={SidebarSaas} alt="Saas" title="Saas"/>
                    <p>Saas</p>
                </NavLink>

                <NavLink to="/dashboard" className="sidebar-link">
                    <img src={SidebarDashboard} alt="Dashboard" title="Dashboard"/>
                    <p>Dashboard</p>
                </NavLink>

                <NavLink to="/projects" className='sidebar-link'>
                    <img src={SidebarProjects} alt="Projects" title="Projects"/>
                    <p>Projects</p>
                </NavLink>

                <NavLink to="/team" className='sidebar-link'>
                    <img src={SidebarTeam} alt="Team" title="Team"/>
                    <p>Team</p>
                </NavLink>

                <NavLink to="/calendar" className='sidebar-link'>
                    <img src={SidebarCalendar} alt="Calendar" title="Calendar"/>
                    <p>Calendar</p>
                </NavLink>

                <NavLink to="/reports" className='sidebar-link'>
                    <img src={SidebarReports} alt="Reports" title="Reports"/>
                    <p>Reports</p>
                </NavLink>

                <NavLink to="/settings" className='sidebar-link'>
                    <img src={SidebarSettings} alt="Settings" title="Settings"/>
                    <p>Settings</p>
                </NavLink>
            </div>

        </aside>
    );
};

export default Sidebar;