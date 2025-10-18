import { useState, useEffect } from "react";
import { Nav, Tab, Row, Col, Card, Spinner } from "react-bootstrap";
import { FaArrowRight } from "react-icons/fa6";
import WishlistButton from './common/WishlistButton';
import { IoMdStar } from "react-icons/io";
import { Link } from "react-router-dom";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { useNavigate } from "react-router-dom";
import { useApiData } from '../context/Datacontext.jsx';
import { useWishlist } from '../context/Wishlistcontext';

const categories = [
    "Vitamins & Nutrition",
    "Gynecology",
    "Nephrology",
    "Orthopedics",
    "Pediatrics",
    "Gastroenterology",
    "Urology",
];

export default function TrendingProducts() {
    // All hooks must be at the top level
    const navigate = useNavigate();
    const { 
        featuredProducts, 
        fetchFeaturedProducts, 
        productCategories,
        loading,
        error 
    } = useApiData();
    const { toggleWishlist, wishListItem } = useWishlist();
    
    // Local state
    const [activeTab, setActiveTab] = useState(productCategories?.[0]?.name || "Vitamins & Nutrition");

    // Effect to fetch featured products
    useEffect(() => {
        fetchFeaturedProducts(8);
    }, [fetchFeaturedProducts]);

    // Effect to set active tab when categories are loaded
    useEffect(() => {
        if (productCategories && productCategories.length > 0) {
            setActiveTab(productCategories[0].name);
        }
    }, [productCategories]);


    // Removed duplicate hooks - they're already declared at the top level


    // Slider settings for mobile
    const sliderSettings = {
        dots: false,
        infinite: false,
        speed: 500,
        // slidesToShow: 2,
        slidesToScroll: 1,
        arrows: false,
        responsive: [
            {
                breakpoint: 576, // for small devices
                settings: {
                    slidesToShow: 1.2, // show 1 full card + part of next
                },
            },
        ],
    };


    // Slider settings for mobile tabs
    const mobileTabSettings = {
        dots: false,
        infinite: false,
        speed: 500,
        // slidesToShow: 2,
        variableWidth: true,
        slidesToScroll: 1,
        arrows: true,
        responsive: [
            {
                breakpoint: 576,
                settings: { slidesToShow: 2.5 },
            },
        ],
    };

    // Show loading state
    if (loading && featuredProducts.length === 0) {
        return (
            <div className="container TrendingProducts">
                <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" />
                    <p className="mt-3">Loading trending products...</p>
                </div>
            </div>
        );
    }

    // Show error state
    if (error && featuredProducts.length === 0) {
        return (
            <div className="container TrendingProducts">
                <div className="text-center py-5">
                    <p className="text-muted">Unable to load trending products. Please try again later.</p>
                </div>
            </div>
        );
    }

    // Use productCategories instead of hardcoded categories
    const displayCategories = productCategories.length > 0 ? productCategories : categories;

    // Fallback UI when no featured products are available
    if (!loading && (!featuredProducts || featuredProducts.length === 0)) {
        return (
            <div className="container TrendingProducts">
                <div className="text-center py-5">
                    <h4>No featured products right now</h4>
                    <p className="text-muted">We're having trouble loading featured items. You can browse all products instead.</p>
                    <Link to="/product" className="btn btn-primary mt-3">Browse products</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container TrendingProducts">
            {/* Header */}
            <div className="TrendingProductsHeader d-flex justify-content-between align-items-center mb-4">
                <h4>Your Personalized Trending Product!</h4>
                <Link to="/product">
                    See all products <span><FaArrowRight /></span>
                </Link>
            </div>

            {/* Tabs */}
            <div className="TrendingProductsList">
                <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
                    {/* Tab Nav */}
                    <div className="d-none d-md-block">
                        <Nav variant="pills" className="mb-5 TrendingProductsTab flex-wrap">
                            {displayCategories.map((cat) => {
                                const categoryName = typeof cat === 'string' ? cat : cat.name;
                                const categoryId = typeof cat === 'object' ? cat.id : null;
                                return (
                                    <Nav.Item key={categoryId || categoryName}>
                                        <Nav.Link
                                            className={`TrendingProductsCategory ${activeTab === categoryName ? "active" : ""}`}
                                            onClick={() => setActiveTab(categoryName)}
                                            eventKey={categoryName}
                                        >
                                            {categoryName}
                                        </Nav.Link>
                                    </Nav.Item>
                                );
                            })}
                        </Nav>
                    </div>


                    {/* Mobile Tabs Slider */}
                    <div className="MobileViewTab d-md-none mb-5">
                        <Slider {...mobileTabSettings}>
                            {displayCategories.map((cat) => {
                                const categoryName = typeof cat === 'string' ? cat : cat.name;
                                const categoryId = typeof cat === 'object' ? cat.id : null;
                                return (
                                    <div key={categoryId || categoryName} className={`px-1 MobileViewTabSelect ${activeTab === categoryName ? "active" : ""}`} >
                                        <Nav.Link
                                            eventKey={categoryName}
                                            onClick={() => setActiveTab(categoryName)}
                                        >
                                            {categoryName}
                                        </Nav.Link>
                                    </div>
                                );
                            })}
                        </Slider>
                    </div>

                    {/* Tab Content */}
                    <Tab.Content className="TrendingProductsList">
                        {/* Desktop Grid */}
                        {displayCategories.map((cat) => {
                            const categoryName = typeof cat === 'string' ? cat : cat.name;
                            const categoryProducts = featuredProducts.filter((item) => {
                                if (typeof cat === 'string') {
                                    return item.category === categoryName;
                                } else {
                                    return item.category?.name === categoryName || item.category === cat.id;
                                }
                            }).slice(0, 8);
                            
                            return (
                                <Tab.Pane key={typeof cat === 'string' ? cat : cat.id} eventKey={categoryName}>
                                    <Row className="d-none d-md-flex">
                                        {categoryProducts.map((item) => (
                                            <Col
                                                key={item.id}
                                                xs={12}
                                                sm={6}
                                                md={4}
                                                lg={3}
                                                className="mb-4 px-2"
                                                style={{ marginTop: "60px" }}
                                            >
                                                <Card className="TrendingProductsCard" onClick={() => navigate(`/product/${item.id}`)} style={{ cursor: "pointer" }}>
                                                    <div className="TrendingProductsCardImg">
                                                        <Card.Img variant="top" src={item.image_url || item.image || "/Img/productitem.png"} />
                                                    </div>
                                                    <Card.Body className="TrendingProductsCardContent">
                                                        <div className="CardContentHeading d-flex justify-content-between">
                                                            <div />
                                                            <div className="WishlistTag" onClick={(e) => { e.stopPropagation(); toggleWishlist(item); }}>
                                                                <WishlistButton item={item} />
                                                            </div>
                                                        </div>
                                                        <Card.Title className="CardContentTitle mb-0">
                                                            {item.name}
                                                        </Card.Title>
                                                    </Card.Body>
                                                </Card>
                                            </Col>
                                        ))}
                                </Row>

                                
                                <div className="d-md-none">
                                    <Slider {...sliderSettings}>
                                        {categoryProducts.map((item) => (
                                            <div key={item.id} className="px-2 pt-4" style={{ width: "300px" }}>
                                                <Card className="TrendingProductsCard" onClick={() => navigate(`/product/${item.id}`)} >
                                                    <div className="TrendingProductsCardImg">
                                                        <Card.Img variant="top" src={item.image_url || item.image || "/Img/productitem.png"} />
                                                    </div>
                                                    <Card.Body className="TrendingProductsCardContent">
                                                        <div className="CardContentHeading d-flex justify-content-between">
                                                            <div />
                                                            <div className="WishlistTag" onClick={(e) => { e.stopPropagation(); toggleWishlist(item); }}>
                                                                <WishlistButton item={item} />
                                                            </div>
                                                        </div>
                                                        <Card.Title className="CardContentTitle mb-0">
                                                            {item.name}
                                                        </Card.Title>
                                                    </Card.Body>
                                                </Card>
                                            </div>
                                        ))}
                                    </Slider>
                                </div>
                            </Tab.Pane>
                            );
                        })}
                    </Tab.Content>

                </Tab.Container>
            </div>
        </div>
    );
}
