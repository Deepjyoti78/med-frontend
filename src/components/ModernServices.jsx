import React from 'react';
import { FaStethoscope, FaHeartbeat, FaPills, FaUserMd, FaAmbulance, FaMicroscope, FaTooth, FaEye, FaUtensils, FaShieldAlt, FaLeaf, FaMapMarkerAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const ModernServices = () => {
    const navigate = useNavigate();

    const services = [
        {
            id: 1,
            title: "Medicine & Pathology",
            description: "20+ Doctors are available under this department who serve",
            icon: <FaStethoscope />,
            color: "blue",
            link: "/product"
        },
        {
            id: 2,
            title: "Cosmetology",
            description: "15+ Specialists available for cosmetic treatments",
            icon: <FaHeartbeat />,
            color: "pink",
            link: "/product"
        },
        {
            id: 3,
            title: "Neurology",
            description: "12+ Neurologists ready to help with brain health",
            icon: <FaMicroscope />,
            color: "purple",
            link: "/product"
        },
        {
            id: 4,
            title: "Orthopedic",
            description: "18+ Orthopedic specialists for bone and joint care",
            icon: <FaShieldAlt />,
            color: "green",
            link: "/product"
        },
        {
            id: 5,
            title: "Surgery",
            description: "25+ Surgeons available for various procedures",
            icon: <FaUserMd />,
            color: "red",
            link: "/product"
        },
        {
            id: 6,
            title: "Dental Care",
            description: "22+ Dentists providing comprehensive oral care",
            icon: <FaTooth />,
            color: "teal",
            link: "/product"
        },
        {
            id: 7,
            title: "Ophthalmology",
            description: "16+ Eye specialists for vision care",
            icon: <FaEye />,
            color: "indigo",
            link: "/product"
        },
        {
            id: 8,
            title: "Food & Nutrition",
            description: "10+ Nutritionists for dietary guidance",
            icon: <FaUtensils />,
            color: "orange",
            link: "/product"
        }
    ];

    const quickActions = [
        {
            id: 1,
            title: "Find Around Me",
            description: "Find healthcare services near your location",
            icon: <FaMapMarkerAlt />,
            color: "light-pink",
            action: "Find Services"
        },
        {
            id: 2,
            title: "Book Appointment",
            description: "Schedule your medical appointments easily",
            icon: <FaUserMd />,
            color: "light-blue",
            action: "Book Now"
        },
        {
            id: 3,
            title: "Emergency Care",
            description: "24/7 emergency medical assistance",
            icon: <FaAmbulance />,
            color: "light-teal",
            action: "Get Help"
        },
        {
            id: 4,
            title: "Natural Remedies",
            description: "Explore natural and herbal treatments",
            icon: <FaLeaf />,
            color: "light-green",
            action: "Explore"
        }
    ];

    return (
        <div className="modern-services-section">
            <div className="container">
                {/* Services Section */}
                <div className="services-container">
                    <div className="section-header">
                        <span className="section-subtitle">OUR SERVICES</span>
                        <h2 className="section-title">We Serve In Different Areas For Our Patients</h2>
                    </div>

                    <div className="services-grid">
                        {services.map((service) => (
                            <div 
                                key={service.id} 
                                className={`service-card ${service.color}`}
                                onClick={() => navigate(service.link)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        navigate(service.link);
                                    }
                                }}
                                aria-label={`Go to ${service.title} services`}
                            >
                                <div className="service-icon">
                                    {service.icon}
                                </div>
                                <h3 className="service-title">{service.title}</h3>
                                <p className="service-description">{service.description}</p>
                                <div className="service-link">
                                    Read More
                                    <span className="arrow">→</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Actions Section */}
                <div className="quick-actions-container">
                    <div className="section-header">
                        <span className="section-subtitle">QUICK ACCESS</span>
                        <h2 className="section-title">Quick Healthcare Services</h2>
                        <p className="section-description">
                            Access essential healthcare services with just one click
                        </p>
                    </div>

                    <div className="quick-actions-grid">
                        {quickActions.map((action) => (
                            <div 
                                key={action.id} 
                                className={`quick-action-card ${action.color}`}
                                onClick={() => navigate('/product')}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        navigate('/product');
                                    }
                                }}
                                aria-label={`Go to ${action.title}`}
                            >
                                <div className="action-icon">
                                    {action.icon}
                                </div>
                                <h3 className="action-title">{action.title}</h3>
                                <p className="action-description">{action.description}</p>
                                <button className="action-button">
                                    {action.action}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ModernServices;
