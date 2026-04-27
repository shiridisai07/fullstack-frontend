import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Jobs from "./pages/Jobs";
import Hours from "./pages/Hours";
import Admin from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import Landing from "./pages/Landing";
import DashboardLayout from "./components/DashboardLayout";
import ComingSoon from "./pages/ComingSoon";
import Portfolio from "./pages/Portfolio";
import SavedJobs from "./pages/SavedJobs";
import Internships from "./pages/Internships";
import ResumeBuilder from "./pages/ResumeBuilder";
import Assessments from "./pages/Assessments";
import Interviews from "./pages/Interviews";
import Courses from "./pages/Courses";
import Certificates from "./pages/Certificates";
import Messages from "./pages/Messages";
import Leaderboard from "./pages/Leaderboard";
import Referrals from "./pages/Referrals";
import Premium from "./pages/Premium";
import Help from "./pages/Help";
import SettingsPage from "./pages/SettingsPage";

/* ================= PROTECTED ROUTE ================= */
function Protected({ children, role }) {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!user) return <Navigate to="/login" replace />;

  const userRole = user.role || "student";

  if (role && userRole !== role) {
    return <Navigate to={userRole === "admin" ? "/admin" : "/student"} replace />;
  }

  return children;
}

import { GoogleOAuthProvider } from '@react-oauth/google';
import { PublicClientApplication } from '@azure/msal-browser';
import { MsalProvider } from '@azure/msal-react';
import { useState, useEffect } from 'react';
import ThemeToggle from './components/ThemeToggle';

const isPopupCallback = typeof window !== "undefined" && !!window.opener && window.opener !== window && (window.location.hash.includes("code=") || window.location.hash.includes("error="));

const msalConfig = {
  auth: {
    clientId: "549fe3c8-1508-41d2-96dc-dd9ce0958c93",
    authority: "https://login.microsoftonline.com/common",
    redirectUri: "/",
  },
  cache: {
    cacheLocation: "localStorage",
    storeAuthStateInCookie: false,
  }
};

let msalInstance;
if (!isPopupCallback) {
  msalInstance = new PublicClientApplication(msalConfig);
}
const GOOGLE_CLIENT_ID = "698385902892-2ep0d484pu32cdb74h4ckatgbhi3fcn8.apps.googleusercontent.com";

export default function App() {
  const [msalReady, setMsalReady] = useState(false);
  
  useEffect(() => {
    if (isPopupCallback) return;
    msalInstance.initialize().then(() => {
      setMsalReady(true);
    }).catch(e => console.error("MSAL Init Error", e));
  }, []);

  if (isPopupCallback) {
    return <div style={{display:'flex', height:'100vh', justifyContent:'center', alignItems:'center'}}>Finalizing Microsoft Auth...</div>;
  }

  if (!msalReady) {
    return <div style={{display:'flex', height:'100vh', justifyContent:'center', alignItems:'center'}}>Initializing Authentication...</div>;
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <MsalProvider instance={msalInstance}>
        <BrowserRouter>
            <ThemeToggle />
            <Routes>
              {/* Landing */}
              <Route path="/" element={<Landing />} />

              {/* Auth */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* PROTECTED DASHBOARD ROUTES */}
              <Route element={<Protected><DashboardLayout /></Protected>}>
                {/* STUDENT */}
                <Route
                  path="/student"
                  element={
                    <Protected role="student">
                      <StudentDashboard />
                    </Protected>
                  }
                />
                <Route
                  path="/jobs"
                  element={
                    <Protected role="student">
                      <Jobs />
                    </Protected>
                  }
                />
                <Route
                  path="/hours"
                  element={
                    <Protected role="student">
                      <Hours />
                    </Protected>
                  }
                />

                {/* --- NEW PREMIUM FEATURES --- */}
                <Route path="/portfolio" element={<Protected role="student"><Portfolio /></Protected>} />
                <Route path="/saved-jobs" element={<Protected role="student"><SavedJobs /></Protected>} />
                <Route path="/internships" element={<Protected role="student"><Internships /></Protected>} />

                {/* --- COMING SOON --- */}
                <Route path="/resume-builder" element={<Protected role="student"><ResumeBuilder /></Protected>} />
                <Route path="/assessments" element={<Protected role="student"><Assessments /></Protected>} />
                <Route path="/certificates" element={<Protected role="student"><Certificates /></Protected>} />
                <Route path="/courses" element={<Protected role="student"><Courses /></Protected>} />
                <Route path="/interviews" element={<Protected role="student"><Interviews /></Protected>} />
                <Route path="/messages" element={<Protected role="student"><Messages /></Protected>} />
                <Route path="/notifications" element={<Protected role="student"><ComingSoon /></Protected>} />
                <Route path="/leaderboard" element={<Protected role="student"><Leaderboard /></Protected>} />
                <Route path="/referrals" element={<Protected role="student"><Referrals /></Protected>} />
                <Route path="/premium" element={<Protected role="student"><Premium /></Protected>} />
                <Route path="/help" element={<Protected role="student"><Help /></Protected>} />
                <Route path="/settings" element={<Protected role="student"><SettingsPage /></Protected>} />

                {/* ADMIN */}
                <Route
                  path="/admin/*"
                  element={
                    <Protected role="admin">
                      <Admin />
                    </Protected>
                  }
                />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </BrowserRouter>
      </MsalProvider>
    </GoogleOAuthProvider>
  );
}