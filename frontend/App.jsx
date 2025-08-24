// App.js
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Route, Routes, Link, NavLink, useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';

// --- SVG Icons ---
const FuelPumpIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>;
const MenuIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /></svg>;
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const ShieldIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.944a11.955 11.955 0 0118 0z" /></svg>;
const TruckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;


// --- Auth Context & Hooks ---
const AuthContext = React.createContext(null);

const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const login = (newToken) => { localStorage.setItem('token', newToken); setToken(newToken); };
    const logout = () => { localStorage.removeItem('token'); setToken(null); };
    return <AuthContext.Provider value={{ token, login, logout }}>{children}</AuthContext.Provider>;
};

const useAuth = () => React.useContext(AuthContext);

// --- Main App Component ---
const App = () => {
    const [cart, setCart] = useState([]);
    const addToCart = (fuel) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === fuel.id);
            if (existing) {
                return prev.map(item => item.id === fuel.id ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [...prev, { ...fuel, quantity: 1 }];
        });
    };

    return (
        <AuthProvider>
            <Router>
                <div className="font-sans bg-gray-50 text-gray-800 min-h-screen flex flex-col">
                    <Navbar cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)} />
                    <main className="flex-grow">
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/petrol" element={<FuelSection type="Petrol" addToCart={addToCart} />} />
                            <Route path="/diesel" element={<FuelSection type="Diesel" addToCart={addToCart} />} />
                            <Route path="/cart" element={<ProtectedRoute><Cart cart={cart} setCart={setCart} /></ProtectedRoute>} />
                            <Route path="/my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
                        </Routes>
                    </main>
                    <Footer />
                </div>
            </Router>
        </AuthProvider>
    );
};

// --- High-Level Components ---

const Navbar = ({ cartCount }) => {
    const { token, logout } = useAuth();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => { logout(); navigate('/'); };
    const closeMenu = () => setIsMenuOpen(false);

    const navLinkClasses = "text-gray-600 hover:text-indigo-600 transition-colors duration-300 px-3 py-2 rounded-md text-sm font-medium";
    const activeLinkClasses = "text-indigo-600 bg-indigo-50";

    return (
        <nav className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    <div className="flex-shrink-0">
                        <Link to="/" className="flex items-center space-x-2">
                            <div className="bg-indigo-600 p-2 rounded-full">
                                <FuelPumpIcon />
                            </div>
                            <span className="text-2xl font-bold text-gray-800">FuelFast</span>
                        </Link>
                    </div>
                    <div className="hidden md:block">
                        <div className="ml-10 flex items-baseline space-x-4">
                            <NavLink to="/" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}>Home</NavLink>
                            <NavLink to="/petrol" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}>Petrol</NavLink>
                            <NavLink to="/diesel" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}>Diesel</NavLink>
                            {token && <NavLink to="/my-orders" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}>My Orders</NavLink>}
                        </div>
                    </div>
                    <div className="hidden md:flex items-center space-x-4">
                        {token ? (
                            <button onClick={handleLogout} className="text-gray-600 hover:text-indigo-600 text-sm font-medium">Logout</button>
                        ) : (
                            <Link to="/login" className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-all">Login</Link>
                        )}
                        <Link to="/cart" className="relative p-2 text-gray-600 hover:text-indigo-600">
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                            {cartCount > 0 && <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{cartCount}</span>}
                        </Link>
                    </div>
                    <div className="md:hidden flex items-center">
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 rounded-md text-gray-600 hover:bg-gray-100">
                            {isMenuOpen ? <CloseIcon /> : <MenuIcon />}
                        </button>
                    </div>
                </div>
            </div>
            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        <NavLink to="/" onClick={closeMenu} className={({ isActive }) => `block ${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}>Home</NavLink>
                        <NavLink to="/petrol" onClick={closeMenu} className={({ isActive }) => `block ${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}>Petrol</NavLink>
                        <NavLink to="/diesel" onClick={closeMenu} className={({ isActive }) => `block ${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}>Diesel</NavLink>
                        {token && <NavLink to="/my-orders" onClick={closeMenu} className={({ isActive }) => `block ${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}>My Orders</NavLink>}
                         <div className="border-t border-gray-200 pt-4 mt-4">
                            {token ? (
                                <button onClick={() => { handleLogout(); closeMenu(); }} className="w-full text-left block text-gray-600 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">Logout</button>
                            ) : (
                                <Link to="/login" onClick={closeMenu} className="w-full text-left block bg-indigo-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-700">Login</Link>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
};

const Home = () => (
    <>
        {/* Hero Section */}
        <div className="relative h-[70vh] min-h-[500px] flex items-center justify-center text-center text-white overflow-hidden">
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://placehold.co/1600x900/1a202c/4a5568?text=Fuel+Delivery')" }}></div>
            <div className="absolute inset-0 bg-black/60"></div>
            <div className="relative z-10 p-4">
                <h1 className="text-4xl md:text-6xl font-extrabold mb-4 animate-fade-in-down">Fuel Delivered, Life Uninterrupted.</h1>
                <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto animate-fade-in-up">Convenience at your location. Order petrol or diesel and we'll bring it to you, 24/7.</p>
                <div className="space-x-4">
                    <Link to="/petrol" className="bg-indigo-600 text-white font-bold py-3 px-8 rounded-full hover:bg-indigo-700 transition-transform hover:scale-105 shadow-lg">Order Petrol</Link>
                    <Link to="/diesel" className="bg-green-500 text-white font-bold py-3 px-8 rounded-full hover:bg-green-600 transition-transform hover:scale-105 shadow-lg">Order Diesel</Link>
                </div>
            </div>
        </div>

        {/* How It Works Section */}
        <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-base font-semibold text-indigo-600 tracking-wide uppercase">How It Works</h2>
                    <p className="mt-2 text-3xl font-extrabold text-gray-900 tracking-tight sm:text-4xl">Get Fuel in 3 Simple Steps</p>
                </div>
                <div className="mt-12 grid md:grid-cols-3 gap-12">
                    <div className="text-center">
                        <div className="flex items-center justify-center h-16 w-16 rounded-full bg-indigo-500 text-white mx-auto text-2xl font-bold">1</div>
                        <h3 className="mt-5 text-xl font-bold text-gray-900">Select Your Fuel</h3>
                        <p className="mt-2 text-base text-gray-600">Choose from our range of regular and premium petrol or diesel.</p>
                    </div>
                    <div className="text-center">
                        <div className="flex items-center justify-center h-16 w-16 rounded-full bg-indigo-500 text-white mx-auto text-2xl font-bold">2</div>
                        <h3 className="mt-5 text-xl font-bold text-gray-900">Set Your Location</h3>
                        <p className="mt-2 text-base text-gray-600">Pin your location on the map or enter your address manually.</p>
                    </div>
                    <div className="text-center">
                        <div className="flex items-center justify-center h-16 w-16 rounded-full bg-indigo-500 text-white mx-auto text-2xl font-bold">3</div>
                        <h3 className="mt-5 text-xl font-bold text-gray-900">Get Fast Delivery</h3>
                        <p className="mt-2 text-base text-gray-600">Our team will deliver your fuel safely and promptly.</p>
                    </div>
                </div>
            </div>
        </section>

        {/* Why Choose Us Section */}
        <section className="py-20 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Why FuelFast?</h2>
                    <p className="mt-4 text-lg text-gray-600">The most reliable fuel delivery service in town.</p>
                </div>
                <div className="mt-16 grid md:grid-cols-3 gap-x-8 gap-y-12">
                    <div className="text-center">
                        <div className="flex items-center justify-center h-20 w-20 rounded-full bg-indigo-600 mx-auto">
                            <ClockIcon />
                        </div>
                        <h3 className="mt-6 text-xl font-bold text-gray-900">24/7 Availability</h3>
                        <p className="mt-2 text-base text-gray-600">Day or night, rain or shine, we're ready to deliver fuel right to your location.</p>
                    </div>
                    <div className="text-center">
                        <div className="flex items-center justify-center h-20 w-20 rounded-full bg-indigo-600 mx-auto">
                            <ShieldIcon />
                        </div>
                        <h3 className="mt-6 text-xl font-bold text-gray-900">Quality Assured</h3>
                        <p className="mt-2 text-base text-gray-600">We provide high-quality fuel that meets all safety and purity standards.</p>
                    </div>
                    <div className="text-center">
                        <div className="flex items-center justify-center h-20 w-20 rounded-full bg-indigo-600 mx-auto">
                            <TruckIcon />
                        </div>
                        <h3 className="mt-6 text-xl font-bold text-gray-900">Fast & Reliable</h3>
                        <p className="mt-2 text-base text-gray-600">Our efficient delivery network ensures you get your fuel on time, every time.</p>
                    </div>
                </div>
            </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">What Our Customers Say</h2>
                </div>
                <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <div className="bg-gray-50 p-8 rounded-lg shadow-sm">
                        <p className="text-gray-600">"FuelFast is a lifesaver! I ran out of fuel on the highway and they were there in 30 minutes. Highly recommended!"</p>
                        <p className="mt-4 font-bold text-gray-900">- Sarah J.</p>
                    </div>
                    <div className="bg-gray-50 p-8 rounded-lg shadow-sm">
                        <p className="text-gray-600">"The convenience is unbeatable. I schedule my deliveries for the week and never have to worry about visiting a gas station."</p>
                        <p className="mt-4 font-bold text-gray-900">- Mike R.</p>
                    </div>
                    <div className="bg-gray-50 p-8 rounded-lg shadow-sm">
                        <p className="text-gray-600">"Excellent service and high-quality fuel. The app is easy to use and the delivery team is always professional."</p>
                        <p className="mt-4 font-bold text-gray-900">- Emily W.</p>
                    </div>
                </div>
            </div>
        </section>
    </>
);


const FuelSection = ({ type, addToCart }) => {
    const fuels = {
        Petrol: [
            { id: 1, name: 'Regular Petrol', price: 105.41, image: 'https://placehold.co/600x400/fecaca/ef4444?text=Petrol' }, 
            { id: 2, name: 'Premium Petrol', price: 112.89, image: 'https://placehold.co/600x400/fed7aa/f97316?text=Premium+Petrol' }
        ],
        Diesel: [
            { id: 3, name: 'Regular Diesel', price: 96.76, image: 'https://placehold.co/600x400/bbf7d0/22c55e?text=Diesel' }, 
            { id: 4, name: 'Premium Diesel', price: 101.50, image: 'https://placehold.co/600x400/a7f3d0/10b981?text=Premium+Diesel' }
        ],
    };
    return (
        <div className="py-12 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-10">{type} Options</h2>
                <div className="grid md:grid-cols-2 gap-8">
                    {fuels[type].map(fuel => <FuelCard key={fuel.id} fuel={fuel} addToCart={addToCart} />)}
                </div>
            </div>
        </div>
    );
};

const FuelCard = ({ fuel, addToCart }) => (
    <div className="bg-gray-50 rounded-lg shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl">
        <img 
            src={fuel.image} 
            onError={(e) => { e.target.onerror = null; e.target.src=`https://placehold.co/600x400/e2e8f0/4a5568?text=Image+Error`}} 
            alt={fuel.name} 
            className="w-full h-56 object-cover" 
        />
        <div className="p-6">
            <h3 className="text-xl font-bold mb-2 text-gray-800">{fuel.name}</h3>
            <div className="flex justify-between items-center mt-4">
                <span className="text-2xl font-bold text-indigo-600">₹{fuel.price}/L</span>
                <button onClick={() => addToCart(fuel)} className="bg-indigo-600 text-white font-semibold py-2 px-6 rounded-full hover:bg-indigo-700 transition-transform hover:scale-105">
                    Add to Cart
                </button>
            </div>
        </div>
    </div>
);

const Cart = ({ cart, setCart }) => {
    const { token } = useAuth();
    const navigate = useNavigate();
    const [address, setAddress] = useState('');
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const updateQuantity = (id, amount) => {
        setCart(cart.map(item =>
            item.id === id ? { ...item, quantity: Math.max(0, item.quantity + amount) } : item
        ).filter(item => item.quantity > 0));
    };

    const handleCashOnDelivery = async () => {
        if (!address.trim()) {
            alert("Please enter a delivery address.");
            return;
        }
        try {
            const orderDetails = {
                items: cart.map(i => ({ fuelType: i.name, quantity: i.quantity, price: i.price })),
                totalPrice: total,
                paymentId: 'COD',
                address,
            };
            await axios.post('http://localhost:5000/api/orders', orderDetails, { headers: { 'x-auth-token': token } });
            alert('Order placed successfully with Cash on Delivery!');
            setCart([]);
            navigate('/my-orders');
        } catch (error) {
            console.error('Error placing COD order:', error);
            alert('Failed to place order.');
        }
    };

    const handlePayment = async () => {
        if (!address.trim()) return alert("Please enter a delivery address.");
        if (!window.Razorpay) return alert("Razorpay SDK not loaded.");

        const orderRes = await axios.post('http://localhost:5000/api/payment/order', { amount: total }, { headers: { 'x-auth-token': token } });
        const { id: order_id, currency, amount } = orderRes.data;

        const options = {
            key: 'rzp_test_kTBjizMgJHb4mP',
            amount, currency, order_id,
            name: "FuelFast", description: "Fuel Purchase",
            handler: async (response) => {
                const orderDetails = {
                    items: cart.map(i => ({ fuelType: i.name, quantity: i.quantity, price: i.price })),
                    totalPrice: total,
                    paymentId: response.razorpay_payment_id,
                    address,
                };
                await axios.post('http://localhost:5000/api/orders', orderDetails, { headers: { 'x-auth-token': token } });
                alert('Payment successful and order placed!');
                setCart([]);
                navigate('/my-orders');
            },
            theme: { color: "#4F46E5" }
        };
        new window.Razorpay(options).open();
    };

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-6">Your Shopping Cart</h2>
            {cart.length === 0 ? (
                <p className="text-center text-gray-500 py-10 bg-gray-100 rounded-lg">Your cart is empty.</p>
            ) : (
                <div className="bg-white p-8 rounded-xl shadow-lg">
                    <div className="space-y-4">
                        {cart.map(item => (
                            <div key={item.id} className="flex flex-wrap justify-between items-center border-b pb-4">
                                <div className="w-full sm:w-2/5">
                                    <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
                                    <p className="text-sm text-gray-500">₹{item.price}/L</p>
                                </div>
                                <div className="flex items-center space-x-3 my-2 sm:my-0">
                                    <button onClick={() => updateQuantity(item.id, -1)} className="bg-gray-200 w-8 h-8 rounded-full text-lg font-bold hover:bg-gray-300">-</button>
                                    <span className="w-10 text-center font-medium">{item.quantity}L</span>
                                    <button onClick={() => updateQuantity(item.id, 1)} className="bg-gray-200 w-8 h-8 rounded-full text-lg font-bold hover:bg-gray-300">+</button>
                                </div>
                                <div className="font-bold text-lg text-gray-800">
                                    ₹{(item.price * item.quantity).toFixed(2)}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-6">
                        <label htmlFor="address" className="block text-sm font-medium text-gray-700">Delivery Address</label>
                        <textarea id="address" rows="3" value={address} onChange={e => setAddress(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" required></textarea>
                    </div>
                    <div className="mt-6 border-t pt-6">
                        <div className="flex justify-end items-center">
                             <h3 className="text-2xl font-bold mr-6">Total: ₹{total.toFixed(2)}</h3>
                             <div className="flex flex-col sm:flex-row gap-4">
                                <button onClick={handleCashOnDelivery} className="w-full sm:w-auto bg-gray-600 text-white font-bold py-3 px-6 rounded-full hover:bg-gray-700 transition">
                                    Pay on Delivery
                                </button>
                                <button onClick={handlePayment} className="w-full sm:w-auto bg-green-500 text-white font-bold py-3 px-6 rounded-full hover:bg-green-600 transition">
                                    Pay Online
                                </button>
                             </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { token } = useAuth();
    
    useEffect(() => {
        if (token) {
            const fetchOrders = async () => {
                try {
                    const res = await axios.get('http://localhost:5000/api/orders/myorders', { headers: { 'x-auth-token': token } });
                    setOrders(res.data);
                } catch (err) {
                    setError('Failed to fetch orders.');
                } finally {
                    setLoading(false);
                }
            };
            fetchOrders();
        }
    }, [token]);

    if (loading) return <p className="text-center py-10">Loading your orders...</p>;
    if (error) return <p className="text-center text-red-500 py-10">{error}</p>;

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-6">My Order History</h2>
            {orders.length === 0 ? (
                <p className="text-center text-gray-500 py-10 bg-white rounded-lg shadow-sm">You have not placed any orders yet.</p>
            ) : (
                <div className="space-y-6">
                    {orders.map(order => (
                        <div key={order._id} className="bg-white p-6 rounded-lg shadow-md transition-shadow hover:shadow-lg">
                            <div className="flex flex-wrap justify-between items-start gap-4">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800">Order #{order._id.slice(-6)}</h3>
                                    <p className="text-sm text-gray-500">Date: {new Date(order.orderDate).toLocaleDateString()}</p>
                                </div>
                                <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                                    order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                                    order.status === 'Out for Delivery' ? 'bg-yellow-100 text-yellow-800' :
                                    order.status === 'Cancelled' ? 'bg-gray-200 text-gray-800' :
                                    'bg-red-100 text-red-800'
                                }`}>
                                    {order.status}
                                </span>
                            </div>
                            <div className="mt-4 border-t border-gray-200 pt-4">
                                <p className="font-semibold text-gray-700">Address: <span className="font-normal text-gray-600">{order.address}</span></p>
                                <ul className="mt-3 space-y-2">
                                    {order.items.map((item, index) => (
                                        <li key={index} className="flex justify-between text-sm text-gray-600">
                                            <span>{item.quantity}L of {item.fuelType}</span>
                                            <span className="font-medium">₹{(item.quantity * item.price).toFixed(2)}</span>
                                        </li>
                                    ))}
                                </ul>
                                <p className="text-right font-bold text-lg text-gray-800 mt-3 border-t border-gray-200 pt-3">
                                    Total: ₹{order.totalPrice.toFixed(2)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};


const Footer = () => (
    <footer className="bg-gray-800 text-white mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p>&copy; 2025 FuelFast Inc. All rights reserved.</p>
        </div>
    </footer>
);

// --- Auth Pages & Logic ---
const AuthForm = ({ title, fields, buttonText, alternateAction, onSubmit, error }) => (
    <div className="min-h-[70vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
            <div>
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">{title}</h2>
            </div>
            <form className="mt-8 space-y-6 bg-white p-8 shadow-lg rounded-lg" onSubmit={onSubmit}>
                {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</p>}
                {fields.map(field => (
                    <div key={field.id}>
                        <label htmlFor={field.id} className="sr-only">{field.label}</label>
                        <input id={field.id} name={field.name} type={field.type} required value={field.value} onChange={field.onChange} placeholder={field.placeholder} className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"/>
                    </div>
                ))}
                <div>
                    <button type="submit" className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                        {buttonText}
                    </button>
                </div>
                <div className="text-sm text-center">
                    {alternateAction}
                </div>
            </form>
        </div>
    </div>
);

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
            login(res.data.token);
            navigate('/');
        } catch (err) { setError('Invalid credentials.'); }
    };
    
    return <AuthForm title="Sign in to your account" fields={[{id: 'email', name: 'email', type: 'email', placeholder: 'Email address', value: email, onChange: e=>setEmail(e.target.value)}, {id: 'password', name: 'password', type: 'password', placeholder: 'Password', value: password, onChange: e=>setPassword(e.target.value)}]} buttonText="Sign In" alternateAction={<Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500">Don't have an account?</Link>} onSubmit={handleSubmit} error={error} />;
};

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/api/auth/register', { name, email, password });
            login(res.data.token);
            navigate('/');
        } catch (err) { setError('Registration failed. User may already exist.'); }
    };

    return <AuthForm title="Create a new account" fields={[{id: 'name', name: 'name', type: 'text', placeholder: 'Full Name', value: name, onChange: e=>setName(e.target.value)}, {id: 'email', name: 'email', type: 'email', placeholder: 'Email address', value: email, onChange: e=>setEmail(e.target.value)}, {id: 'password', name: 'password', type: 'password', placeholder: 'Password', value: password, onChange: e=>setPassword(e.target.value)}]} buttonText="Register" alternateAction={<Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">Already have an account?</Link>} onSubmit={handleSubmit} error={error} />;
};

const ProtectedRoute = ({ children }) => {
    const { token } = useAuth();
    return token ? children : <Navigate to="/login" replace />;
};

export default App;
