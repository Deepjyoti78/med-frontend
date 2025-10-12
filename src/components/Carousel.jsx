import React, { useEffect } from 'react';
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { FaArrowRight } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { useApiData } from '../context/Datacontext.jsx'; // <<< ONLY THIS LINE IS NEEDED

function Carousel() {
    const { carouselData, fetchCarouselData } = useApiData();
    const navigate = useNavigate();

    useEffect(() => {
        // Ensure fetchCarouselData exists before calling it
        if (fetchCarouselData) {
            fetchCarouselData();
        }
    }, [fetchCarouselData]); // Add dependency to avoid re-running unnecessarily

    var settings = {
        dots: true,
        infinite: true,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: false,
        autoplaySpeed: 2000,
    };
    
    return (
        <div className='caroselData w-100'>
            <Slider {...settings}>
                <div className='HeroSectionStart'>
                    <div className='caroselDataSlide'>
                        <div className='BackcaroselDataSlide'>
                            <span>HEALTHCARE</span>
                        </div>
                        <div className='SliderTxt'>
                            <div className='row align-items-center'>
                                <div className='col-lg-6 TxtSection'>
                                    <div>
                                        <h1 className='hero-title'>Healthcare</h1>
                                        <div className='feature-highlights'>
                                            <div className='highlight-item'>
                                                <div className='highlight-icon pink'>
                                                    <i className="fas fa-heartbeat"></i>
                                                </div>
                                                <span>Reduce HbA1c</span>
                                            </div>
                                            <div className='highlight-item'>
                                                <div className='highlight-icon green'>
                                                    <i className="fas fa-pills"></i>
                                                </div>
                                                <span>No More Medications</span>
                                            </div>
                                        </div>
                                        <p className='hero-description'>Your trusted healthcare partner, delivering quality medicines and lab services right to your doorstep with care and convenience.</p>
                                        <div className='ReuseBtn' onClick={() => navigate("/product")}>
                                            <button className='btn btn-primary'>Book Consultation</button>
                                            <span className='btn-arrow'><FaArrowRight /></span>
                                        </div>
                                    </div>
                                </div>
                                <div className='col-lg-6'>
                                    <div className='imgSEction'>
                                        <img src="/Img/bannerimg.png" alt="Healthcare Banner" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Slider>
        </div>
    );
}

export default Carousel;