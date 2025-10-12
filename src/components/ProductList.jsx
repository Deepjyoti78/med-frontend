import { useState, useEffect } from "react";
import { Nav, Tab, Row, Col, Card } from "react-bootstrap";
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
    const { maniCategory, fetchMainCategory, setSelectedSubCategoryId } = useApiData();
    const { toggleWishlist, wishListItem } = useWishlist();
    
    // Local state
    const [products, setProducts] = useState([]);
    const [activeTab, setActiveTab] = useState(maniCategory?.[0]?.name || "Vitamins & Nutrition");

    // Effect to load products
    useEffect(() => {
        const loadProducts = async () => {
            try {
                const res = await fetch('/jsonData/Product.json');
                if (!res.ok) throw new Error('Failed to fetch products');
                const data = await res.json();
                setProducts(data || []);
            } catch (err) {
                console.error('Failed to load products:', err);
                setProducts([]);
            }
        };
        
        loadProducts();
    }, []);

    // Effect to fetch main categories
    useEffect(() => {
        fetchMainCategory();
    }, [fetchMainCategory]);


    useEffect(() => {
        if (maniCategory && maniCategory.length > 0) {
            setActiveTab(maniCategory[0].name);
        }
    }, [maniCategory]);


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
                            {categories.map((cat) => (
                                <Nav.Item key={cat}>
                                    <Nav.Link
                                        className={`TrendingProductsCategory ${activeTab === cat ? "active" : ""}`}
                                        onClick={() => setActiveTab(cat)}
                                        eventKey={cat}
                                    >
                                        {cat}
                                    </Nav.Link>
                                </Nav.Item>
                            ))}
                        </Nav>
                    </div>


                    {/* Mobile Tabs Slider */}
                    <div className="MobileViewTab d-md-none mb-5">
                        <Slider {...mobileTabSettings}>
                            {categories.map((cat) => (
                                <div key={cat} className={`px-1 MobileViewTabSelect ${activeTab === cat ? "active" : ""}`} >
                                    <Nav.Link
                                        eventKey={cat}
                                        onClick={() => setActiveTab(cat)}
                                    >
                                        {cat}
                                    </Nav.Link>
                                </div>
                            ))}
                        </Slider>
                    </div>

                    {/* Tab Content */}
                    <Tab.Content className="TrendingProductsList">
                        {/* Desktop Grid */}
                        {categories.map((cat) => (
                            <Tab.Pane key={cat} eventKey={cat}>
                                <Row className="d-none d-md-flex">
                                    {products
                                        .filter((item) => item.category === cat)
                                        .slice(0, 8)
                                        .map((item) => (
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
                                                        <Card.Img variant="top" src={item.image || "/Img/productitem.png"} />
                                                    </div>
                                                    <Card.Body className="TrendingProductsCardContent">
                                                        <div className="CardContentHeading d-flex justify-content-between">
                                                            <div />
                                                            <div className="WishlistTag" onClick={(e) => { e.stopPropagation(); toggleWishlist(item); }}>
                                                                <WishlistButton item={item} />
                                                            </div>
                                                        </div>
                                                        <Card.Title className="CardContentTitle mb-0">
                                                            {item.name || item.title}
                                                        </Card.Title>
                                                    </Card.Body>
                                                </Card>
                                            </Col>
                                        ))}
                                </Row>

                                
                                <div className="d-md-none">
                                    <Slider {...sliderSettings}>
                                        {products
                                            .filter((item) => item.category === cat)
                                            .slice(0, 8)
                                            .map((item) => (
                                                <div key={item.id} className="px-2 pt-4" style={{ width: "300px" }}>
                                                    <Card className="TrendingProductsCard" onClick={() => navigate(`/product/${item.id}`)} >
                                                        <div className="TrendingProductsCardImg">
                                                            <Card.Img variant="top" src={item.image || "/Img/productitem.png"} />
                                                        </div>
                                                        <Card.Body className="TrendingProductsCardContent">
                                                            <div className="CardContentHeading d-flex justify-content-between">
                                                                <div />
                                                                <div className="WishlistTag" onClick={(e) => { e.stopPropagation(); toggleWishlist(item); }}>
                                                                    <WishlistButton item={item} />
                                                                </div>
                                                            </div>
                                                            <Card.Title className="CardContentTitle mb-0">
                                                                {item.name || item.title}
                                                            </Card.Title>
                                                        </Card.Body>
                                                    </Card>
                                                </div>
                                            ))}
                                    </Slider>
                                </div>
                            </Tab.Pane>
                        ))}
                    </Tab.Content>

                </Tab.Container>
            </div>
        </div>
    );
}
