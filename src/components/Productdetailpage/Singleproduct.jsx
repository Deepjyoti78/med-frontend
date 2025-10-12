import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { IoCartOutline } from "react-icons/io5";
import Relatedproduct from "./Relatedproduct";
import { useApiData } from "../../context/Datacontext.jsx";
import WishlistButton from "../common/WishlistButton";


const Singleproduct = () => {
    const params = useParams();
    const { ProductJsonData, selectedProductId } = useApiData();
    const [product, setProduct] = useState(null);

    useEffect(() => {
        const loadProduct = async () => {
            // Prefer context data
            let products = ProductJsonData;
            if (!products || products.length === 0) {
                try {
                    const res = await axios.get("/jsonData/Product.json");
                    products = res.data;
                } catch (err) {
                    console.error("Failed to load product JSON:", err);
                    products = [];
                }
            }

            const id = params.id || selectedProductId;
            const found = (products || []).find(p => String(p.id) === String(id));
            setProduct(found || null);
        };

        loadProduct();
    }, [params.id, ProductJsonData, selectedProductId]);

    if (!product) {
        return <div className="container mt-5">Product not found or loading...</div>;
    }

    return (
        <div className="SinglePage container mt-5 mb-5">
            <div className="row">
                <div className="col-md-6">
                    <div>
                        <div className=" SinglePageSection">
                            <div className="SinglePageImg">
                                <div className="Innerimg"><img src={product.image || "/Img/productitem.png"} alt="" /></div>
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="row">
                                <div className="col-md-4" style={{width:"180px"}}>
                                    <div className="BackImg SinglePageSection" style={{ borderRadius: "10px" }}>
                                        <div className="SinglePageImg">
                                            <div className="Innerimg" style={{ width: "100px", height: "150px" }}><img src={product.image || "/Img/productitem.png"} alt="" /></div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-4" style={{width:"180px"}}>
                                    <div className="BackImg SinglePageSection">
                                        <div className="SinglePageImg">
                                            <div className="Innerimg" style={{ width: "100px", height: "150px" }}><img src={product.image || "/Img/productitem.png"} alt="" /></div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-4" style={{width:"180px"}}>
                                    <div className="BackImg SinglePageSection">
                                        <div className="SinglePageImg">
                                            <div className="Innerimg" style={{ width: "100px", height: "150px" }}><img src={product.image || "/Img/productitem.png"} alt="" /></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className=" ProductDetail col-md-6 mb-4">
                     <div className="SinglePageTxt">
                            <h1 style={{ color: "#00254E" }}>{product.name || product.title}</h1>
                            <span>{product.category || "Category"}</span>
                            <p style={{ color: "#00254E" }}>{product.description || "No description available."}</p>
                            <div className="SinglePagePrice">
                                <span className="SinglePageNewPrice">₹{product.price}</span>
                                {product.old_price && <span className="SinglePageOldPrice">₹{product.old_price}</span>}
                            </div>

                            <div className="d-flex gap-3 align-items-center">
                                <button className="btn"><span><IoCartOutline /></span>Add To cart</button>
                                <WishlistButton product={product} size={24} />
                            </div>
                        </div>
                </div>
            </div>

            <div className="mt-4">
                <Relatedproduct />
            </div>
        </div>
    )
}

export default Singleproduct