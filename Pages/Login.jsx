import React from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login, connectWallet, isConnecting, account } = useAuth();

  const handleAdminLogin = async () => {
    if (!account) {
      // Wallet not connected, prompt user to connect
      const connected = await connectWallet();
      if (!connected) {
        alert("Please connect your wallet to continue");
        return;
      }
    }
    login("admin");
    navigate("/admin/dashboard");
  };

  const handleVictimLogin = async () => {
    if (!account) {
      // Wallet not connected, prompt user to connect
      const connected = await connectWallet();
      if (!connected) {
        alert("Please connect your wallet to continue");
        return;
      }
    }
    login("victim");
    navigate("/victim/complaint");
  };

  return (
    <LoginContainer>
      <LoginBox>
        <LogoSection>
          <Logo>🔐</Logo>
          <Title>De-FIR System</Title>
          <Subtitle>Blockchain-Powered Complaint Management</Subtitle>
        </LogoSection>

        <RoleSelector>
          <h2>Select Your Role</h2>

          <RoleCard onClick={handleAdminLogin}>
            <RoleIcon>👮‍♂️</RoleIcon>
            <RoleName>Police Officer</RoleName>
            <RoleDescription>
              Access to case management, evidence tracking, and complaint processing
            </RoleDescription>
            <LoginButton>Login as Admin</LoginButton>
          </RoleCard>

          <RoleCard onClick={handleVictimLogin}>
            <RoleIcon>👤</RoleIcon>
            <RoleName>Citizen</RoleName>
            <RoleDescription>
              File complaints, track status, and upload evidence with geolocation
            </RoleDescription>
            <LoginButton>Login as Victim</LoginButton>
          </RoleCard>
        </RoleSelector>

        <FooterText>
          <p>© 2025 De-FIR System. Secure • Transparent • Tamper-proof</p>
        </FooterText>
      </LoginBox>
    </LoginContainer>
  );
};

export default Login;

const LoginContainer = styled.div`
  min-height: 100vh;
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem 1rem;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;

  @media (max-width: 768px) {
    padding: 1.5rem 0.5rem;
  }

  @media (max-width: 480px) {
    padding: 1rem 0.25rem;
  }
`;

const LoginBox = styled.div`
  background: white;
  border-radius: 20px;
  padding: 3rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-width: 900px;
  width: 100%;
  animation: slideIn 0.5s ease-out;

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 1024px) {
    padding: 2.5rem;
    max-width: 95%;
  }

  @media (max-width: 768px) {
    padding: 2rem;
    margin: 1rem;
  }

  @media (max-width: 480px) {
    padding: 1.5rem;
    margin: 0.5rem;
    border-radius: 15px;
  }
`;

const LogoSection = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`;

const Logo = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;

  @media (max-width: 768px) {
    font-size: 3rem;
  }

  @media (max-width: 480px) {
    font-size: 2.5rem;
  }
`;

const Title = styled.h1`
  font-size: 2.5rem;
  color: #333;
  margin: 0.5rem 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  @media (max-width: 768px) {
    font-size: 1.8rem;
  }

  @media (max-width: 480px) {
    font-size: 1.5rem;
  }
`;

const Subtitle = styled.p`
  color: #666;
  font-size: 1.1rem;
  margin: 0.5rem 0 0;
`;

const RoleSelector = styled.div`
  h2 {
    text-align: center;
    color: #333;
    margin-bottom: 2rem;
    font-size: 1.8rem;
    grid-column: 1 / -1;
  }

  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin: 2rem 0;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
`;

const RoleCard = styled.div`
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 15px;
  padding: 2rem;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  min-height: 320px;
  justify-content: space-between;

  &:hover {
    transform: translateY(-10px);
    box-shadow: 0 15px 40px rgba(102, 126, 234, 0.3);
    border-color: #667eea;
  }

  &:active {
    transform: translateY(-5px);
  }

  @media (max-width: 768px) {
    padding: 1.5rem;
    min-height: auto;
  }

  @media (max-width: 480px) {
    padding: 1.25rem;
    min-height: auto;
  }
`;

const RoleIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;

  @media (max-width: 768px) {
    font-size: 2.5rem;
  }

  @media (max-width: 480px) {
    font-size: 2rem;
  }
`;

const RoleName = styled.h3`
  color: #333;
  font-size: 1.5rem;
  margin: 0.5rem 0;

  @media (max-width: 768px) {
    font-size: 1.3rem;
  }

  @media (max-width: 480px) {
    font-size: 1.1rem;
  }
`;

const RoleDescription = styled.p`
  color: #666;
  font-size: 0.95rem;
  margin: 1rem 0;
  line-height: 1.5;
`;

const LoginButton = styled.button`
  margin-top: 1.5rem;
  padding: 0.8rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;

  &:hover {
    transform: scale(1.05);
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
  }

  &:active {
    transform: scale(0.98);
  }
`;

const FooterText = styled.div`
  text-align: center;
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid #eee;
  color: #999;
  font-size: 0.9rem;

  p {
    margin: 0;
  }
`;
