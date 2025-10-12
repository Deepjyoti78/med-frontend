import React from 'react';
import { FaFacebookF, FaTwitter, FaInstagram, FaPinterestP, FaYoutube } from 'react-icons/fa';

const TopBar = () => {
    return (
        <div className="top-bar">
            <div className="container">
                <div className="row align-items-center">
                    <div className="col-md-6">
                        <div className="contact-info">
                            <span className="email">
                                <i className="fas fa-envelope"></i>
                                info@lathiyasolutions.com
                            </span>
                            <span className="phone">
                                <i className="fas fa-phone"></i>
                                (+91) 78785 35701
                            </span>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="social-links">
                            <a href="#" className="social-link">
                                <FaFacebookF />
                            </a>
                            <a href="#" className="social-link">
                                <FaTwitter />
                            </a>
                            <a href="#" className="social-link">
                                <FaInstagram />
                            </a>
                            <a href="#" className="social-link">
                                <FaPinterestP />
                            </a>
                            <a href="#" className="social-link">
                                <FaYoutube />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TopBar;
