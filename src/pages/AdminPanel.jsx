import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Modal, Form, Alert, Spinner } from 'react-bootstrap';
import { 
    FaPlus, 
    FaEdit, 
    FaTrash, 
    FaEye, 
    FaSearch, 
    FaFilter,
    FaDownload,
    FaTruck,
    FaCheckCircle,
    FaTimesCircle,
    FaClock,
    FaTag,
    FaDollarSign,
    FaUsers,
    FaShoppingCart,
    FaFlask,
    FaHeart,
    FaSync
} from 'react-icons/fa';
import '../styles/admin-panel-styles.css';

function AdminPanel() {
    const [activeTab, setActiveTab] = useState('orders');
    const [orders, setOrders] = useState([]);
    const [labBookings, setLabBookings] = useState([]);
    const [wishlistData, setWishlistData] = useState([]);
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showCouponModal, setShowCouponModal] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    // Load data from localStorage and backend
    const loadOrdersData = async () => {
        try {
            setLoading(true);
            
            // Load from backend first
            try {
                const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
                if (token) {
                    const response = await fetch('http://127.0.0.1:9005/api/orders/history/', {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    });
                    
                    if (response.ok) {
                        const data = await response.json();
                        if (data.results && Array.isArray(data.results)) {
                            setOrders(data.results);
                            console.log('✅ Loaded orders from backend:', data.results.length);
                            return;
                        }
                    }
                }
            } catch (backendError) {
                console.log('⚠️ Backend not available, using localStorage fallback');
            }
            
            // Fallback to localStorage
            const localStorageOrders = JSON.parse(localStorage.getItem('lastOrder') ? `[${localStorage.getItem('lastOrder')}]` : '[]');
            setOrders(localStorageOrders);
            console.log('📦 Loaded orders from localStorage:', localStorageOrders.length);
            
        } catch (error) {
            console.error('❌ Error loading orders:', error);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    const loadLabBookingsData = async () => {
        try {
            // Try to load from backend first
            const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
            if (token) {
                const response = await fetch('http://127.0.0.1:9005/api/labs/bookings/', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    if (data.results && Array.isArray(data.results)) {
                        setLabBookings(data.results);
                        console.log('✅ Loaded lab bookings from backend:', data.results.length);
                        return;
                    }
                }
            }
        } catch (error) {
            console.log('⚠️ Backend lab bookings not available, using localStorage');
        }
        
        // Fallback to localStorage
        const localStorageBookings = JSON.parse(localStorage.getItem('lastLabBooking') || '[]');
        setLabBookings(localStorageBookings);
        console.log('📦 Loaded lab bookings from localStorage:', localStorageBookings.length);
    };

    const loadWishlistData = async () => {
        try {
            // Try to load from backend first
            const token = localStorage.getItem('Access');
            if (token) {
                const response = await fetch('http://localhost:9005/api/store/wishlist/', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    setWishlistData(data);
                    console.log('✅ Loaded wishlist from backend:', data.length, 'items');
                    return;
                }
            }
        } catch (error) {
            console.log('⚠️ Backend wishlist not available, using localStorage');
        }
        
        // Fallback to localStorage
        const localStorageWishlist = JSON.parse(localStorage.getItem('localWishlist') || '[]');
        setWishlistData(localStorageWishlist);
    };

    // No mock data - using real backend data only

    useEffect(() => {
        loadOrdersData();
        loadLabBookingsData();
        loadWishlistData();
        // Coupons will be loaded from backend when needed
    }, []);

    const getStatusBadge = (status) => {
        const statusConfig = {
            'PLACED': { variant: 'warning', icon: <FaClock /> },
            'SHIPPED': { variant: 'info', icon: <FaTruck /> },
            'DELIVERED': { variant: 'success', icon: <FaCheckCircle /> },
            'CANCELLED': { variant: 'danger', icon: <FaTimesCircle /> }
        };
        
        const config = statusConfig[status] || { variant: 'secondary', icon: <FaClock /> };
        
        return (
            <Badge bg={config.variant} className="status-badge">
                {config.icon} {status}
            </Badge>
        );
    };

    const getPaymentMethodIcon = (method) => {
        const icons = {
            'COD': <FaDollarSign />,
            'CREDIT_CARD': <FaCheckCircle />,
            'UPI': <FaCheckCircle />
        };
        return icons[method] || <FaCheckCircle />;
    };

    const filteredOrders = orders.filter(order => {
        const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            order.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const filteredCoupons = coupons.filter(coupon => {
        return coupon.code.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const handleStatusUpdate = (orderId, newStatus) => {
        setOrders(orders.map(order => 
            order.id === orderId ? { ...order, status: newStatus } : order
        ));
    };

    const handleCouponToggle = (couponId) => {
        setCoupons(coupons.map(coupon => 
            coupon.id === couponId ? { ...coupon, isActive: !coupon.isActive } : coupon
        ));
    };

    const handleDeleteCoupon = (couponId) => {
        if (window.confirm('Are you sure you want to delete this coupon?')) {
            setCoupons(coupons.filter(coupon => coupon.id !== couponId));
        }
    };

    const exportOrders = () => {
        const csvContent = [
            ['Order Number', 'Customer', 'Email', 'Status', 'Payment Method', 'Total', 'Discount', 'Date'],
            ...filteredOrders.map(order => [
                order.orderNumber,
                order.customerName,
                order.email,
                order.status,
                order.paymentMethod,
                order.total,
                order.discount,
                new Date(order.createdAt).toLocaleDateString()
            ])
        ].map(row => row.join(',')).join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'orders.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const stats = {
        totalOrders: orders.length,
        totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
        activeCoupons: coupons.filter(c => c.isActive).length,
        totalDiscount: orders.reduce((sum, order) => sum + order.discount, 0)
    };

    return (
        <div className="admin-panel">
            <Container fluid className="py-4">
                <Row>
                    <Col>
                        <h2 className="admin-title">Admin Dashboard</h2>
                    </Col>
                </Row>

                {/* Stats Cards */}
                <Row className="mb-4">
                    <Col md={3}>
                        <Card className="stat-card">
                            <Card.Body>
                                <div className="stat-icon">
                                    <FaShoppingCart />
                                </div>
                                <div className="stat-content">
                                    <h3>{stats.totalOrders}</h3>
                                    <p>Total Orders</p>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="stat-card">
                            <Card.Body>
                                <div className="stat-icon revenue">
                                    <FaDollarSign />
                                </div>
                                <div className="stat-content">
                                    <h3>₹{stats.totalRevenue.toFixed(2)}</h3>
                                    <p>Total Revenue</p>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="stat-card">
                            <Card.Body>
                                <div className="stat-icon coupons">
                                    <FaTag />
                                </div>
                                <div className="stat-content">
                                    <h3>{stats.activeCoupons}</h3>
                                    <p>Active Coupons</p>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="stat-card">
                            <Card.Body>
                                <div className="stat-icon discount">
                                    <FaCheckCircle />
                                </div>
                                <div className="stat-content">
                                    <h3>₹{stats.totalDiscount.toFixed(2)}</h3>
                                    <p>Total Discount</p>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                {/* Tabs */}
                <Row className="mb-4">
                    <Col>
                        <div className="admin-tabs">
                            <Button
                                variant={activeTab === 'orders' ? 'primary' : 'outline-primary'}
                                onClick={() => setActiveTab('orders')}
                                className="tab-button"
                            >
                                <FaShoppingCart className="me-2" />
                                Orders ({orders.length})
                            </Button>
                            <Button
                                variant={activeTab === 'lab-bookings' ? 'primary' : 'outline-primary'}
                                onClick={() => setActiveTab('lab-bookings')}
                                className="tab-button"
                            >
                                <FaFlask className="me-2" />
                                Lab Bookings ({labBookings.length})
                            </Button>
                            <Button
                                variant={activeTab === 'wishlist' ? 'primary' : 'outline-primary'}
                                onClick={() => setActiveTab('wishlist')}
                                className="tab-button"
                            >
                                <FaHeart className="me-2" />
                                Wishlist ({wishlistData.length})
                            </Button>
                            <Button
                                variant={activeTab === 'coupons' ? 'primary' : 'outline-primary'}
                                onClick={() => setActiveTab('coupons')}
                                className="tab-button"
                            >
                                <FaTag className="me-2" />
                                Coupons ({coupons.length})
                            </Button>
                        </div>
                    </Col>
                </Row>

                {/* Search and Filters */}
                <Row className="mb-4">
                    <Col md={6}>
                        <div className="search-box">
                            <FaSearch className="search-icon" />
                            <input
                                type="text"
                                placeholder={`Search ${activeTab}...`}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                        </div>
                    </Col>
                    <Col md={3}>
                        {activeTab === 'orders' && (
                            <Form.Select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                            >
                                <option value="all">All Status</option>
                                <option value="PLACED">Placed</option>
                                <option value="SHIPPED">Shipped</option>
                                <option value="DELIVERED">Delivered</option>
                                <option value="CANCELLED">Cancelled</option>
                            </Form.Select>
                        )}
                    </Col>
                    <Col md={3} className="text-end">
                        <Button 
                            variant="outline-secondary" 
                            onClick={() => {
                                loadOrdersData();
                                loadLabBookingsData();
                                loadWishlistData();
                            }}
                            className="me-2"
                        >
                            <FaSync className="me-1" />
                            Refresh
                        </Button>
                        {activeTab === 'orders' && (
                            <Button variant="success" onClick={exportOrders}>
                                <FaDownload className="me-2" />
                                Export CSV
                            </Button>
                        )}
                        {activeTab === 'coupons' && (
                            <Button variant="primary" onClick={() => setShowCouponModal(true)}>
                                <FaPlus className="me-2" />
                                Add Coupon
                            </Button>
                        )}
                    </Col>
                </Row>

                {/* Orders Table */}
                {activeTab === 'orders' && (
                    <Card>
                        <Card.Header>
                            <h5 className="mb-0">Orders Management</h5>
                        </Card.Header>
                        <Card.Body className="p-0">
                            <div className="table-responsive">
                                <Table hover className="mb-0">
                                    <thead>
                                        <tr>
                                            <th>Order #</th>
                                            <th>Customer</th>
                                            <th>Status</th>
                                            <th>Payment</th>
                                            <th>Total</th>
                                            <th>Discount</th>
                                            <th>Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredOrders.map(order => (
                                            <tr key={order.id}>
                                                <td>
                                                    <strong>{order.orderNumber}</strong>
                                                </td>
                                                <td>
                                                    <div>
                                                        <div className="fw-bold">{order.customerName}</div>
                                                        <small className="text-muted">{order.email}</small>
                                                    </div>
                                                </td>
                                                <td>
                                                    {getStatusBadge(order.status)}
                                                </td>
                                                <td>
                                                    <span className="payment-method">
                                                        {getPaymentMethodIcon(order.paymentMethod)} {order.paymentMethod}
                                                    </span>
                                                </td>
                                                <td>
                                                    <strong>₹{order.total.toFixed(2)}</strong>
                                                </td>
                                                <td>
                                                    {order.discount > 0 ? (
                                                        <span className="text-success">
                                                            -₹{order.discount.toFixed(2)}
                                                            {order.couponCode && (
                                                                <small className="d-block text-muted">
                                                                    ({order.couponCode})
                                                                </small>
                                                            )}
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted">No discount</span>
                                                    )}
                                                </td>
                                                <td>
                                                    {new Date(order.createdAt).toLocaleDateString()}
                                                </td>
                                                <td>
                                                    <div className="action-buttons">
                                                        <Button
                                                            variant="outline-primary"
                                                            size="sm"
                                                            onClick={() => {/* View order details */}}
                                                        >
                                                            <FaEye />
                                                        </Button>
                                                        {order.status === 'PLACED' && (
                                                            <Button
                                                                variant="outline-success"
                                                                size="sm"
                                                                onClick={() => handleStatusUpdate(order.id, 'SHIPPED')}
                                                            >
                                                                Ship
                                                            </Button>
                                                        )}
                                                        {order.status === 'SHIPPED' && (
                                                            <Button
                                                                variant="outline-success"
                                                                size="sm"
                                                                onClick={() => handleStatusUpdate(order.id, 'DELIVERED')}
                                                            >
                                                                Deliver
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </div>
                        </Card.Body>
                    </Card>
                )}

                {/* Lab Bookings Table */}
                {activeTab === 'lab-bookings' && (
                    <Card>
                        <Card.Header>
                            <h5 className="mb-0">Lab Bookings Management</h5>
                        </Card.Header>
                        <Card.Body className="p-0">
                            {labBookings.length === 0 ? (
                                <div className="text-center p-4">
                                    <FaFlask size={48} className="text-muted mb-3" />
                                    <h5>No Lab Bookings Found</h5>
                                    <p className="text-muted">Lab bookings will appear here when users book tests.</p>
                                </div>
                            ) : (
                                <Table responsive hover className="mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Booking ID</th>
                                            <th>Test Name</th>
                                            <th>Patient Name</th>
                                            <th>Date & Time</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {labBookings.map((booking) => (
                                            <tr key={booking.id}>
                                                <td>
                                                    <strong>#{booking.id}</strong>
                                                </td>
                                                <td>{booking.test_name}</td>
                                                <td>{booking.patient_name}</td>
                                                <td>
                                                    <div>
                                                        <div>{new Date(booking.date).toLocaleDateString()}</div>
                                                        <small className="text-muted">{booking.time_slot}</small>
                                                    </div>
                                                </td>
                                                <td>
                                                    <strong>₹{booking.total_amount}</strong>
                                                </td>
                                                <td>
                                                    <Badge bg="success">{booking.status}</Badge>
                                                </td>
                                                <td>
                                                    <Button
                                                        variant="outline-primary"
                                                        size="sm"
                                                        className="me-2"
                                                        onClick={() => console.log('View booking:', booking)}
                                                    >
                                                        <FaEye />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            )}
                        </Card.Body>
                    </Card>
                )}

                {/* Wishlist Table */}
                {activeTab === 'wishlist' && (
                    <Card>
                        <Card.Header>
                            <h5 className="mb-0">Wishlist Management</h5>
                        </Card.Header>
                        <Card.Body className="p-0">
                            {wishlistData.length === 0 ? (
                                <div className="text-center p-4">
                                    <FaHeart size={48} className="text-muted mb-3" />
                                    <h5>No Wishlist Items Found</h5>
                                    <p className="text-muted">Wishlist items will appear here when users add products to their wishlist.</p>
                                </div>
                            ) : (
                                <Table responsive hover className="mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Item ID</th>
                                            <th>Product Name</th>
                                            <th>Price</th>
                                            <th>Image</th>
                                            <th>Added Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {wishlistData.map((item) => (
                                            <tr key={item.id}>
                                                <td>
                                                    <strong>#{item.id}</strong>
                                                </td>
                                                <td>
                                                    <div>
                                                        <div className="fw-bold">{item.product?.name || 'Unknown Product'}</div>
                                                        <small className="text-muted">Product ID: {item.product?.id || 'N/A'}</small>
                                                    </div>
                                                </td>
                                                <td>
                                                    <strong>₹{item.product?.price || '0.00'}</strong>
                                                </td>
                                                <td>
                                                    {item.product?.image ? (
                                                        <img 
                                                            src={item.product.image} 
                                                            alt={item.product.name}
                                                            style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                                            className="rounded"
                                                        />
                                                    ) : (
                                                        <div className="bg-light rounded d-flex align-items-center justify-content-center" 
                                                             style={{ width: '40px', height: '40px' }}>
                                                            <FaHeart className="text-muted" />
                                                        </div>
                                                    )}
                                                </td>
                                                <td>
                                                    {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Unknown'}
                                                </td>
                                                <td>
                                                    <Button
                                                        variant="outline-primary"
                                                        size="sm"
                                                        className="me-2"
                                                        onClick={() => console.log('View wishlist item:', item)}
                                                    >
                                                        <FaEye />
                                                    </Button>
                                                    <Button
                                                        variant="outline-danger"
                                                        size="sm"
                                                        onClick={() => console.log('Remove from wishlist:', item)}
                                                    >
                                                        <FaTrash />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            )}
                        </Card.Body>
                    </Card>
                )}

                {/* Coupons Table */}
                {activeTab === 'coupons' && (
                    <Card>
                        <Card.Header>
                            <h5 className="mb-0">Coupons Management</h5>
                        </Card.Header>
                        <Card.Body className="p-0">
                            <div className="table-responsive">
                                <Table hover className="mb-0">
                                    <thead>
                                        <tr>
                                            <th>Code</th>
                                            <th>Type</th>
                                            <th>Value</th>
                                            <th>Min Amount</th>
                                            <th>Usage</th>
                                            <th>Status</th>
                                            <th>Valid Until</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredCoupons.map(coupon => (
                                            <tr key={coupon.id}>
                                                <td>
                                                    <strong className="coupon-code">{coupon.code}</strong>
                                                </td>
                                                <td>
                                                    <Badge bg={coupon.type === 'PERCENTAGE' ? 'info' : 'warning'}>
                                                        {coupon.type}
                                                    </Badge>
                                                </td>
                                                <td>
                                                    {coupon.type === 'PERCENTAGE' 
                                                        ? `${coupon.value}%` 
                                                        : `₹${coupon.value}`
                                                    }
                                                </td>
                                                <td>₹{coupon.minAmount}</td>
                                                <td>
                                                    {coupon.usageCount}/{coupon.maxUsage}
                                                </td>
                                                <td>
                                                    <Badge bg={coupon.isActive ? 'success' : 'secondary'}>
                                                        {coupon.isActive ? 'Active' : 'Inactive'}
                                                    </Badge>
                                                </td>
                                                <td>
                                                    {new Date(coupon.validTo).toLocaleDateString()}
                                                </td>
                                                <td>
                                                    <div className="action-buttons">
                                                        <Button
                                                            variant="outline-primary"
                                                            size="sm"
                                                            onClick={() => setEditingCoupon(coupon)}
                                                        >
                                                            <FaEdit />
                                                        </Button>
                                                        <Button
                                                            variant={coupon.isActive ? 'outline-warning' : 'outline-success'}
                                                            size="sm"
                                                            onClick={() => handleCouponToggle(coupon.id)}
                                                        >
                                                            {coupon.isActive ? 'Deactivate' : 'Activate'}
                                                        </Button>
                                                        <Button
                                                            variant="outline-danger"
                                                            size="sm"
                                                            onClick={() => handleDeleteCoupon(coupon.id)}
                                                        >
                                                            <FaTrash />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </div>
                        </Card.Body>
                    </Card>
                )}
            </Container>
        </div>
    );
}

export default AdminPanel;
