// React & Router Utilities
import React, {useState} from "react";
import {useNavigate} from "react-router-dom";

// Components
import Loading from "../../components/Loading/Loading.jsx";

// Files
import "./Login.css";
import Contact from "../../assets/icons/contact.png";
import Hide from "../../assets/icons/hide.png";
import Show from "../../assets/icons/show.png";

// UI
function Login() {
    const [show, setShow] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showLoader, setShowLoader] = useState(false);
    const [input1, setInput1] = useState("");
    const [input2, setInput2] = useState("");

    function toggleShow() {
        setShow(prev => !prev);
    };

    const navigate = useNavigate();

    function goToWelcome() {
        navigate("/welcome", {replace: true});
    };

    function goToForgotPassword() {
        navigate("/forgotpassword");
    };

    // Loading Screen
    async function handleLogin(e) {
        e.preventDefault();
        setLoading(true);

        // Simulate API call
        await new Promise(res => setTimeout(res, 1500));

        // Show the loading screen with animation after 1500s
        setShowLoader(true);
    };

    function handleAnimationEnd() {
        navigate("/saas", {replace: true});
    };

    function handleInput1(e) {
        setInput1(e.target.value);
    };

    function handleInput2(e) {
        setInput2(e.target.value);
    };

    if (loading && showLoader) {
        return (
            <Loading
                title= {
                    <>
                        Preparing Your Launch<br/>Command Center
                    </>
                }

                onFinish={handleAnimationEnd}
            />
        );
    };

    return(
        <section className="login">

            <form className="login-container" onSubmit={handleLogin}>
                <span className="glow glow-a"/>
                <h1>Log In</h1>

                <div className="login-container-end">
                    <div className="login-form-control">
                        <p>Email</p>
                        <div className="input-wrapper">
                            <input onInput={handleInput1} type="text" placeholder="Enter email"/>
                            <img className="input-icon" src={Contact}/>
                        </div>
                    </div>

                    <div className="login-form-control">
                        <p>Password</p>
                        <div className="input-wrapper">
                            <input onInput={handleInput2} type={show ? "text" : "password"} placeholder="Enter password"/>
                            <img className="input-icon" src={show ? `${Show}` : `${Hide}`} onClick={toggleShow}/>
                        </div>
                    </div>

                    <div className="login-form-options">
                        <a onClick={goToForgotPassword}>Forgot Password</a>
                        <a onClick={goToWelcome}>Back To Welcome</a>
                    </div>

                    <button type="submit" className={input1 === "" || input2 === "" ? "disabled" : ""}>Log In</button>
                </div>
            </form>

        </section>
    );
};

export default React.memo(Login);