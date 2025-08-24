// AdminApp.js
import React from 'react';
import { HashRouter as Router, Route, Routes, Navigate, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

// --- SVG Icons ---
const DashboardIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
const OrdersIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>;
const LogoutIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;


// --- Auth Context & Hooks ---
const AuthContext = React.createContext(null);

const AuthProvider = ({ children }) => {
    const [token, setToken] = React.useState(localStorage.getItem('admin_token'));

    const login = (newToken) => {
        localStorage.setItem('admin_token', newToken);
        setToken(newToken);
    };

    const logout = () => {
        localStorage.removeItem('admin_token');
        setToken(null);
    };

    const value = { token, login, logout };
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const useAuth = () => {
    return React.useContext(AuthContext);
};

// --- Main App ---
const AdminApp = () => {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/*" element={
                        <ProtectedRoute>
                            <DashboardLayout />
                        </ProtectedRoute>
                    } />
                </Routes>
            </Router>
        </AuthProvider>
    );
};

// --- Layouts & Pages ---
const DashboardLayout = () => {
    return (
        <div className="flex h-screen bg-gray-100 font-sans">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-6">
                    <div className="container mx-auto">
                        <Routes>
                            <Route path="/" element={<DashboardHome />} />
                            <Route path="/orders" element={<OrderList />} />
                        </Routes>
                    </div>
                </main>
            </div>
        </div>
    );
};

const Login = () => {
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [error, setError] = React.useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await axios.post('http://localhost:5000/api/auth/admin/login', { email, password });
            login(res.data.token);
            navigate('/');
        } catch (err) {
            setError('Login failed. Check credentials or admin privileges.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
                <h2 className="text-3xl font-extrabold text-center text-gray-900">Admin Login</h2>
                <form className="space-y-6" onSubmit={handleSubmit}>
                    {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</p>}
                    <div>
                        <label htmlFor="email" className="text-sm font-medium text-gray-700">Email</label>
                        <input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"/>
                    </div>
                    <div>
                        <label htmlFor="password"  className="text-sm font-medium text-gray-700">Password</label>
                        <input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"/>
                    </div>
                    <button type="submit" className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                        Sign in
                    </button>
                </form>
            </div>
        </div>
    );
};

const DashboardHome = () => (
    <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Welcome, Admin!</h1>
        <p className="text-gray-600">
            This is your central hub for managing the FuelFast delivery service. You can view and update customer orders from the "Orders" tab.
        </p>
    </div>
);

const OrderList = () => {
    const [orders, setOrders] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    const { token } = useAuth();

    const fetchOrders = React.useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get('http://localhost:5000/api/orders', {
                headers: { 'x-auth-token': token }
            });
            setOrders(response.data);
        } catch (err) {
            setError('Failed to fetch orders. Ensure the backend is running and you are logged in.');
        } finally {
            setLoading(false);
        }
    }, [token]);

    React.useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await axios.patch(`http://localhost:5000/api/orders/${orderId}`, { status: newStatus }, {
                headers: { 'x-auth-token': token }
            });
            fetchOrders();
        } catch (error) {
            alert('Failed to update status.');
        }
    };

    if (loading) return <div className="text-center py-10">Loading orders...</div>;
    if (error) return <div className="bg-red-100 text-red-700 p-4 rounded-md">{error}</div>;

    return (
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
            <div className="p-4 border-b">
                <h3 className="text-xl font-semibold text-gray-800">Manage Orders</h3>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Address</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {orders.map((order) => (
                            <tr key={order._id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">{order.userId?.name || 'N/A'}</div>
                                    <div className="text-sm text-gray-500">{order.userId?.email || ''}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {order.items.map((item, i) => <div key={i}>{item.quantity}L of {item.fuelType}</div>)}
                                    <div className="text-sm font-semibold text-gray-800 mt-1">Total: ₹{order.totalPrice.toFixed(2)}</div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{order.address}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    {order.paymentId === 'COD' ? (
                                        <span className="text-gray-700">Cash on Delivery</span>
                                    ) : (
                                        <span className="text-green-600">Online (Razorpay)</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${ order.status === 'Delivered' ? 'bg-green-100 text-green-800' : order.status === 'Out for Delivery' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800' }`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <select value={order.status} onChange={(e) => handleStatusChange(order._id, e.target.value)} className="w-full p-2 border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50">
                                        <option>Pending</option>
                                        <option>Out for Delivery</option>
                                        <option>Delivered</option>
                                        <option>Cancelled</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// --- Reusable Components ---
const Sidebar = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="w-64 bg-white shadow-md flex flex-col">
            <div className="p-4 border-b text-2xl font-bold text-indigo-600">FuelFast Admin</div>
            <nav className="flex-1 px-2 py-4 space-y-2">
                <Link to="/" className="flex items-center px-4 py-2 text-gray-700 rounded-md hover:bg-gray-200">
                    <DashboardIcon />
                    <span className="ml-3">Dashboard</span>
                </Link>
                <Link to="/orders" className="flex items-center px-4 py-2 text-gray-700 rounded-md hover:bg-gray-200">
                    <OrdersIcon />
                    <span className="ml-3">Orders</span>
                </Link>
            </nav>
            <div className="p-2 border-t">
                <button onClick={handleLogout} className="w-full flex items-center px-4 py-2 text-gray-700 rounded-md hover:bg-gray-200">
                    <LogoutIcon />
                    <span className="ml-3">Logout</span>
                </button>
            </div>
        </div>
    );
};

const ProtectedRoute = ({ children }) => {
    const { token } = useAuth();
    if (!token) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

export default AdminApp;
