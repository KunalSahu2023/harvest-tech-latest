import React from 'react';
import {Link, NavLink, useNavigate} from 'react-router-dom';
import './Navbar.css';
import {getUser, logout} from "../account/session";

// Public header for every page outside the dashboard.
// (The old Nav.jsx copy showed a Logout button to visitors who were not logged in.)
const Navbar = () => {
    const user = getUser();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/')
    };

  return (
    <header id="header-container">
      <h2><Link to="/" className="logo">Harvest Tech</Link></h2>

      <nav className="header-navbar">
        <ul>
          <li><NavLink to='/' end>Home</NavLink></li>
          <li><NavLink to='/about'>About</NavLink></li>
          <li><NavLink to='/service'>Our Service</NavLink></li>
          <li><NavLink to='/contact'>Contact Us</NavLink></li>
        </ul>
      </nav>
      <div className="account">
          {
              user ?(
              <>
                  <span className="hello">Hi, {user.name}</span>
                  <Link to="/dashboard" className="btn">Dashboard</Link>
                  <button type="button" onClick={handleLogout}>Logout</button>
              </>
              ) :
              (<>
                <Link to="/register" className="btn">Register</Link>
                <Link to="/login" className="btn">Login</Link>
              </>)
          }
      </div>
    </header>
  )
}

export default Navbar
