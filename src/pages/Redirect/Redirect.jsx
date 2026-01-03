// React & Router Utilities
import {Navigate} from "react-router-dom";
import React from "react";

// Redirector
function Redirect() {
    const hasSeenIntro = localStorage.getItem("onboardingDone");

    if (!hasSeenIntro) {
        return <Navigate to="/intro" replace/>;
    }

    return <Navigate to="/login" replace/>;
};

export default React.memo(Redirect);