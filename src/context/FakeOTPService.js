// Mock OTP service for development and testing
const FAKE_OTP_MODE = true; // Toggle this to switch between fake and real OTP service
const MOCK_USER = {
    name: "User",
    phone: "",
    email: "",
    isVerified: false
};

// Store OTPs in memory (only for development)
const otpStore = new Map();

export const generateOTP = (phoneNumber) => {
    if (!FAKE_OTP_MODE) {
        throw new Error("Fake OTP mode is disabled");
    }

    // Generate a 6-digit OTP (or use fixed OTP for testing)
    const otp = "123456"; // For testing, using fixed OTP
    // const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP for verification
    otpStore.set(phoneNumber, {
        otp,
        generatedAt: new Date(),
        attempts: 0
    });

    // Log OTP to console for testing
    console.log("⚙️ FAKE OTP MODE ACTIVE");
    console.log(`📱 Phone: ${phoneNumber}`);
    console.log(`🔐 OTP: ${otp}`);

    return {
        success: true,
        message: "Fake OTP sent successfully"
    };
};

export const verifyOTP = (phoneNumber, userOTP) => {
    if (!FAKE_OTP_MODE) {
        throw new Error("Fake OTP mode is disabled");
    }

    const storedData = otpStore.get(phoneNumber);
    
    if (!storedData) {
        return {
            success: false,
            message: "No OTP was generated for this number"
        };
    }

    // Increment attempt counter
    storedData.attempts += 1;

    // Check if too many attempts
    if (storedData.attempts > 3) {
        otpStore.delete(phoneNumber); // Clear the OTP
        return {
            success: false,
            message: "Too many attempts. Please request a new OTP"
        };
    }

    // Check if OTP is expired (5 minutes validity)
    const now = new Date();
    const validityPeriod = 5 * 60 * 1000; // 5 minutes in milliseconds
    if (now - storedData.generatedAt > validityPeriod) {
        otpStore.delete(phoneNumber);
        return {
            success: false,
            message: "OTP has expired. Please request a new one"
        };
    }

    // Verify OTP
    if (storedData.otp === userOTP) {
        otpStore.delete(phoneNumber); // Clear after successful verification
        MOCK_USER.phone = phoneNumber;
        MOCK_USER.isVerified = true;
        return {
            success: true,
            message: "OTP verified successfully",
            user: { 
                ...MOCK_USER,
                mobile: phoneNumber,
                name: '', // Let the login process handle the name
                email: `user${phoneNumber.slice(-4)}@example.com`
            }
        };
    }

    return {
        success: false,
        message: "Invalid OTP"
    };
};

export const clearOTP = (phoneNumber) => {
    otpStore.delete(phoneNumber);
};

export const getMockUser = () => {
    return MOCK_USER;
};