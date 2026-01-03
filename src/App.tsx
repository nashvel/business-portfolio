import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Preloader2 from './components/Preloader2';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Services from './pages/Services';
import Pricing from './pages/Pricing';
import Order from './pages/Order';
import OrderSuccess from './pages/OrderSuccess';
import Contract from './pages/Contract';
import Payment from './pages/Payment';
import Contact from './pages/Contact';
import Auth from './pages/Auth';
import Overview from './pages/admin/Overview';
import Orders from './pages/admin/Orders';
import Coupons from './pages/admin/Coupons';
import Settings from './pages/admin/Settings';
import Users from './pages/admin/Users';
import Messages from './pages/admin/Messages';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Preloader2 />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="projects" element={<Projects />} />
            <Route path="services" element={<Services />} />
            <Route path="pricing" element={<Pricing />} />
            <Route path="order/custom" element={<Order />} />
            <Route path="order/success" element={<OrderSuccess />} />
            <Route path="order/:planId" element={<Order />} />
            <Route path="contract/:orderId" element={<Contract />} />
            <Route path="payment/:orderId" element={<Payment />} />
            <Route path="contact" element={<Contact />} />
            <Route path="auth" element={<Auth />} />
            
            {/* Admin Routes */}
            <Route path="dashboard" element={<Navigate to="/admin" replace />} />
            <Route path="admin" element={<ProtectedRoute><Overview /></ProtectedRoute>} />
            <Route path="admin/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
            <Route path="admin/coupons" element={<ProtectedRoute><Coupons /></ProtectedRoute>} />
            <Route path="admin/users" element={<ProtectedRoute><Users /></ProtectedRoute>} />
            <Route path="admin/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
            <Route path="admin/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
