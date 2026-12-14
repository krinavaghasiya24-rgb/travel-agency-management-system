import { Route, Routes } from "react-router-dom";
import Layout from "./site/Layout";
import Home from "./site/Home";
import PackageList from "./site/PackageList";
import PackageDetailPage from "./site/PackageDetailPage";
import { About, Contact, Faq } from "./site/Info";
import Login from "./site/Login";
import Signup from "./site/Signup";
import MyBookings from "./site/MyBookings";
import BookingConfirmation from "./site/BookingConfirmation";
import PayPage from "./site/PayPage";
import Admin from "./pages/Admin";
import RequireRole from "./RequireRole";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="packages" element={<PackageList />} />
        <Route path="packages/:id" element={<PackageDetailPage />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="faq" element={<Faq />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route
          path="my-bookings"
          element={
            <RequireRole roles={["customer"]}>
              <MyBookings />
            </RequireRole>
          }
        />
        <Route
          path="booking/:id"
          element={
            <RequireRole roles={["customer"]}>
              <BookingConfirmation />
            </RequireRole>
          }
        />
        <Route
          path="pay/:id"
          element={
            <RequireRole roles={["customer"]}>
              <PayPage />
            </RequireRole>
          }
        />
      </Route>
      <Route
        path="admin"
        element={
          <RequireRole roles={["admin", "manager", "agent"]}>
            <Admin />
          </RequireRole>
        }
      />
    </Routes>
  );
}

// END