import React, { useEffect } from "react";
import { useWishlist } from "../context/Wishlistcontext";
import { Link, useNavigate } from "react-router-dom";
import { Container, Row, Col, Card } from "react-bootstrap";
import WishlistButton from "../components/common/WishlistButton";
import Loader from "../components/common/Loader";

function Wishlist() {
    const { wishListItem, loading, error, fetchWishlist } = useWishlist();
    const navigate = useNavigate();

    useEffect(() => {
        console.log('Wishlist page: Component mounted, current wishlist items:', wishListItem);
        fetchWishlist();
    }, [fetchWishlist]);

    // Debug: Log wishlist state changes
    useEffect(() => {
        console.log('Wishlist page: Wishlist state changed', {
            wishListItemCount: wishListItem?.length || 0,
            wishListItem: wishListItem?.map(item => ({
                id: item.id,
                productId: item.product?.id || item.id,
                productName: item.product?.name || item.name
            }))
        });
    }, [wishListItem]);

    if (loading) return <Loader />;
    if (error) return <p className="text-center mt-5">{error}</p>;

    return (
        <Container className="mt-5">
            {(!wishListItem || wishListItem.length === 0) ? (
                <div className="text-center my-5">
                    <div className="EmptyCartImg" style={{ width: "250px", margin: "auto" }}>
                        <img
                            style={{ width: "100%", height: "100%", objectFit: "contain" }}
                            src="/public/Img/wishlist.png"
                            alt="empty wishlist"
                        />
                    </div>
                    <Link to="/product">
                        <button
                            className="btn mt-5"
                            style={{
                                background: "#0552AA",
                                padding: "10px 50px",
                                fontWeight: "700",
                                color: "#fff",
                            }}
                        >
                            Add Product
                        </button>
                    </Link>
                </div>
            ) : (
                <div className="ProductList mb-5 mt-4">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h4 className="mb-0">My Wishlist ({wishListItem.length} items)</h4>
                        <Link to="/product" className="btn btn-outline-primary">
                            Browse More Products
                        </Link>
                    </div>
                    <Row>
                        {wishListItem.map((item) => {
                            const product = item.product || item; // backend may return product nested or item itself
                            const productId = product?.id || item.id;
                            return (
                                <Col
                                    key={item.id}
                                    xs={6}
                                    sm={6}
                                    md={4}
                                    lg={3}
                                    className="mb-4"

                                >
                                    <Card className="h-100 shadow-sm product-card">
                                        <div className="ProductListImg">
                                            <div className="position-absolute top-0 end-0 p-2 z-1">
                                                <WishlistButton product={product} />
                                            </div>
                                            <div
                                                onClick={() => navigate(`/product/${productId}`)}
                                                style={{ width: "200px", cursor: "pointer" }}
                                            >
                                                <Card.Img
                                                    variant="top"
                                                    src={product?.image || item.image || "/public/Img/productitem.png"}
                                                />
                                            </div>
                                        </div>
                                        <Card.Body className="ProductCardBody">
                                            <div className="productTitle gap-2">
                                                <Card.Title className="fs-6" style={{ color: "#667085" }}>
                                                    {product?.name || product?.title}
                                                </Card.Title>
                                                <p className="mb-1">
                                                    {product?.price ?? "N/A"}
                                                </p>
                                            </div>
                                            <small className="text" style={{ color: "#98A2B3" }}>
                                                {product?.description}
                                            </small>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            );
                        })}
                    </Row>
                </div>
            )}
        </Container>
    );
}

export default Wishlist;
