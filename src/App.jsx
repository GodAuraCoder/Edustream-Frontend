import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'; // Ensure useLocation is here
import { SignedIn } from "@clerk/clerk-react"; 
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard/Dashboard.jsx';
import CreateCourse from './pages/CreateCourse.jsx';
import InstructorDashboard from "./pages/Dashboard/InstructorDashboard.jsx";
import Explore from './pages/Explore.jsx'; 
import CourseDetails from './components/CourseDetails.jsx'; 
import Certificate from './pages/Certificate.jsx';
import CourseWatch from './pages/CourseWatch.jsx';
import StudentsView from './pages/StudentsView.jsx';
import EditCourse from './pages/EditCourse.jsx'; 
import Payouts from './pages/Payouts.jsx'; 
import Settings from './pages/Settings.jsx';

// --- 1. DEFINE HELPERS OUTSIDE APP (FIXES "CANNOT CREATE COMPONENTS DURING RENDER") ---
const InstructorRoute = ({ children }) => {
  const userRole = localStorage.getItem('userRole');
  return (
    <SignedIn>
      {userRole === 'teacher' ? children : <Navigate to="/dashboard" replace />}
    </SignedIn>
  );
};

const StudentRoute = ({ children }) => {
  const userRole = localStorage.getItem('userRole');
  return (
    <SignedIn>
      {userRole === 'student' ? children : <Navigate to="/instructor-dashboard" replace />}
    </SignedIn>
  );
};

// --- 2. MAIN APP FUNCTION ---
function App() {
  const location = useLocation();

  const hideNavbarRoutes = ['/login', '/signup'];
  const shouldShowNavbar = !hideNavbarRoutes.includes(location.pathname);

  return (
    <>
      {shouldShowNavbar && <Navbar />}
      
      <div className="bg-[#0a0a0a] min-h-screen text-white">
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/course/:id" element={<CourseDetails />} />
          <Route path="/certificate" element={<Certificate />} />

          {/* SMART DASHBOARD REDIRECT */}
          <Route path="/dashboard" element={
            <SignedIn>
              {localStorage.getItem('userRole') === 'teacher' ? (
                <Navigate to="/instructor-dashboard" replace />
              ) : (
                <Dashboard />
              )}
            </SignedIn>
          } />

          {/* PROTECTED STUDENT ROUTES */}
          <Route path="/explore" element={<StudentRoute><Explore /></StudentRoute>} />
          <Route path="/learn/:id" element={<StudentRoute><CourseWatch /></StudentRoute>} />

          {/* PROTECTED INSTRUCTOR ROUTES */}
          <Route path="/instructor-dashboard" element={<InstructorRoute><InstructorDashboard /></InstructorRoute>} />
          <Route path="/create-course" element={<InstructorRoute><CreateCourse /></InstructorRoute>} />
          <Route path="/edit-course/:id" element={<InstructorRoute><EditCourse /></InstructorRoute>} />

          {/* INSTRUCTOR MANAGEMENT ROUTES */}
          <Route path="/instructor/students" element={<InstructorRoute><StudentsView /></InstructorRoute>} />
          <Route path="/instructor/payouts" element={<InstructorRoute><Payouts /></InstructorRoute>} />
          <Route path="/instructor/settings" element={<InstructorRoute><Settings /></InstructorRoute>} />

          {/* FALLBACK */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </>
  );
}

export default App;