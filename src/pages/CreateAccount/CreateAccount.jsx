// React & Router Utilities
import React, {useState} from "react";
import {useNavigate} from "react-router-dom";

// Files
import "./CreateAccount.css";
import Contact from "../../assets/icons/contact.png";
import Hide from "../../assets/icons/hide.png";
import Show from "../../assets/icons/show.png";
import Checked from "../../assets/icons/checked.png";
import Unchecked from "../../assets/icons/unchecked.png";

// UI
function CreateAccount() {
    const [show, setShow] = useState(false);
    const [checked, setChecked] = useState(false);
    const [input1, setInput1] = useState("");
    const [input2, setInput2] = useState("");
    const [input3, setInput3] = useState("");

    function toggleShow() {
        setShow(prev => !prev);
    };

    function toggleChecked() {
        setChecked(prev => !prev);
    };

    const navigate = useNavigate();

    function handleInput1(e) {
        setInput1(e.target.value);
    };

    function handleInput2(e) {
        setInput2(e.target.value);
    };

    function handleInput3(e) {
        setInput3(e.target.value);
    };

    return(
        <section className="create-account">

            <form className="create-account-container">
                <span className="glow glow-a"/>
                <h1>Create Account</h1>

                <div className="create-account-container-end">
                    <div className="create-account-form-control">
                        <p>Email</p>
                        <div className="input-wrapper">
                            <input onInput={handleInput1} type="text" placeholder="Enter email"/>
                            <img className="input-icon" src={Contact}/>
                        </div>
                    </div>

                    <div className="create-account-form-control">
                        <p>Password</p>
                        <div className="input-wrapper">
                            <input onInput={handleInput2} type={show ? "text" : "password"} placeholder="Email password"/>
                            <img className="input-icon" src={show ? `${Show}` : `${Hide}`} onClick={toggleShow}/>
                        </div>
                    </div>

                    <div className="create-account-form-control">
                        <p>Confirm Password</p>
                        <div className="input-wrapper">
                            <input onInput={handleInput3} type={show ? "text" : "password"} placeholder="Enter password again"/>
                            <img className="input-icon" src={show ? `${Show}` : `${Hide}`} onClick={toggleShow}/>
                        </div>
                    </div>

                    <div className="create-account-form-options">
                        <img src={checked ? `${Checked}` : `${Unchecked}`} onClick={toggleChecked}/>
                        <p>Remember Me</p>
                    </div>

                    <button className={input1 === "" || input2 === "" || input3 === "" ? "disabled" : ""} type="button">Create Account</button>
                </div>
            </form>

        </section>
    );
};

export default React.memo(CreateAccount);