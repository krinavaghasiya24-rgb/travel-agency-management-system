import { Route, Routes } from "react-router-dom";
import Layout from "./site/Layout";
import Home from "./site/Home";
import PackageList from "./site/PackageList";
import PackageDetailPage from "./site/PackageDetailPage";
import { About, Contact, Faq } from "./site/Info";
import Admin from "./pages/Admin";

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
      </Route>
      <Route path="admin" element={<Admin />} />
    </Routes>
  );
}