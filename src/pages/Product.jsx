import React, { useState, useEffect, useMemo } from "react";
import { Container, Row, Col, Card, Form, Pagination } from "react-bootstrap";
import { FaArrowRight, FaFilter, FaSortAmountDown, FaTh, FaList } from "react-icons/fa";
import { IoIosArrowUp, IoIosArrowDown } from "react-icons/io";
import WishlistButton from '../components/common/WishlistButton';
import { useNavigate } from "react-router-dom";
import { useCart } from '../context/Cartcontext';
import { Link } from "react-router-dom";
import { useWishlist } from '../context/Wishlistcontext';
import { useApiData } from '../context/Datacontext.jsx';

const Product = () => {
  const { fetchMainCategoryById, ProductJsonData, fetchAllProductData, setSelectedProductId, loading } = useApiData();
  const { addToCart } = useCart();
  const { toggleWishlist, wishListItem } = useWishlist();
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Add a timeout to prevent infinite loading
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Loading timeout')), 10000)
        );
        
        await Promise.race([
          Promise.all([
            fetchMainCategoryById(),
            fetchAllProductData()
          ]),
          timeoutPromise
        ]);
        setIsDataLoaded(true);
      } catch (error) {
        console.error('Error loading product data:', error);
        setIsDataLoaded(true); // Still set to true to show the page even if data loading fails
      }
    };
    
    loadData();
  }, []); // Only run once on mount

  // Show loading state while data is being fetched (with timeout fallback)
  if (loading && !isDataLoaded) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading products...</p>
        </div>
      </Container>
    );
  }

  // navigation to single product
  const navigate = useNavigate();

  // Filters state
  const [isFilterOpen, setIsFilterOpen] = useState(window.innerWidth >= 768);
  const [openFilter, setOpenFilter] = useState("category");

  const [categoryFilter, setCategoryFilter] = useState([]);
  const [brandFilter, setBrandFilter] = useState([]);
  const [priceFilter, setPriceFilter] = useState([50, 7000]);

  // Sorting state
  const [sortOption, setSortOption] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid or list view

  // Extract unique categories from API data
  const categories = useMemo(() => {
    if (!ProductJsonData) return [];
    const unique = [...new Set(ProductJsonData.map((item) => item.category).filter(Boolean))];
    return unique;
  }, [ProductJsonData]);

  // Extract unique brands from API data
  const brands = useMemo(() => {
    if (!ProductJsonData) return [];
    const unique = [...new Set(ProductJsonData.map((item) => item.brand).filter(Boolean))];
    return unique;
  }, [ProductJsonData]);

  // Apply filters
  const filteredProducts = (ProductJsonData || []).filter((item) => {
    if (!item) return false;
    const categoryMatch = categoryFilter.length === 0 || categoryFilter.includes(item?.category);
    const brandMatch = brandFilter.length === 0 || brandFilter.includes(item?.brand);
    const priceMatch = Number(item.price) >= priceFilter[0] && Number(item.price) <= priceFilter[1];
    return categoryMatch && brandMatch && priceMatch;
  });

  // Apply sorting
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOption === "lowToHigh") {
      return a.price - b.price;
    } else if (sortOption === "highToLow") {
      return b.price - a.price;
    } else if (sortOption === "newest") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else {
      return 0;
    }
  });

  // Pagination
  const productsPerPage = 9;
  const [currentPage, setCurrentPage] = useState(1);
  const indexOfLast = currentPage * productsPerPage;
  const indexOfFirst = indexOfLast - productsPerPage;
  const currentProducts = sortedProducts.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(sortedProducts.length / productsPerPage);

  const truncateText = (text, wordLimit) => {
    if (!text) return "";
    const words = text.toString().split(" ");
    return words.length > wordLimit
      ? words.slice(0, wordLimit).join(" ") + "..."
      : text;
  };

  return (
    <div className="product-page-wrapper">
      <Container className="mt-4">
      {/* Banner */}
      <div className="ProductBannerImg">
        <div className="ProductBanner mb-5">
          <div className="deskTopView"><img className="w-100" src="/Img/Banner.png" alt="" /></div>
          <div className="mobileview"><img className="w-100" src="/Img/MobileImg.png" alt="" /></div>
          <div>
            <div className="ProductBannerTxt">
              <div>
                <h1>Get Tested at Home — Fast, Safe & Hassle-Free!</h1>
                <p>Blood, Sugar & More — Just a Click Away.</p>
                <div className="ReuseBtn">
                  <button className="btn" style={{ backgroundColor: "#0552aa", color: "#fff" }}>Book now</button>
                  <span style={{ color: "#fff", backgroundColor: "#0552aa" }}><FaArrowRight /></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>




      {/* <div className="ProductFilter mb-4">
        <div
          className="d-flex justify-content-between align-items-center"
          style={{ cursor: "pointer" }}
          onClick={() => setIsFilterOpen(!isFilterOpen)}
        >
          <h5 className="mb-0">Filters</h5>
        </div>

        {isFilterOpen && (
          <button
            className="btn mt-2"
            onClick={() => {
              setCategoryFilter([]);
              setBrandFilter([]);
              setPriceFilter([50, 7000]);
            }}
          >
            Clear All
          </button>
        )}
      </div> */}




      <Row className="w-100 px-0 mx-0">
        {/* Sidebar Filters */}
        <Col md={3}>
          <div className="ProductFilter mb-4">
            <div
              className="d-flex justify-content-between align-items-center"
              style={{ cursor: "pointer" }}
              onClick={() => setIsFilterOpen(!isFilterOpen)}
            >
              <h5 className="mb-0">Filters</h5>
              {/* <div>{isFilterOpen ? <IoIosArrowUp /> : <IoIosArrowDown />}</div> */}
            </div>

            {isFilterOpen && (
              <button
                className="btn mt-2"
                onClick={() => {
                  setCategoryFilter([]);
                  setBrandFilter([]);
                  setPriceFilter([50, 7000]);
                }}
              >
                Clear All
              </button>
            )}
          </div>


          {isFilterOpen && (
            <div className="ProductFilterCat">
              {/* Category */}
              <div>
                <div
                  className="mb-3 d-flex"
                  style={{ justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
                  onClick={() => setOpenFilter(openFilter === "category" ? "" : "category")}
                >
                  <h6 className="mb-0">Category</h6>
                  <div>{openFilter === "category" ? <IoIosArrowUp /> : <IoIosArrowDown />}</div>
                </div>

                {openFilter === "category" && (
                  <div>
                    {categories.map((cat) => (
                      <Form.Check
                        key={cat}
                        type="checkbox"
                        label={cat}
                        checked={categoryFilter.includes(cat)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setCategoryFilter([...categoryFilter, cat]);
                          } else {
                            setCategoryFilter(categoryFilter.filter((c) => c !== cat));
                          }
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
              <hr />

              {/* Brand */}
              <div>
                <div
                  className="mb-3 d-flex"
                  style={{ justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
                  onClick={() => setOpenFilter(openFilter === "brand" ? "" : "brand")}
                >
                  <h6 className="mb-0">Brand</h6>
                  <div>{openFilter === "brand" ? <IoIosArrowUp /> : <IoIosArrowDown />}</div>
                </div>

                {openFilter === "brand" && (
                  <div>
                    {brands.map((brand) => (
                      <Form.Check
                        key={brand}
                        type="checkbox"
                        label={brand}
                        checked={brandFilter.includes(brand)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setBrandFilter([...brandFilter, brand]);
                          } else {
                            setBrandFilter(brandFilter.filter((b) => b !== brand));
                          }
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
              <hr />

              {/* Price */}
              <div>
                <div
                  className="mb-3 d-flex"
                  style={{ justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
                  onClick={() => setOpenFilter(openFilter === "price" ? "" : "price")}
                >
                  <h6 className="mb-0">Price</h6>
                  <div>{openFilter === "price" ? <IoIosArrowUp /> : <IoIosArrowDown />}</div>
                </div>

                {openFilter === "price" && (
                  <div>
                    <Form.Range
                      min={50}
                      max={7000}
                      value={priceFilter[1]}
                      defaultValue={priceFilter[1]}
                      onChange={(e) => setPriceFilter([50, parseInt(e.target.value)])}
                    />
                    <p>₹{priceFilter[0]} - ₹{priceFilter[1]}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </Col>

        {/* Products Grid */}
        <Col md={9} className="p-0">
          {/* Enhanced Product Header */}
          <div className="product-page-header">
            <div className="product-header-left">
              <h2 className="product-page-title">Medicines & Health Products</h2>
              <p className="product-page-subtitle">Find the right medicine for your health needs</p>
            </div>
            <div className="product-header-right">
              <div className="view-toggle">
                <button 
                  className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Grid View"
                >
                  <FaTh />
                </button>
                <button 
                  className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                  title="List View"
                >
                  <FaList />
                </button>
              </div>
            </div>
          </div>

          {/* Enhanced Sort & Filter Bar */}
          <div className="product-controls-bar">
            <div className="product-stats">
              <span className="product-count">
                <strong>{sortedProducts.length}</strong> products found
              </span>
              <span className="product-showing">
                Showing {indexOfFirst + 1}-{Math.min(indexOfLast, sortedProducts.length)} of {sortedProducts.length}
              </span>
            </div>
            
            <div className="product-controls">
              <div className="sort-control">
                <FaSortAmountDown className="sort-icon" />
                <Form.Select
                  className="product-sort-select"
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                >
                  <option value="" disabled>Sort by</option>
                  <option value="relevance">Relevance</option>
                  <option value="lowToHigh">Price: Low to High</option>
                  <option value="highToLow">Price: High to Low</option>
                  <option value="newest">Newest First</option>
                </Form.Select>
              </div>
              
              <button 
                className="mobile-filter-btn"
                onClick={() => setIsFilterOpen(!isFilterOpen)}
              >
                <FaFilter />
                <span>Filters</span>
              </button>
            </div>
          </div>

          <div className={`ProductList mb-5 mt-4 ${viewMode === 'list' ? 'list-view' : 'grid-view'}`}>
            <Row className="w-100 px-0 mx-0">
              {currentProducts?.map((item) => (
                <Col 
                  key={item.id} 
                  xs={viewMode === 'list' ? 12 : 6} 
                  sm={viewMode === 'list' ? 12 : 6} 
                  md={viewMode === 'list' ? 12 : 4} 
                  lg={viewMode === 'list' ? 12 : 4} 
                  className="mb-4" 
                  style={{ padding: "0px 10px" }}
                >
                  <Card className="ProductListCard h-100">
                    <div className="ProductListImg">
                      <div className="WishlistTag">
                        <WishlistButton product={item} />
                      </div>
                      <div
                        onClick={() => {
                          // set selected product id in context then navigate
                          setSelectedProductId && setSelectedProductId(item.id);
                          navigate(`/product/${item.id}`);
                        }}
                        style={{ width: "200px", cursor: "pointer" }}
                      >
                        <Card.Img variant="top" src={item.image || "/Img/productitem.png"} />
                      </div>
                    </div>
                    <Card.Body className="ProductCardBody d-flex flex-column">
                      <div className="productTitle">
                        {/* Price visible only on mobile (xs/sm) */}
                        <p className="mb-1 d-block d-md-none">
                          ₹{typeof item.price === "number" ? item.price.toFixed(2) : "N/A"}
                        </p>

                        <Card.Title
                          className="fs-6 text-wrap"
                          style={{ color: "#667085", whiteSpace: "normal" }}
                        >
                          {item.name || item.title}
                        </Card.Title>

                        {/* Price visible only on desktop/tablet (md and up) */}
                        <p className="mb-1 d-none d-md-block">
                          ₹{typeof item.price === "number" ? item.price.toFixed(2) : "N/A"}
                        </p>
                      </div>

                      <small className="text mb-2 ProductDiscription">
                        {truncateText(item?.description, 10)}
                      </small>

                      {/* Spacer pushes buttons down */}
                      <div className="mt-auto">
                        <div className="ProductBtn d-flex">
                          <Link to="/CheckoutPage">
                            <button className="btn BuyBtn" onClick={() => addToCart(item)}>Buy Now</button>
                          </Link>
                          <button className="btn CartToBtn" onClick={() => addToCart(item)}>Add To Cart</button>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>

          {/* Pagination */}
          <div className="ProductPAgePAgeination d-flex justify-content-center mt-4">
            <Pagination>
              <Pagination.Prev
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              >
                Previous
              </Pagination.Prev>

              {[...Array(totalPages).keys()].map((page) => (
                <Pagination.Item
                  key={page + 1}
                  active={page + 1 === currentPage}
                  onClick={() => setCurrentPage(page + 1)}
                >
                  {page + 1}
                </Pagination.Item>
              ))}

              <Pagination.Next
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              >
                Next
              </Pagination.Next>
            </Pagination>
          </div>
        </Col>
      </Row>
    </Container>
    </div>
  );
};

export default Product;
