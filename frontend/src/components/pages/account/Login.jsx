import React, { useState } from 'react';
import './Account.css';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FaAt, FaKey, FaArrowLeft } from 'react-icons/fa';
import axios from "axios";
import {getUser, saveUser} from './session';

const Login = () => {

    // start with "" (not undefined) so the inputs are controlled from the first render
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const registered = location.state?.registered; // set by Register after a successful sign-up
    const goTo = location.state?.from ?? "/dashboard"; // set by RequireLogin: the page the user wanted

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const res = await axios.post("/login", { email, password });
            saveUser({ name: res.data.name, email });  // remember who is logged in (session.js)
            navigate(goTo, { replace: true }); // any 2xx status means success
        } catch (err) {
            // err.response is undefined when the backend is down - don't read .data from it blindly
            setError(err.response?.data?.message ?? "Server not reachable. Try again later.");
        } finally {
            setLoading(false);
        }
    };

    if (getUser()) {
        return <Navigate to="/dashboard" replace />;     // already logged in: no need to see the form
    }

    return (
        <>
            <div id="account-container">
                <Link to='/' className='back'>
                    <FaArrowLeft /> Back
                </Link>
                <div className="login-box">
                    <p className="msg">Welcome Back</p>
                    {registered && <p className="form-success">Account created. Please log in.</p>}
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <div className="input-field">
                                <FaAt className='fa' />
                                <input
                                    type="email"
                                    name='email'
                                    aria-label="Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your Email"
                                    required />
                            </div>

                            <div className="input-field">
                                <FaKey className='fa' />
                                <input type="password"
                                    name='password'
                                    aria-label="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    required />
                            </div>
                        </div>
                        <div className="btn-field">
                            <button type='submit' className="account-btn" disabled={loading}>
                                {loading ? "Logging in..." : "Login"}
                            </button>
                            <p><span className="text">Don't have an account?</span> <Link to="/register">Register Here</Link></p>
                        </div>
                    </form>
                </div>
            </div>
        </>
    )
}

export default Login;
