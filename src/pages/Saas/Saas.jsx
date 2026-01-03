// React & Router Utilities
import React from "react";

// Files
import "./Saas.css";
import Searchbar  from "../../components/Searchbar/Searchbar.jsx";
import SaasDropdown from "../../assets/icons/saas-dropdown.png";
import SaasPlus from "../../assets/icons/saas-plus.png";

// UI
function Saas() {
    return(
        <section className="saas">

            <Searchbar/>

            <div className="saas-container">
                <div className="saas-start">
                    <div>
                        <p>Overview</p>
                        <p>Projects</p>
                        <div>
                            <p>Dashboard</p>
                            <img src={SaasDropdown}/>
                        </div>
                    </div>

                    <div>
                        <button type="button">Import</button>
                        <button type="button">Learn More</button>
                    </div>
                </div>

                <div className="saas-tab">
                    <div className="saas-tab1"></div>
                    <div></div>
                    <div></div>
                </div>

                <div className="saas-middle">
                    <p>Create Your First Launch.</p>
                    <button type="button">
                        <img src={SaasPlus}/>
                        <p>New Launch</p>
                    </button>
                </div>

                <div className="saas-end">
                    <div>
                        <p>Projects</p>
                        <div>
                            <p>No Projects Yet</p>
                            <p>No Team Members Added</p>
                        </div>
                    </div>

                    <div>
                        <p>Team</p>
                        <div>
                            <p>No Projects Yet</p>
                            <p>No Team Members Added</p>
                        </div>
                    </div>

                    <div>
                        <p>Calendar</p>
                        <div>
                            <p>No Projects Yet</p>
                            <p>No Team Members Added</p>
                        </div>
                    </div>
                </div>
            </div>

        </section>
    );
};

export default React.memo(Saas);