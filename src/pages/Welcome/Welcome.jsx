// React & Router Utilities
import React from "react";
import { useNavigate } from "react-router-dom";

// Files
import "./Welcome.css";

// UI
function Welcome() {
    const navigate = useNavigate();

    function goToLogin() {
        navigate("/login");
    };

    function goToCreateAccount() {
        navigate("/createaccount");
    };

    return(
        <section className="welcome">

            <div className="welcome-container">
                <h1>Launch Pilot</h1>

                <div className="welcome-container-middle">
                    <h2>The End-To-End Ai<br/>Launch System</h2>
                    <div className="welcome-container-buttons">
                        <button type="button">Continue With Google</button>
                        <button type="button" onClick={goToCreateAccount}>Or Use Email</button>
                    </div>
                </div>

                <div className="welcome-container-end">
                    <p>Already Have An Account?</p>
                    <a onClick={goToLogin}>Log In</a>
                </div>
            </div>

        </section>
    );
};

export default React.memo(Welcome);