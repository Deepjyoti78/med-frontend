import React, { useState } from "react";
import { Card, Button, Form, Tabs, Tab } from "react-bootstrap";

function PaymentPage() {
  const [key, setKey] = useState("cod"); // default tab
  const [formData, setFormData] = useState({
    name: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (key === "cod") {
      alert("Order placed with Cash on Delivery ✅");
    } else {
      alert("Payment processed successfully! ✅");
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center ">
      <Card style={{ width: "500px", padding: "20px", border:"none" }}>
        <h3 className="text-center mb-5 mt-3">Select Payment Method</h3>

        <Tabs
          id="payment-tabs"
          activeKey={key}
          onSelect={(k) => setKey(k)}
          className="mb-3"
        >
          {/* COD Tab */}
          <Tab eventKey="cod" title="Cash on Delivery">
            <p className="mt-3">
              Pay with cash when your order is delivered at your doorstep.
            </p>
            <Button
              className="w-100 mt-3"
              variant="success"
              onClick={handleSubmit}
            >
              Place Order (COD)
            </Button>
          </Tab>

          {/* Online Payment Tab */}
          <Tab eventKey="online" title="Online Payment">
            <Form onSubmit={handleSubmit} className="mt-3">
              <Form.Group className="mb-3">
                <Form.Label>Cardholder Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  placeholder="Enter name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Card Number</Form.Label>
                <Form.Control
                  type="text"
                  name="cardNumber"
                  placeholder="1234 5678 9012 3456"
                  value={formData.cardNumber}
                  onChange={handleChange}
                  required
                  maxLength="16"
                />
              </Form.Group>

              <div className="d-flex justify-content-between">
                <Form.Group className="mb-3 w-50 me-2">
                  <Form.Label>Expiry Date</Form.Label>
                  <Form.Control
                    type="text"
                    name="expiry"
                    placeholder="MM/YY"
                    value={formData.expiry}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3 w-50">
                  <Form.Label>CVV</Form.Label>
                  <Form.Control
                    type="password"
                    name="cvv"
                    placeholder="***"
                    value={formData.cvv}
                    onChange={handleChange}
                    required
                    maxLength="3"
                  />
                </Form.Group>
              </div>

              <Button type="submit" className="w-100" variant="success">
                Pay Now
              </Button>
            </Form>
          </Tab>
        </Tabs>
      </Card>
    </div>
  );
}

export default PaymentPage;
