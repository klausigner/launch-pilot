// React & Router Utilities
import React from 'react';

// Files
import "./Loading.css";
import Rocket from "../../assets/icons/rocket.png";
import Ellipse from "../../assets/icons/ellipse.png";

// UI
function Loading({title, onFinish}) {
    return (
        <section className='loading'>

            <span className="glow-l glow-l-a"/>

            <img src={Ellipse} title="Background Ellipse" alt="Background Ellipse"/>

            <div className='loading-container'>
                <h1>{title}</h1>

                <div className='loading-bar-container'>
                    <div className='loading-bar' onAnimationEnd={onFinish}></div>
                </div>

                <img src={Rocket} title="Foreground Rocket" alt="Foreground Rocket"/>
            </div>

        </section>
    );
};

export default Loading;