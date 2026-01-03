// React & Router Utilities
import React from "react";

// Files
import "./Searchbar.css";
import SearchbarSearch from "../../assets/icons/searchbar-search.png";
import SearchbarNotifications from "../../assets/icons/searchbar-notifications.png";
import SearchbarAvatar from "../../assets/icons/searchbar-avatar.png";

// UI
function Searchbar({searchValue, onInputted}) {
    return(
        <section className="searchbar">

            <div className="searchbar-start">
                <img src={SearchbarSearch} title="Search" alt="Search"/>

                <input className="search" type="search" placeholder="Launch Pilot" value={searchValue} onInput={onInputted}/>
            </div>

            <div className="searchbar-end">
                <div>
                    <img src={SearchbarNotifications} title="Notifications" alt="Notifications"/>
                </div>

                <div>
                    <img src={SearchbarNotifications} title="Notifications" alt="Notifications"/>
                </div>

                <div>
                    <img src={SearchbarAvatar} title="Avatar" alt="Avatar"/>
                </div>
            </div>

        </section>
    );
};

export default Searchbar;