import Navbar from "../../../components/client/navbar/Navbar";
import ViewBookings from "../../../components/client/viewBookings/ViewBookings";
import Footer from "../../../components/common/footer/Footer";
import "./clientDashboard.css";

const ClientDashboard = () => {
  return (
    <div className="page-shell">
      <Navbar />
      <main className="page-main">
        <ViewBookings />
      </main>
      <Footer />
    </div>
  );
};

export default ClientDashboard;
