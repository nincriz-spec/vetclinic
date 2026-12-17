import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { site } from './content/clinic.js';
import Layout from './components/Layout.jsx';
import About from './pages/About.jsx';
import Appointment from './pages/Appointment.jsx';
import Contact from './pages/Contact.jsx';
import PetCare from './pages/PetCare.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import Privacy from './pages/Privacy.jsx';
import Services from './pages/Services.jsx';
import Veterinarians from './pages/Veterinarians.jsx';
import HamsterLoader from './components/HamsterLoader.jsx';

// If the website was updated while this page was open, the old page pieces are gone:
// reload once to fetch the new ones instead of showing an error.
function lazyPage(load) {
  return lazy(() => load().then((m) => { try { sessionStorage.removeItem('chunk-reload'); } catch { /* ignore */ } return m; }).catch((err) => {
    let tried = false;
    try { tried = sessionStorage.getItem('chunk-reload') === '1'; sessionStorage.setItem('chunk-reload', '1'); } catch { /* ignore */ }
    if (!tried) { window.location.reload(); return new Promise(() => {}); }
    throw err;
  }));
}

// The login and client-account pages load only when someone goes there,
// so the public pages open faster on mobile data.
const Login = lazyPage(() => import('./pages/Login.jsx'));
const DoorQueue = lazyPage(() => import('./pages/DoorQueue.jsx'));
const FoundPet = lazyPage(() => import('./pages/FoundPet.jsx'));
const AccountLayout = lazyPage(() => import('./account/AccountLayout.jsx'));
const AccountHome = lazyPage(() => import('./account/AccountHome.jsx'));
const AccountPets = lazyPage(() => import('./account/AccountPets.jsx'));
const AccountPetDetail = lazyPage(() => import('./account/AccountPetDetail.jsx'));
const AccountVaccineRecord = lazyPage(() => import('./account/AccountVaccineRecord.jsx'));
const AccountBook = lazyPage(() => import('./account/AccountBook.jsx'));
const AccountAppointments = lazyPage(() => import('./account/AccountAppointments.jsx'));
const AccountEstimates = lazyPage(() => import('./account/AccountEstimates.jsx'));
const AccountPassword = lazyPage(() => import('./account/AccountPassword.jsx'));
const AccountInvoices = lazyPage(() => import('./account/AccountInvoices.jsx').then((m) => ({ default: m.AccountInvoices })));
const AccountInvoice = lazyPage(() => import('./account/AccountInvoices.jsx').then((m) => ({ default: m.AccountInvoice })));

const wait = (el) => <Suspense fallback={<HamsterLoader />}>{el}</Suspense>;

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
        <Route path="pet-care" element={<PetCare />} />
        <Route path="privacy" element={<Privacy />} />
        {site.accounts && <>
        <Route path="q" element={wait(<DoorQueue />)} />
        <Route path="found/:code" element={wait(<FoundPet />)} />
        <Route path="login" element={wait(<Login />)} />
        <Route path="register" element={wait(<Login />)} />
        <Route path="account/password" element={wait(<AccountPassword />)} />
        <Route path="account" element={wait(<AccountLayout />)}>
          <Route index element={wait(<AccountHome />)} />
          <Route path="pets" element={wait(<AccountPets />)} />
          <Route path="pets/:petId" element={wait(<AccountPetDetail />)} />
          <Route path="pets/:petId/vaccines" element={wait(<AccountVaccineRecord />)} />
          <Route path="pets/:petId/vaccines/:vaccId" element={wait(<AccountVaccineRecord />)} />
          <Route path="book" element={wait(<AccountBook />)} />
          <Route path="appointments" element={wait(<AccountAppointments />)} />
          <Route path="invoices" element={wait(<AccountInvoices />)} />
          <Route path="estimates" element={wait(<AccountEstimates />)} />
          <Route path="invoices/:invoiceId" element={wait(<AccountInvoice />)} />
          <Route path="invoices/:invoiceId/receipts/:receiptId" element={wait(<AccountInvoice />)} />
        </Route>
        </>}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
