// React & Router Utilities
import React from "react";
import {useState, useEffect} from "react";
import {useNavigate} from "react-router-dom";

// Files
import "./Intro.css";
import Logo1 from "../../assets/logos/logo-1.png";
import Logo2 from "../../assets/logos/logo-2.png";

function Intro() {
    // Logic
    const [step, setStep] = useState(0);

    useEffect(function() {
        if (step >= 1) return;

        const timer = setTimeout(function() {
            setStep(prev => prev + 1);
        }, 2500);

        return () => clearTimeout(timer);
    }, [step]);

    function increaseStep() {
        setStep(prev => prev + 1);
    };
    
    const navigate = useNavigate();

    function finishIntro() {
        localStorage.setItem("onboardingDone", "true");
        navigate("/welcome", {replace: true});
    };

    // UI
    return (
        <section className={`intro intro-${step}`}>

            <span className="glow glow-a"/>
            <span className="glow glow-b"/>
            <span className="glow glow-c"/>

            {step === 0 && (
                <div>
                    <img className="introLogo" src={Logo2} alt="Logo" title="Logo"/>
                </div>
            )}

            {step === 1 && (
                <div className="step step-1">
                    <img src={Logo1} alt="Logo" title="Logo"/>
                    <h1>Launch Your Product<br/>Without Chaos</h1>
                    <h2>Launch Pilot Is An end-to-end Launch System That Plans, Executes, And Tracks Your Product Launch Using AI.</h2>

                    <ul>
                        <li>AI-Generated 30-60 Day Launch Plan</li>
                        <li>Tasks, Timelines, And Team Collaboration In One Place</li>
                        <li>Content, Publishing, And Analytics Built For Launch</li>
                    </ul>

                    <button className="intro-btn" type="button" onClick={increaseStep}>Next</button>
                </div>
            )}

            {step === 2 && (
                <div className="step step-2">
                    <img src={Logo1} alt="Logo" title="Logo"/>
                    <h1>Create An Account To Start Your First Launch</h1>
                    <h2>Sign Up, To Generate Your Launch Plan, Assign Tasks And Track Performances From Day One.</h2>

                    <button className="intro-btn" type="button" onClick={finishIntro}>Get Started</button>
                </div>
            )}

        </section>
    );
};

export default React.memo(Intro);