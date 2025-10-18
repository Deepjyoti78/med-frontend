import React, { useState, useEffect, useMemo } from "react";
import { Container, Row, Col, Card, Form, Pagination, Alert, Spinner } from "react-bootstrap";
import { FaArrowRight, FaFilter, FaSortAmountDown, FaTh, FaList, FaSearch, FaShoppingCart, FaCheck } from "react-icons/fa";
import { IoIosArrowUp, IoIosArrowDown } from "react-icons/io";
import WishlistButton from '../components/common/WishlistButton';
import { useNavigate } from "react-router-dom";
import { useCart } from '../context/Cartcontext';
import { Link } from "react-router-dom";
import { useWishlist } from '../context/Wishlistcontext';
import { useApiData } from '../context/Datacontext.jsx';
import { useDebounce } from '../hooks/useDebounce';

// Simple Error Boundary Component
class ProductErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Product Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Container className="py-5">
          <div className="text-center">
            <h3 className="mb-3">Something went wrong</h3>
            <p className="text-muted mb-4">We're having trouble loading the products. Please try refreshing the page.</p>
            <button 
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Refresh Page
            </button>
          </div>
        </Container>
      );
    }

    return this.props.children;
  }
}

const Product = () => {
  // ALL HOOKS MUST BE CALLED FIRST, BEFORE ANY CONDITIONAL RETURNS
  const { 
    products, 
    pagination, 
    productCategories, 
    productBrands, 
    fetchProducts, 
    setSelectedProductId, 
    loading, 
    error 
  } = useApiData();
    const { addToCart, addedToCart, isProductInCart } = useCart();
  const { toggleWishlist, wishListItem } = useWishlist();
  
  // navigation to single product
  const navigate = useNavigate();

  // Search state
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Filters state
  const [isFilterOpen, setIsFilterOpen] = useState(window.innerWidth >= 768);
  const [openFilter, setOpenFilter] = useState("category");
  const [categoryFilter, setCategoryFilter] = useState([]);
  const [brandFilter, setBrandFilter] = useState([]);
  const [priceFilter, setPriceFilter] = useState([50, 7000]);

  // Sorting state
  const [sortOption, setSortOption] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid or list view

  // Pagination state (now managed by server)
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 50; // Increased page size for large dataset (6 lakh products)

  // Use categories and brands from API (no need to extract from products)
  const categories = productCategories || [];
  const brands = productBrands || [];

  // Debug logging
  console.log('Product component render:');
  console.log('- Products:', products);
  console.log('- Products length:', products?.length || 0);
  console.log('- Pagination:', pagination);
  console.log('- Loading:', loading);
  console.log('- Error:', error);

  // Effect to fetch products when filters, search, or pagination change
  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('Product page: Fetching products with current filters...');
        
        const params = {
          page: currentPage,
          page_size: pageSize,
        };

        // Add search if present
        if (debouncedSearchTerm.trim()) {
          params.search = debouncedSearchTerm.trim();
        }

        // Add category filter
        if (categoryFilter.length > 0) {
          params.category = categoryFilter;
        }

        // Add brand filter
        if (brandFilter.length > 0) {
          params.brand = brandFilter;
        }

        // Add price filter
        if (priceFilter[0] !== 50 || priceFilter[1] !== 7000) {
          params.min_price = priceFilter[0];
          params.max_price = priceFilter[1];
        }

        // Add sorting
        if (sortOption) {
          switch (sortOption) {
            case 'lowToHigh':
              params.ordering = 'price';
              break;
            case 'highToLow':
              params.ordering = '-price';
              break;
            case 'newest':
              params.ordering = '-created_at';
              break;
            default:
              break;
          }
        }
        
        await fetchProducts(params);
        console.log('Product page: Products fetched successfully');
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };
    
    fetchData();
  }, [currentPage, debouncedSearchTerm, categoryFilter, brandFilter, priceFilter, sortOption]);

  // Reset to first page when filters change
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [debouncedSearchTerm, categoryFilter, brandFilter, priceFilter, sortOption]);

  // Show error state if there's an error
  if (error && !loading) {
    console.log('Product page: Showing error state');
    
    const handleRetry = () => {
      console.log('Product page: Manual retry triggered');
      // Clear error and retry with current parameters
      setError(null);
      
      const params = {
        page: currentPage,
        page_size: pageSize,
      };

      // Add search if present
      if (debouncedSearchTerm.trim()) {
        params.search = debouncedSearchTerm.trim();
      }

      // Add category filter
      if (categoryFilter.length > 0) {
        params.category = categoryFilter;
      }

      // Add brand filter
      if (brandFilter.length > 0) {
        params.brand = brandFilter;
      }

      // Add price filter
      if (priceFilter[0] !== 50 || priceFilter[1] !== 7000) {
        params.min_price = priceFilter[0];
        params.max_price = priceFilter[1];
      }

      // Add sorting
      if (sortOption) {
        switch (sortOption) {
          case 'lowToHigh':
            params.ordering = 'price';
            break;
          case 'highToLow':
            params.ordering = '-price';
            break;
          case 'newest':
            params.ordering = '-created_at';
            break;
          default:
            break;
        }
      }
      
      fetchProducts(params);
    };
    
    return (
      <div className="product-page-wrapper">
        <Container className="py-5">
          <Alert variant="danger">
            <Alert.Heading>Error Loading Products</Alert.Heading>
            <p>{error}</p>
            <hr />
            <div className="d-flex justify-content-between align-items-center">
              <small className="text-muted">
                This might be a temporary network issue. Please try again.
              </small>
              <div>
                <button 
                  className="btn btn-outline-danger me-2"
                  onClick={handleRetry}
                >
                  Try Again
                </button>
                <button 
                  className="btn btn-outline-secondary"
                  onClick={() => window.location.reload()}
                >
                  Refresh Page
                </button>
              </div>
            </div>
          </Alert>
        </Container>
      </div>
    );
  }

  // Show loading state
  if (loading && products.length === 0) {
    console.log('Product page: Showing loading state');
    return (
      <div className="product-page-wrapper">
        <Container className="py-5">
          <div className="text-center">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3">Loading products...</p>
          </div>
        </Container>
      </div>
    );
  }

  // Show empty state if no products are available and not loading
  if (!loading && products.length === 0) {
    console.log('Product page: Showing empty state');
    return (
      <div className="product-page-wrapper">
        <Container className="py-5">
          <div className="text-center">
            <div className="mb-4">
              <img src="/Img/empty-cart.png" alt="No products" style={{ width: '200px', height: '200px' }} />
            </div>
            <h3 className="mb-3">No Products Found</h3>
            <p className="text-muted mb-4">
              {debouncedSearchTerm || categoryFilter.length > 0 || brandFilter.length > 0 
                ? "No products match your current filters. Try adjusting your search criteria."
                : "We're working on adding more products. Please check back later."
              }
            </p>
            {(debouncedSearchTerm || categoryFilter.length > 0 || brandFilter.length > 0) && (
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setSearchTerm("");
                  setCategoryFilter([]);
                  setBrandFilter([]);
                  setPriceFilter([50, 7000]);
                  setCurrentPage(1);
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        </Container>
      </div>
    );
  }

  // Products are already filtered and sorted by the server
  const currentProducts = products;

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
                        key={cat.id || cat.name || cat}
                        type="checkbox"
                        label={cat.name || cat}
                        checked={categoryFilter.includes(cat.name || cat)}
                        onChange={(e) => {
                          const catName = cat.name || cat;
                          if (e.target.checked) {
                            setCategoryFilter([...categoryFilter, catName]);
                          } else {
                            setCategoryFilter(categoryFilter.filter((c) => c !== catName));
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
                        key={brand.id || brand.name || brand}
                        type="checkbox"
                        label={brand.name || brand}
                        checked={brandFilter.includes(brand.name || brand)}
                        onChange={(e) => {
                          const brandName = brand.name || brand;
                          if (e.target.checked) {
                            setBrandFilter([...brandFilter, brandName]);
                          } else {
                            setBrandFilter(brandFilter.filter((b) => b !== brandName));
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

          {/* Search Bar */}
          <div className="product-search-bar mb-4">
            <div className="search-input-wrapper">
              <FaSearch className="search-icon" />
              <input 
                type="text" 
                placeholder="Search medicines, brands, or categories..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Enhanced Sort & Filter Bar */}
          <div className="product-controls-bar">
            <div className="product-stats">
              <span className="product-count">
                <strong>{pagination.count}</strong> products found
              </span>
              <span className="product-showing">
                Showing {((currentPage - 1) * pageSize) + 1}-{Math.min(currentPage * pageSize, pagination.count)} of {pagination.count}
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
                        <Card.Img variant="top" src={item.image_url || item.image || "/Img/productitem.png"} />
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
                          {item.name}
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
                            <button className="btn BuyBtn" onClick={() => addToCart(item, 1)}>Buy Now</button>
                          </Link>
                                <button className={`btn CartToBtn ${isProductInCart(item.id) ? 'added' : ''}`} onClick={() => addToCart(item, 1)} disabled={isProductInCart(item.id)}>
                                    {isProductInCart(item.id) ? (
                                        <>
                                            <FaCheck className="me-2" />
                                            Added
                                        </>
                                    ) : (
                                        <>
                                            <FaShoppingCart className="me-2" />
                                            Add To Cart
                                        </>
                                    )}
                                </button>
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
            {pagination.totalPages > 1 && (
              <Pagination>
                <Pagination.Prev
                  disabled={!pagination.hasPrevious || loading}
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                >
                  Previous
                </Pagination.Prev>

                {/* Show page numbers (limit to 10 pages for performance) */}
                {Array.from({ length: Math.min(pagination.totalPages, 10) }, (_, i) => {
                  let pageNum;
                  if (pagination.totalPages <= 10) {
                    pageNum = i + 1;
                  } else {
                    // Show pages around current page
                    const start = Math.max(1, currentPage - 4);
                    pageNum = start + i;
                  }
                  
                  return (
                    <Pagination.Item
                      key={pageNum}
                      active={pageNum === currentPage}
                      onClick={() => setCurrentPage(pageNum)}
                      disabled={loading}
                    >
                      {pageNum}
                    </Pagination.Item>
                  );
                })}

                <Pagination.Next
                  disabled={!pagination.hasNext || loading}
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pagination.totalPages))}
                >
                  Next
                </Pagination.Next>
              </Pagination>
            )}
          </div>
        </Col>
      </Row>
    </Container>
    </div>
  );
};

// Wrap Product component with error boundary
const ProductWithErrorBoundary = () => {
  return (
    <ProductErrorBoundary>
      <Product />
    </ProductErrorBoundary>
  );
};

export default ProductWithErrorBoundary;
