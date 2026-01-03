// React & Router Utilities
import React, {useState} from "react";

// Files
import "./ForgotPassword.css";
import Contact from "../../assets/icons/contact.png";

// UI
function ForgotPassword() {
    const [input, setInput] = useState("");

    function handleInput(e) {
        setInput(e.target.value);
    };

    return(
        <section className="forgot-password">

            <form className="forgot-password-container">
                <span className="glow glow-a"/>
                <h1>Forgot Password</h1>

                <div className="forgot-password-container-end">
                    <div className="forgot-password-form-control">
                        <p>Email</p>
                        <div className="input-wrapper">
                            <input onInput={handleInput} type="text" placeholder="Enter email"/>
                            <img className="input-icon" src={Contact}/>
                        </div>
                    </div>

                    <p>Input Your Email To Receive A Reset Link To Change Your Password.</p>

                    <button className={input === "" ? "disabled" : ""} type="button">Send Reset Link</button>
                </div>
            </form>

        </section>
    );
};

export default React.memo(ForgotPassword);