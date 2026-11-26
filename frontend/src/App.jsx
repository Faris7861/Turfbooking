import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/user/home/Home";
import Search from "./pages/user/search/Search";
import MyBookings from "./pages/user/bookings/MyBookings";
import Turf from "./pages/user/turf/Turf";
import RoleSelectPage from "./pages/auth/roleSelectPage/RoleSelectPage";
import Login from "./pages/auth/login/Login";
import Register from "./pages/auth/register/Register";
import ClientDashboard from "./pages/client/clientDashoard/ClientDashboard";
import MyTurf from "./pages/client/myTurf/MyTurf";
import AdminDashboard from "./pages/admin/adminDashboard/AdminDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/roles" element={<RoleSelectPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/user" element={<Home />} />

        <Route path="/" element={<Home />} />
        <Route path="/turfs" element={<Search />} />
        <Route path="/search" element={<Navigate to="/turfs" replace />} />
        <Route path="/turfs/:id" element={<Turf />} />
        <Route path="/bookings" element={<MyBookings />} />

        <Route path="/client" element={<ClientDashboard />} />
        <Route path="/myturf" element={<MyTurf />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
