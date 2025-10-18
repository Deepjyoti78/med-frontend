import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { FaFacebookF, FaXTwitter, FaYoutube, FaLinkedinIn } from "react-icons/fa6";
import logo from "/Img/logo.png"; 

const Footer = () => {
  return (
    <footer className="modern-footer">
      <Container>
        <Row className="footer-content">
          <Col md={3} sm={6} xs={12} className="footer-column">
            <h6 className="footer-heading">About Pubali Healthcare</h6>
            <ul className="footer-links">
              <li><a href="#">About us</a></li>
              <li><a href="#">FAQs</a></li>
              <li><a href="#">Contact us</a></li>
              <li><a href="#">Privacy Policy</a></li>
            </ul>
          </Col>

          <Col md={3} sm={6} xs={12} className="footer-column">
            <h6 className="footer-heading">Lab Tests at Home</h6>
            <ul className="footer-links">
              <li><a href="#">Urine Culture Test</a></li>
              <li><a href="#">D Dimer Test</a></li>
              <li><a href="#">Hemogram Test</a></li>
              <li><a href="#">Lipid Profile Test</a></li>
              <li><a href="#">RT PCR Test At Home</a></li>
            </ul>
          </Col>

          <Col md={3} sm={6} xs={12} className="footer-column">
            <h6 className="footer-heading">Popular Products</h6>
            <ul className="footer-links">
              <li><a href="#">Fertility</a></li>
              <li><a href="#">Ovulation</a></li>
              <li><a href="#">First Trimester</a></li>
              <li><a href="#">Third Trimester</a></li>
              <li><a href="#">Labour</a></li>
              <li><a href="#">Breastfeeding & Formula</a></li>
            </ul>
          </Col>

          <Col md={3} sm={6} xs={12} className="footer-column">
            <h6 className="footer-heading">Product Categories</h6>
            <ul className="footer-links">
              <li><a href="#">View All Categories</a></li>
              <li><a href="#">Health Devices</a></li>
              <li><a href="#">Personal Care</a></li>
              <li><a href="#">Baby Care</a></li>
              <li><a href="#">Nutrition</a></li>
              <li><a href="#">Beauty Skin Care</a></li>
            </ul>
          </Col>
        </Row>

        <hr className="footer-divider" />

        <Row className="footer-bottom">
          <Col md={6} sm={12} className="footer-bottom-left">
            <img src={logo} alt="Pubali Healthcare" width="80" className="footer-logo" />
            <small className="footer-copyright">© 2024 Pubali Healthcare. All rights reserved.</small>
          </Col>
          <Col md={6} sm={12} className="footer-bottom-right">
            <span className="footer-social-label">Find us on</span>
            <div className="footer-social-links">
              <a href="#" className="social-link"><FaFacebookF /></a>
              <a href="#" className="social-link"><FaXTwitter /></a>
              <a href="#" className="social-link"><FaYoutube /></a>
              <a href="#" className="social-link"><FaLinkedinIn /></a>
            </div>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
