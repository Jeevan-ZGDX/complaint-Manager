import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

const VictimComplaint = () => {
  const navigate = useNavigate();
  const { account, connectWallet, isConnecting, logout } = useAuth();
  
  const [formData, setFormData] = useState({
    victimName: "",
    victimPhone: "",
    victimEmail: "",
    complaintDescription: "",
    incidentLocation: "",
    latitude: "",
    longitude: "",
  });

  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Get geolocation on component mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
          setFormData((prev) => ({
            ...prev,
            latitude: latitude.toFixed(6),
            longitude: longitude.toFixed(6),
          }));
          
          // Reverse geocode to get address
          try {
            const address = await reverseGeocode(latitude, longitude);
            setFormData((prev) => ({
              ...prev,
              incidentLocation: address,
            }));
          } catch (error) {
            console.error("Reverse geocoding failed:", error);
          }
          
          setLocationError("");
        },
        (error) => {
          setLocationError(
            "Unable to get your location. Please allow location access or enter manually."
          );
          console.error("Geolocation error:", error);
        }
      );
    } else {
      setLocationError("Geolocation is not supported by your browser.");
    }
  }, []);

  // Reverse geocoding function using OpenStreetMap Nominatim (free, open source)
  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'De-FIR-Complaint-System/1.0'
          }
        }
      );
      
      if (!response.ok) {
        throw new Error('Geocoding service unavailable');
      }
      
      const data = await response.json();
      
      if (data && data.display_name) {
        return data.display_name;
      } else {
        return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      }
    } catch (error) {
      console.error("Reverse geocoding error:", error);
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  };

  // Forward geocoding function for when users enter addresses
  const forwardGeocode = async (address) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
        {
          headers: {
            'User-Agent': 'De-FIR-Complaint-System/1.0'
          }
        }
      );
      
      if (!response.ok) {
        throw new Error('Geocoding service unavailable');
      }
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        const result = data[0];
        return {
          latitude: parseFloat(result.lat),
          longitude: parseFloat(result.lon),
          display_name: result.display_name
        };
      }
    } catch (error) {
      console.error("Forward geocoding error:", error);
      return null;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLocationBlur = async () => {
    // If user entered a location manually, try to get coordinates
    if (formData.incidentLocation && !formData.latitude && !formData.longitude) {
      const geocoded = await forwardGeocode(formData.incidentLocation);
      if (geocoded) {
        setFormData((prev) => ({
          ...prev,
          latitude: geocoded.latitude.toFixed(6),
          longitude: geocoded.longitude.toFixed(6),
          incidentLocation: geocoded.display_name, // Update with full address
        }));
        setLocation({ latitude: geocoded.latitude, longitude: geocoded.longitude });
      }
    }
  };

  const handleConnectWallet = async () => {
    await connectWallet();
  };

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();

    if (!account) {
      alert("Please connect your wallet first!");
      return;
    }

    if (!formData.victimName || !formData.complaintDescription) {
      alert("Please fill in all required fields");
      return;
    }

    setSubmitting(true);

    try {
      // Prepare data
      const complaintPayload = {
        victim: formData.victimName,
        victimPhone: formData.victimPhone,
        victimEmail: formData.victimEmail,
        description: formData.complaintDescription,
        incidentLocation: formData.incidentLocation,
        latitude: formData.latitude,
        longitude: formData.longitude,
        reportedBy: account,
        timestamp: new Date().toISOString(),
      };

      // Submit to backend
      const response = await axios.post(
        "http://localhost:5000/fir/complaint",
        complaintPayload
      );

      if (response.data) {
        setSuccess(true);
        setTimeout(() => {
          navigate("/victim/status");
        }, 2000);
      }
    } catch (error) {
      console.error("Error submitting complaint:", error);
      alert("Error submitting complaint. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <VictimContainer>
      {/* Navbar */}
      <Navbar>
        <NavContainer>
          <Logo onClick={() => navigate("/victim/complaint")}>
            👤 Citizen Complaint Portal
          </Logo>
          <NavLinks>
            {account ? (
              <>
                <WalletDisplay>
                  {`${account.slice(0, 6)}...${account.slice(-4)}`}
                </WalletDisplay>
                <LogoutBtn onClick={handleLogout}>Logout</LogoutBtn>
              </>
            ) : (
              <ConnectBtn onClick={handleConnectWallet} disabled={isConnecting}>
                {isConnecting ? "Connecting..." : "Connect Wallet"}
              </ConnectBtn>
            )}
          </NavLinks>
        </NavContainer>
      </Navbar>

      {success && (
        <SuccessMessage>
          ✅ Complaint submitted successfully! Redirecting...
        </SuccessMessage>
      )}

      <MainContent>
        <HeaderSection>
          <h1>🔔 File a Complaint</h1>
          <p>Report an incident securely with automatic location tracking</p>
        </HeaderSection>

        <FormContainer>
          <form onSubmit={handleSubmitComplaint}>
            {/* Personal Information Section */}
            <FormSection>
              <SectionTitle>📋 Your Information</SectionTitle>

              <FormGroup>
                <Label>Full Name *</Label>
                <Input
                  type="text"
                  name="victimName"
                  value={formData.victimName}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label>Phone Number</Label>
                <Input
                  type="tel"
                  name="victimPhone"
                  value={formData.victimPhone}
                  onChange={handleInputChange}
                  placeholder="Enter your phone number"
                />
              </FormGroup>

              <FormGroup>
                <Label>Email Address</Label>
                <Input
                  type="email"
                  name="victimEmail"
                  value={formData.victimEmail}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                />
              </FormGroup>
            </FormSection>

            {/* Complaint Details Section */}
            <FormSection>
              <SectionTitle>📝 Complaint Details</SectionTitle>

              <FormGroup>
                <Label>Complaint Description *</Label>
                <TextArea
                  name="complaintDescription"
                  value={formData.complaintDescription}
                  onChange={handleInputChange}
                  placeholder="Describe the incident in detail..."
                  rows="6"
                  required
                />
              </FormGroup>
            </FormSection>

            {/* Location Section */}
            <FormSection>
              <SectionTitle>📍 Incident Location</SectionTitle>

              {locationError && <LocationWarning>{locationError}</LocationWarning>}

              <FormGroup>
                <Label>Location Name</Label>
                <Input
                  type="text"
                  name="incidentLocation"
                  value={formData.incidentLocation}
                  onChange={handleInputChange}
                  onBlur={handleLocationBlur}
                  placeholder="Where did the incident occur? (auto-filled from GPS or enter manually)"
                />
              </FormGroup>

              <CoordinatesContainer>
                <FormGroup>
                  <Label>Latitude</Label>
                  <Input
                    type="number"
                    name="latitude"
                    value={formData.latitude}
                    onChange={handleInputChange}
                    placeholder="Latitude"
                    step="0.000001"
                    readOnly
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Longitude</Label>
                  <Input
                    type="number"
                    name="longitude"
                    value={formData.longitude}
                    onChange={handleInputChange}
                    placeholder="Longitude"
                    step="0.000001"
                    readOnly
                  />
                </FormGroup>
              </CoordinatesContainer>

              {location && (
                <LocationInfo>
                  ✅ Location captured: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                </LocationInfo>
              )}
            </FormSection>

            {/* Submit Button */}
            <ButtonGroup>
              <SubmitBtn disabled={!account || submitting}>
                {submitting
                  ? "Submitting..."
                  : account
                  ? "Submit Complaint"
                  : "Connect Wallet First"}
              </SubmitBtn>
              <CancelBtn type="button" onClick={() => navigate("/victim/dashboard")}>
                Cancel
              </CancelBtn>
            </ButtonGroup>
          </form>
        </FormContainer>

        <InfoBox>
          <h3>ℹ️ Important Information</h3>
          <ul>
            <li>Your complaint will be securely stored on the blockchain</li>
            <li>Location data will be automatically captured for verification</li>
            <li>You will receive updates on your complaint status</li>
            <li>All information is confidential and protected</li>
          </ul>
        </InfoBox>
      </MainContent>
    </VictimContainer>
  );
};

export default VictimComplaint;

const VictimContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
`;

const Navbar = styled.nav`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 1rem 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  position: sticky;
  top: 0;
  z-index: 1000;
`;

const NavContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Logo = styled.div`
  color: white;
  font-size: 1.3rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: scale(1.05);
  }
`;

const NavLinks = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
`;

const WalletDisplay = styled.div`
  background: rgba(255, 255, 255, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  color: white;
  font-size: 0.9rem;
  font-weight: 600;
`;

const ConnectBtn = styled.button`
  background: #4CAF50;
  border: none;
  color: white;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover:not(:disabled) {
    background: #45a049;
    transform: translateY(-2px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const LogoutBtn = styled.button`
  background: #ff6b6b;
  border: none;
  color: white;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    background: #ff5252;
    transform: translateY(-2px);
  }
`;

const SuccessMessage = styled.div`
  background: #4CAF50;
  color: white;
  padding: 1rem;
  text-align: center;
  font-weight: 600;
  animation: slideDown 0.5s ease-out;

  @keyframes slideDown {
    from {
      transform: translateY(-100%);
    }
    to {
      transform: translateY(0);
    }
  }
`;

const MainContent = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem;
`;

const HeaderSection = styled.div`
  text-align: center;
  margin-bottom: 2rem;

  h1 {
    color: #333;
    font-size: 2rem;
    margin: 0 0 0.5rem 0;
  }

  p {
    color: #666;
    font-size: 1rem;
    margin: 0;
  }
`;

const FormContainer = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
`;

const FormSection = styled.div`
  margin-bottom: 2rem;

  &:last-of-type {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h2`
  color: #333;
  font-size: 1.2rem;
  margin: 0 0 1.5rem 0;
  padding-bottom: 1rem;
  border-bottom: 2px solid #667eea;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const Label = styled.label`
  display: block;
  color: #333;
  font-weight: 600;
  margin-bottom: 0.5rem;
  font-size: 0.95rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.8rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &:disabled {
    background: #f5f5f5;
    cursor: not-allowed;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 0.8rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 0.8rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  font-family: inherit;
  transition: all 0.3s ease;
  box-sizing: border-box;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const CoordinatesContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
`;

const LocationWarning = styled.div`
  background: #fff3cd;
  color: #856404;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  border: 1px solid #ffc107;
`;

const LocationInfo = styled.div`
  background: #d4edda;
  color: #155724;
  padding: 0.8rem;
  border-radius: 8px;
  border: 1px solid #c3e6cb;
  margin-top: 0.5rem;
  font-weight: 600;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 2rem;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const SubmitBtn = styled.button`
  flex: 1;
  padding: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const CancelBtn = styled.button`
  flex: 1;
  padding: 1rem;
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: #f5f5f5;
    transform: translateY(-2px);
  }
`;

const InfoBox = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

  h3 {
    color: #333;
    margin-top: 0;
  }

  ul {
    color: #666;
    line-height: 1.8;
    padding-left: 1.5rem;

    li {
      margin-bottom: 0.5rem;
    }
  }
`;
