import React, { useState, useRef, useEffect } from 'react';
import { FaSearch, FaChevronDown, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const ModernHero = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const searchRef = useRef(null);
    const suggestionsRef = useRef(null);

    // Mock search suggestions - you can replace with real API data
    const searchSuggestions = [
        'Paracetamol 500mg Tablet',
        'Amoxicillin 250mg Capsule',
        'Metformin 500mg Tablet',
        'Omeprazole 20mg Capsule',
        'Atorvastatin 20mg Tablet',
        'Losartan 50mg Tablet',
        'Metoprolol 25mg Tablet',
        'Amlodipine 5mg Tablet',
        'Vitamin D3 1000 IU',
        'Multivitamin Tablets',
        'Diabetes Management',
        'Blood Pressure Monitor',
        'Digital Thermometer',
        'First Aid Kit',
        'Health Checkup Package'
    ];

    // Filter suggestions based on search query
    const filteredSuggestions = searchSuggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Handle search input change
    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setShowSuggestions(true);
        setSelectedIndex(-1);
    };

    // Handle search input focus
    const handleSearchFocus = () => {
        setShowSuggestions(true);
    };

    // Handle search input blur
    const handleSearchBlur = (e) => {
        // Delay hiding suggestions to allow click on suggestion
        setTimeout(() => {
            if (!suggestionsRef.current?.contains(e.relatedTarget)) {
                setShowSuggestions(false);
                setSelectedIndex(-1);
            }
        }, 200);
    };

    // Handle keyboard navigation
    const handleKeyDown = (e) => {
        if (!showSuggestions) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex(prev => 
                    prev < filteredSuggestions.length - 1 ? prev + 1 : prev
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
                break;
            case 'Enter':
                e.preventDefault();
                if (selectedIndex >= 0 && filteredSuggestions[selectedIndex]) {
                    handleSuggestionClick(filteredSuggestions[selectedIndex]);
                } else {
                    handleSearch();
                }
                break;
            case 'Escape':
                setShowSuggestions(false);
                setSelectedIndex(-1);
                break;
        }
    };

    // Handle suggestion click
    const handleSuggestionClick = (suggestion) => {
        setSearchQuery(suggestion);
        setShowSuggestions(false);
        setSelectedIndex(-1);
        // Navigate to search results or perform search
        navigate(`/product?search=${encodeURIComponent(suggestion)}`);
    };

    // Handle search button click
    const handleSearch = () => {
        if (searchQuery.trim()) {
            navigate(`/product?search=${encodeURIComponent(searchQuery)}`);
        }
    };

    // Close suggestions when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSuggestions(false);
                setSelectedIndex(-1);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);
    return (
        <section className="modern-hero">
            {/* Medical Background Graphics */}
            <div className="hero-background-graphics">
                <div className="medical-icon medical-pills">💊</div>
                <div className="medical-icon medical-stethoscope">🩺</div>
                <div className="medical-icon medical-heart">❤️</div>
                <div className="medical-icon medical-shield">🛡️</div>
                <div className="medical-icon medical-cross">➕</div>
                <div className="medical-icon medical-thermometer">🌡️</div>
                <div className="medical-icon medical-syringe">💉</div>
                <div className="medical-icon medical-pulse">📈</div>
                <div className="hero-dot hero-dot-1"></div>
                <div className="hero-dot hero-dot-2"></div>
                <div className="hero-dot hero-dot-3"></div>
            </div>

            <div className="container">
                <div className="hero-content">
                    <div className="hero-text">
                        <div className="hero-badge">
                            <span>🏥 Trusted Healthcare Platform</span>
                        </div>
                        <h1 className="hero-title">Healthy Tablets and Medicine</h1>
                        <p className="hero-subtitle">Find the right medicine for your health needs with our comprehensive healthcare solutions</p>
                        
                        <div className="search-container">
                            <div className="search-bar" ref={searchRef}>
                                <div className="category-dropdown">
                                    <span>All category</span>
                                    <FaChevronDown />
                                </div>
                                <input 
                                    type="text" 
                                    placeholder="Search for medicine, doctor, or symptoms..."
                                    className="search-input"
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    onFocus={handleSearchFocus}
                                    onBlur={handleSearchBlur}
                                    onKeyDown={handleKeyDown}
                                />
                                <button className="search-btn" onClick={handleSearch}>
                                    <FaSearch />
                                </button>
                                
                                {/* Search Suggestions Dropdown */}
                                {showSuggestions && filteredSuggestions.length > 0 && (
                                    <div className="search-suggestions" ref={suggestionsRef}>
                                        {filteredSuggestions.map((suggestion, index) => (
                                            <div
                                                key={index}
                                                className={`suggestion-item ${index === selectedIndex ? 'selected' : ''}`}
                                                onClick={() => handleSuggestionClick(suggestion)}
                                                onMouseEnter={() => setSelectedIndex(index)}
                                            >
                                                <FaSearch className="suggestion-icon" />
                                                <span className="suggestion-text">{suggestion}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="hero-actions">
                            <button 
                                className="btn-secondary"
                                onClick={() => navigate('/test-services')}
                            >
                                <span>Book Now</span>
                            </button>
                            <button 
                                className="btn-primary"
                                onClick={() => navigate('/product')}
                            >
                                <span>Find Medicine</span>
                                <div className="btn-icon">🔍</div>
                            </button>
                        </div>

                        <div className="hero-stats">
                            <div className="stat-item">
                                <span className="stat-number">500K+</span>
                                <span className="stat-label">Happy Customers</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-number">50K+</span>
                                <span className="stat-label">Medicines</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-number">24/7</span>
                                <span className="stat-label">Support</span>
                            </div>
                        </div>
                    </div>

                    <div className="hero-images">
                        <div className="doctor-card">
                            <div className="card-decorations">
                                <div className="decoration-circle decoration-1"></div>
                                <div className="decoration-circle decoration-2"></div>
                                <div className="decoration-square decoration-3"></div>
                            </div>
                            <div className="card-content">
                                <div className="card-text-top-left">900k+ Join our happy customer</div>
                                <div className="card-text-top-right">40% off Free shipping</div>
                                <div className="doctor-image">
                                    <img src="/Img/bannerimg.png" alt="Doctor" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ModernHero;
