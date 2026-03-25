import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Connect from "../Components/Connect";
import axios from "axios";

const AdminDashboard = () => {
  const { account, logout } = useAuth();
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAnalytics, setShowAnalytics] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      const response = await axios.get("http://localhost:5000/fir/logs");
      const logs = response.data || [];
      
      // Process analytics data
      const totalCases = logs.length;
      const openCases = logs.filter(log => log.caseStatus === 'open').length;
      const inProgressCases = logs.filter(log => log.caseStatus === 'in-progress').length;
      const underEvaluationCases = logs.filter(log => log.caseStatus === 'under-evaluation').length;
      const concludedCases = logs.filter(log => log.caseStatus === 'concluded').length;
      
      // Get recent updates (last 10 timeline entries)
      const recentUpdates = [];
      logs.forEach(log => {
        if (log.timeline && log.timeline.length > 0) {
          log.timeline.slice(0, 2).forEach(entry => { // Get last 2 entries per case
            recentUpdates.push({
              ...entry,
              firId: log.firId,
              victim: log.victim
            });
          });
        }
      });
      
      // Sort by timestamp (most recent first) and take top 10
      recentUpdates.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      const topRecentUpdates = recentUpdates.slice(0, 10);
      
      setAnalyticsData({
        totalCases,
        openCases,
        inProgressCases,
        underEvaluationCases,
        concludedCases,
        recentUpdates: topRecentUpdates
      });
    } catch (error) {
      console.error("Error fetching analytics data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const goToServices = () => {
    navigate("/admin/services");
  };

  const goToLogs = () => {
    navigate("/admin/logs");
  };

  const toggleAnalytics = () => {
    setShowAnalytics(!showAnalytics);
  };

  return (
    <AdminContainer>
      {/* Navbar */}
      <Navbar>
        <NavContainer>
          <Logo onClick={() => navigate("/admin/dashboard")}>
            👮‍♂️ Police Officer Portal
          </Logo>
          <NavLinks>
            <NavLink onClick={() => navigate("/admin/dashboard")}>Dashboard</NavLink>
            <NavLink onClick={goToServices}>Services</NavLink>
            <NavLink onClick={goToLogs}>Cases</NavLink>
            <WalletDisplay>
              {account && `${account.slice(0, 6)}...${account.slice(-4)}`}
            </WalletDisplay>
            <LogoutBtn onClick={handleLogout}>Logout</LogoutBtn>
          </NavLinks>
        </NavContainer>
      </Navbar>

      {/* Main Content */}
      <MainContent>
        <WelcomeSection>
          <h1>Welcome to Police Officer Portal</h1>
          <p>Manage complaints, track cases, and handle evidence securely</p>
        </WelcomeSection>

        <DashboardGrid>
          <Card onClick={goToServices}>
            <CardIcon>📝</CardIcon>
            <CardTitle>File Complaint</CardTitle>
            <CardDescription>Create new FIR or log complaint details</CardDescription>
          </Card>

          <Card onClick={goToLogs}>
            <CardIcon>📋</CardIcon>
            <CardTitle>Case Management</CardTitle>
            <CardDescription>View and manage all cases with evidence storage</CardDescription>
          </Card>

          <Card onClick={toggleAnalytics}>
            <CardIcon>📊</CardIcon>
            <CardTitle>Analytics</CardTitle>
            <CardDescription>View statistics and case insights</CardDescription>
          </Card>

          <Card>
            <CardIcon>⚙️</CardIcon>
            <CardTitle>Settings</CardTitle>
            <CardDescription>Manage account and system settings</CardDescription>
          </Card>
        </DashboardGrid>

        {showAnalytics && (
          <AnalyticsSection>
            <AnalyticsHeader>
              <h2>📊 Case Analytics Dashboard</h2>
              <CloseAnalyticsBtn onClick={toggleAnalytics}>✕</CloseAnalyticsBtn>
            </AnalyticsHeader>

            {loading ? (
              <LoadingMessage>Loading analytics...</LoadingMessage>
            ) : analyticsData ? (
              <AnalyticsContent>
                <StatsGrid>
                  <StatCard>
                    <StatNumber>{analyticsData.totalCases}</StatNumber>
                    <StatLabel>Total Cases</StatLabel>
                  </StatCard>
                  <StatCard status="open">
                    <StatNumber>{analyticsData.openCases}</StatNumber>
                    <StatLabel>Open Cases</StatLabel>
                  </StatCard>
                  <StatCard status="in-progress">
                    <StatNumber>{analyticsData.inProgressCases}</StatNumber>
                    <StatLabel>In Progress</StatLabel>
                  </StatCard>
                  <StatCard status="under-evaluation">
                    <StatNumber>{analyticsData.underEvaluationCases}</StatNumber>
                    <StatLabel>Under Evaluation</StatLabel>
                  </StatCard>
                  <StatCard status="concluded">
                    <StatNumber>{analyticsData.concludedCases}</StatNumber>
                    <StatLabel>Concluded</StatLabel>
                  </StatCard>
                </StatsGrid>

                <RecentUpdatesSection>
                  <h3>🔄 Recent Case Updates</h3>
                  <UpdatesList>
                    {analyticsData.recentUpdates.map((update, index) => (
                      <UpdateItem key={index}>
                        <UpdateHeader>
                          <CaseId>{update.firId}</CaseId>
                          <UpdateTime>{new Date(update.timestamp).toLocaleString()}</UpdateTime>
                        </UpdateHeader>
                        <UpdateStatus status={update.status}>
                          {update.status?.toUpperCase() || 'UNKNOWN'}
                        </UpdateStatus>
                        <UpdateNote>{update.note}</UpdateNote>
                        {update.victim && (
                          <UpdateVictim>👤 {update.victim}</UpdateVictim>
                        )}
                      </UpdateItem>
                    ))}
                  </UpdatesList>
                </RecentUpdatesSection>
              </AnalyticsContent>
            ) : (
              <ErrorMessage>Failed to load analytics data</ErrorMessage>
            )}
          </AnalyticsSection>
        )}

        <QuickActionsSection>
          <h2>Quick Actions</h2>
          <QuickActionButtons>
            <ActionBtn primary onClick={goToServices}>
              + New Complaint
            </ActionBtn>
            <ActionBtn onClick={goToLogs}>View All Cases</ActionBtn>
          </QuickActionButtons>
        </QuickActionsSection>
      </MainContent>
    </AdminContainer>
  );
};

export default AdminDashboard;

const AdminContainer = styled.div`
  min-height: 100vh;
  height: 100vh;
  width: 100vw;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  display: flex;
  flex-direction: column;
  overflow: hidden;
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
  font-size: 1.5rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: scale(1.05);
  }
`;

const NavLinks = styled.div`
  display: flex;
  gap: 2rem;
  align-items: center;

  @media (max-width: 768px) {
    gap: 1rem;
  }
`;

const NavLink = styled.button`
  background: none;
  border: none;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;

  &:hover {
    color: #e4ae0b;
    transform: translateY(-2px);
  }
`;

const WalletDisplay = styled.div`
  background: rgba(255, 255, 255, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  color: white;
  font-size: 0.9rem;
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
  width: 100%;
  height: 100%;
  padding: 3rem 2rem;
  overflow-y: auto;
  overflow-x: hidden;
`;

const WelcomeSection = styled.div`
  text-align: center;
  margin-bottom: 3rem;

  h1 {
    color: #333;
    font-size: 2.5rem;
    margin: 0 0 0.5rem 0;
  }

  p {
    color: #666;
    font-size: 1.1rem;
    margin: 0;
  }
`;

const DashboardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
`;

const Card = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;

  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 30px rgba(102, 126, 234, 0.2);
  }
`;

const CardIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
`;

const CardTitle = styled.h3`
  color: #333;
  font-size: 1.3rem;
  margin: 0.5rem 0;
`;

const CardDescription = styled.p`
  color: #666;
  font-size: 0.95rem;
  margin: 0.5rem 0 0;
`;

const QuickActionsSection = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

  h2 {
    color: #333;
    margin-top: 0;
  }
`;

const QuickActionButtons = styled.div`
  display: flex;
  gap: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const ActionBtn = styled.button`
  padding: 0.9rem 2rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  background: ${props =>
    props.primary
      ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
      : "white"};
  color: ${props => (props.primary ? "white" : "#667eea")};
  border: 2px solid ${props => (props.primary ? "transparent" : "#667eea")};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px
      ${props =>
        props.primary
          ? "rgba(102, 126, 234, 0.4)"
          : "rgba(102, 126, 234, 0.2)"};
  }
`;

const AnalyticsSection = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  margin: 2rem 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
`;

const AnalyticsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 1rem;

  h2 {
    color: #333;
    margin: 0;
  }
`;

const CloseAnalyticsBtn = styled.button`
  background: #ff6b6b;
  border: none;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    background: #ff5252;
    transform: translateY(-2px);
  }
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #666;
  font-size: 1.1rem;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #ff6b6b;
  font-size: 1.1rem;
`;

const AnalyticsContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
`;

const StatCard = styled.div`
  background: ${props => {
    switch (props.status) {
      case 'open': return '#fff3cd';
      case 'in-progress': return '#d1ecf1';
      case 'under-evaluation': return '#d4edda';
      case 'concluded': return '#f8f9fa';
      default: return '#f8f9fa';
    }
  }};
  border: 1px solid ${props => {
    switch (props.status) {
      case 'open': return '#ffeaa7';
      case 'in-progress': return '#bee5eb';
      case 'under-evaluation': return '#c3e6cb';
      case 'concluded': return '#e9ecef';
      default: return '#e9ecef';
    }
  }};
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  }
`;

const StatNumber = styled.div`
  font-size: 2.5rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 1rem;
  color: #666;
  font-weight: 600;
`;

const RecentUpdatesSection = styled.div`
  h3 {
    color: #333;
    margin-bottom: 1rem;
    border-bottom: 2px solid #667eea;
    padding-bottom: 0.5rem;
  }
`;

const UpdatesList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-height: 400px;
  overflow-y: auto;
`;

const UpdateItem = styled.div`
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1rem;
  transition: all 0.3s ease;

  &:hover {
    background: #f0f1f2;
    border-color: #667eea;
  }
`;

const UpdateHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
`;

const CaseId = styled.span`
  font-weight: bold;
  color: #667eea;
  font-size: 1rem;
`;

const UpdateTime = styled.span`
  font-size: 0.85rem;
  color: #999;
`;

const UpdateStatus = styled.div`
  display: inline-block;
  background: ${props => {
    switch (props.status) {
      case 'open': return '#ffc107';
      case 'in-progress': return '#17a2b8';
      case 'under-evaluation': return '#28a745';
      case 'concluded': return '#6c757d';
      default: return '#6c757d';
    }
  }};
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
`;

const UpdateNote = styled.div`
  color: #333;
  font-size: 0.95rem;
  margin-bottom: 0.5rem;
`;

const UpdateVictim = styled.div`
  color: #666;
  font-size: 0.85rem;
  font-style: italic;
`;
