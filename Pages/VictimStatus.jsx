import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

const VictimStatus = () => {
  const navigate = useNavigate();
  const { account, logout } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await axios.get("http://localhost:5000/fir/logs");
      if (Array.isArray(response.data)) {
        setComplaints(response.data);
      }
    } catch (error) {
      console.error("Error fetching complaints:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <VictimStatusContainer>
      {/* Navbar */}
      <Navbar>
        <NavContainer>
          <Logo onClick={() => navigate("/victim/status")}>
            👤 My Complaints
          </Logo>
          <NavLinks>
            <NavLink onClick={() => navigate("/victim/complaint")}>
              + File New Complaint
            </NavLink>
            {account && <WalletDisplay>{`${account.slice(0, 6)}...${account.slice(-4)}`}</WalletDisplay>}
            <LogoutBtn onClick={handleLogout}>Logout</LogoutBtn>
          </NavLinks>
        </NavContainer>
      </Navbar>

      <MainContent>
        <HeaderSection>
          <h1>📊 Your Complaint Status</h1>
          <p>Track all your filed complaints and their current status</p>
        </HeaderSection>

        {loading ? (
          <LoadingBox>Loading your complaints...</LoadingBox>
        ) : complaints.length === 0 ? (
          <EmptyState>
            <EmptyIcon>📭</EmptyIcon>
            <EmptyText>No complaints filed yet</EmptyText>
            <EmptySubtext>Click "File New Complaint" to get started</EmptySubtext>
            <EmptyBtn onClick={() => navigate("/victim/complaint")}>
              File Your First Complaint
            </EmptyBtn>
          </EmptyState>
        ) : (
          <ComplaintsGrid>
            {complaints.map((complaint, idx) => (
              <ComplaintCard key={idx}>
                <CardHeader>
                  <FIRId>{complaint.firId}</FIRId>
                  <StatusBadge $status={complaint.caseStatus || "open"}>
                    {(complaint.caseStatus || "open").toUpperCase()}
                  </StatusBadge>
                </CardHeader>

                <CardBody>
                  <InfoRow>
                    <Label>Victim:</Label>
                    <Value>{complaint.victim || "N/A"}</Value>
                  </InfoRow>

                  <InfoRow>
                    <Label>Filed:</Label>
                    <Value>
                      {new Date(complaint.timestamp).toLocaleDateString()}
                    </Value>
                  </InfoRow>

                  <InfoRow>
                    <Label>Evidence Count:</Label>
                    <Value>{complaint.evidence?.length || 0} files</Value>
                  </InfoRow>

                  {complaint.latitude && complaint.longitude && (
                    <LocationRow>
                      <Label>📍 Location:</Label>
                      <LocationLink
                        href={`https://maps.google.com/?q=${complaint.latitude},${complaint.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View on Map
                      </LocationLink>
                    </LocationRow>
                  )}

                  <DescriptionRow>
                    <Label>Description:</Label>
                    <Description>{complaint.description || "N/A"}</Description>
                  </DescriptionRow>
                </CardBody>

                <CardFooter>
                  <ViewBtn onClick={() => navigate(`/admin/logs`)}>
                    View Details
                  </ViewBtn>
                </CardFooter>
              </ComplaintCard>
            ))}
          </ComplaintsGrid>
        )}
      </MainContent>
    </VictimStatusContainer>
  );
};

export default VictimStatus;

const VictimStatusContainer = styled.div`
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

  @media (max-width: 768px) {
    flex-wrap: wrap;
    gap: 1rem;
  }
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
  gap: 1.5rem;
  align-items: center;

  @media (max-width: 768px) {
    gap: 0.5rem;
    width: 100%;
    justify-content: flex-end;
  }
`;

const NavLink = styled.button`
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-2px);
  }
`;

const WalletDisplay = styled.div`
  background: rgba(255, 255, 255, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  color: white;
  font-size: 0.85rem;
  font-weight: 600;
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

const MainContent = styled.div`
  max-width: 1200px;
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

const LoadingBox = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  text-align: center;
  color: #666;
  font-size: 1.1rem;
`;

const EmptyState = styled.div`
  background: white;
  border-radius: 15px;
  padding: 3rem 2rem;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
`;

const EmptyIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
`;

const EmptyText = styled.h2`
  color: #333;
  font-size: 1.5rem;
  margin: 0;
`;

const EmptySubtext = styled.p`
  color: #666;
  margin: 0.5rem 0 2rem;
`;

const EmptyBtn = styled.button`
  padding: 0.8rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
  }
`;

const ComplaintsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;
`;

const ComplaintCard = styled.div`
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 30px rgba(102, 126, 234, 0.2);
  }
`;

const CardHeader = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const FIRId = styled.div`
  font-weight: 600;
  font-size: 1.1rem;
`;

const StatusBadge = styled.span`
  background: ${props => {
    switch(props.$status) {
      case 'open': return '#e3f2fd';
      case 'in-progress': return '#fff3e0';
      case 'under-evaluation': return '#f3e5f5';
      case 'concluded': return '#e8f5e9';
      default: return '#f5f5f5';
    }
  }};
  color: ${props => {
    switch(props.$status) {
      case 'open': return '#1976d2';
      case 'in-progress': return '#f57c00';
      case 'under-evaluation': return '#7b1fa2';
      case 'concluded': return '#388e3c';
      default: return '#333';
    }
  }};
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
`;

const CardBody = styled.div`
  padding: 1.5rem;
`;

const InfoRow = styled.div`
  margin-bottom: 1rem;
  display: flex;
  justify-content: space-between;
`;

const Label = styled.span`
  color: #666;
  font-weight: 600;
`;

const Value = styled.span`
  color: #333;
`;

const LocationRow = styled.div`
  margin-bottom: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const LocationLink = styled.a`
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    color: #764ba2;
    text-decoration: underline;
  }
`;

const DescriptionRow = styled.div`
  margin-bottom: 1rem;
`;

const Description = styled.p`
  color: #666;
  margin: 0.5rem 0 0;
  line-height: 1.5;
  font-size: 0.95rem;
`;

const CardFooter = styled.div`
  padding: 1rem 1.5rem;
  background: #f9f9f9;
  border-top: 1px solid #eee;
`;

const ViewBtn = styled.button`
  width: 100%;
  padding: 0.7rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(102, 126, 234, 0.3);
  }
`;
