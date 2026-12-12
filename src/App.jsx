import { Route, Routes } from 'react-router-dom';
import { site } from './content/clinic.js';
import AccountAppointments from './account/AccountAppointments.jsx';
import AccountBook from './account/AccountBook.jsx';
import AccountHome from './account/AccountHome.jsx';
import { AccountInvoice, AccountInvoices } from './account/AccountInvoices.jsx';
import AccountLayout from './account/AccountLayout.jsx';
import AccountPassword from './account/AccountPassword.jsx';
import AccountPetDetail from './account/AccountPetDetail.jsx';
import AccountPets from './account/AccountPets.jsx';
import AccountVaccineRecord from './account/AccountVaccineRecord.jsx';
import Layout from './components/Layout.jsx';
import About from './pages/About.jsx';
import Appointment from './pages/Appointment.jsx';
import Contact from './pages/Contact.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import Privacy from './pages/Privacy.jsx';
import Services from './pages/Services.jsx';
import Veterinarians from './pages/Veterinarians.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="services" element={<Services />} />
        <Route path="veterinarians" element={<Veterinarians />} />
        <Route path="about" element={<About />} />
        <Route path="appointment" element={<Appointment />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        {site.accounts && <>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Login />} />
        <Route path="account/password" element={<AccountPassword />} />
        <Route path="account" element={<AccountLayout />}>
          <Route index element={<AccountHome />} />
          <Route path="pets" element={<AccountPets />} />
          <Route path="pets/:petId" element={<AccountPetDetail />} />
          <Route path="pets/:petId/vaccines" element={<AccountVaccineRecord />} />
          <Route path="pets/:petId/vaccines/:vaccId" element={<AccountVaccineRecord />} />
          <Route path="book" element={<AccountBook />} />
          <Route path="appointments" element={<AccountAppointments />} />
          <Route path="invoices" element={<AccountInvoices />} />
          <Route path="invoices/:invoiceId" element={<AccountInvoice />} />
          <Route path="invoices/:invoiceId/receipts/:receiptId" element={<AccountInvoice />} />
        </Route>
        </>}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
