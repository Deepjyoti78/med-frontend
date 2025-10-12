import React, { useState, useRef, useEffect } from "react";
import { Button, Spinner } from "react-bootstrap";

function OtpInput({ length = 6, onOtpSubmit = () => {}, isLoading = false }) {
  const [otp, setOtp] = useState(new Array(length).fill(""));
  const inputRefs = useRef([]);

  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (index, e) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    const newOtp = [...otp];
    newOtp[index] = value.substring(0, 1);
    setOtp(newOtp);

    if (value && index < length - 1 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }

    const filledOtp = newOtp.join("");
    if (filledOtp.length === length) {
      onOtpSubmit(filledOtp);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0 && inputRefs.current[index - 1]) {
      inputRefs.current[index - 1].focus();
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-center gap-2 mb-4">
        {otp.map((digit, index) => (
          <input
            key={index}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={digit}
            maxLength={1}
            ref={(el) => (inputRefs.current[index] = el)}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className="otpInput"
            style={{
              width: "40px",
              height: "40px",
              textAlign: "center",
              fontSize: "18px",
              border: "1px solid #0552aa",
              borderRadius: "4px",
              backgroundColor: isLoading ? "#f8f9fa" : "white"
            }}
            disabled={isLoading}
          />
        ))}
      </div>

      <div className="d-grid">
        <Button 
          style={{
            backgroundColor: "#0552aa",
            fontWeight: "600"
          }}
          disabled={isLoading || otp.join("").length !== length}
        >
          {isLoading ? (
            <>
              <Spinner
                as="span"
                animation="border"
                size="sm"
                role="status"
                aria-hidden="true"
                className="me-2"
              />
              Verifying...
            </>
          ) : (
            "Verify OTP"
          )}
        </Button>
      </div>
    </div>
  );
}

export default OtpInput;