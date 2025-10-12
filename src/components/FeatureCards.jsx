import React from 'react';

const FeatureCards = () => {
    const features = [
        {
            id: 1,
            title: "Medicine",
            description: "Lorem ipsum dolor sit amet, sed do eiusmod",
            icon: "💊",
            color: "red"
        },
        {
            id: 2,
            title: "Wellness",
            description: "Lorem ipsum dolor sit amet, sed do eiusmod",
            icon: "🌿",
            color: "green"
        },
        {
            id: 3,
            title: "Diagnostic",
            description: "Lorem ipsum dolor sit amet, sed do eiusmod",
            icon: "🛡️",
            color: "blue"
        },
        {
            id: 4,
            title: "Health Corner",
            description: "Lorem ipsum dolor sit amet, sed do eiusmod",
            icon: "⚙️",
            color: "orange"
        }
    ];

    return (
        <div className='feature-cards-section'>
            <div className='container'>
                <div className='section-header'>
                    <h3>Popular Categories</h3>
                    <p>Explore our wide range of healthcare services</p>
                </div>
                <div className='feature-cards-grid'>
                    {features.map((feature) => (
                        <div key={feature.id} className={`feature-card ${feature.color}`}>
                            <div className='card-icon-container'>
                                <div className='feature-icon'>{feature.icon}</div>
                            </div>
                            <div className='card-content'>
                                <h3 className='feature-title'>{feature.title}</h3>
                                <p className='feature-description'>{feature.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default FeatureCards;
