// React & Router Utilities
import {Routes, Route} from "react-router-dom";
import {Suspense, lazy} from "react";
import './App.css';

// Files
import AppWithSidebar from "./layouts/AppWithSidebar.jsx";
import Logo from "../public/favicons/favicon-32.png";

// Pages
const Redirect = lazy(() => import("./pages/Redirect/Redirect.jsx"));
const Intro = lazy(() => import("./pages/Intro/Intro.jsx"));
const Welcome = lazy(() => import("./pages/Welcome/Welcome.jsx"));
const Login = lazy(() => import("./pages/Login/Login.jsx"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword/ForgotPassword.jsx"));
const CreateAccount = lazy(() => import("./pages/CreateAccount/CreateAccount.jsx"));
const Saas = lazy(() => import("./pages/Saas/Saas.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard/Dashboard.jsx"));
const Projects = lazy(() => import("./pages/Projects/Projects.jsx"));
const Team = lazy(() => import("./pages/Team/Team.jsx"));
const Calendar = lazy(() => import("./pages/Calendar/Calendar.jsx"));
const Reports = lazy(() => import("./pages/Reports/Reports.jsx"));
const Settings = lazy(() => import("./pages/Settings/Settings.jsx"));

const Loader = () => (
  <div className="logoWrapper">
    <img src={Logo} alt="Favicon" />
  </div>
);

function App() {
  return (
      <main>
          <Routes>
            {/* Public Pages */}
            <Route
              path="/" 
              element={
                <Suspense fallback={<Loader/>}>
                  <Redirect/>
                </Suspense>}
            />

            <Route 
              path="/intro" 
              element={
                <Suspense fallback={<Loader/>}>
                  <Intro/>
                </Suspense>}
            />

            <Route 
              path="/welcome"
              element={
                <Suspense fallback={<Loader/>}>
                  <Welcome/>
                </Suspense>}
            />

            <Route 
              path="/login" 
              element={
                <Suspense fallback={<Loader/>}>
                  <Login/>
                </Suspense>}
            />

            <Route 
              path="/forgotpassword"
              element={
                <Suspense fallback={<Loader/>}>
                  <ForgotPassword/>
                </Suspense>}
            />

            <Route 
              path="/createaccount" 
              element={
                <Suspense fallback={<Loader/>}>
                  <CreateAccount/>
                </Suspense>}
            />

            {/* Sidebar Layout */}
            <Route element={<AppWithSidebar/>}>
              <Route 
                path="/saas" 
                element={<Saas/>}
              />

              <Route 
                path="/dashboard" 
                element={<Dashboard/>}
              />

              <Route 
                path="/projects" 
                element={<Projects/>}
              />

              <Route 
                path="/team" 
                element={<Team/>}
              />

              <Route 
                path="/calendar" 
                element={<Calendar/>}
              />

              <Route 
                path="/reports" 
                element={<Reports/>}
              />

              <Route 
                path="/settings" 
                element={<Settings/>}
              />
            </Route>
          </Routes>
      </main>
  );
};

export default App;
