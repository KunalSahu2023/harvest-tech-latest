import React from 'react'
import '../navbar/Navbar.css';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {getUser, logout} from "../account/session";

const DashNav = () => {
  const navigate = useNavigate();
  const user = getUser();

  const handleLogout = async () => {
      await logout();
      navigate("/");
  }

  return (
    <header id="header-container">
      <h2><Link to="/" className="logo">Harvest Tech</Link></h2>

      <nav className="header-navbar">
        <ul>
          <li><NavLink to='/' end>Home</NavLink></li>
            <li><NavLink to='/dashboard' end>Dashboard</NavLink></li>
            <li><NavLink to='/about'>About</NavLink></li>
          <li><NavLink to='/service'>Our Service</NavLink></li>
          <li><NavLink to='/contact'>Contact Us</NavLink></li>
        </ul>
      </nav>
      <div className="account">
          {user && <span className="hello">Hi, {user.name}</span>}
        <button type="button" onClick={handleLogout}>Logout</button>
      </div>
    </header>
  )
}

export default DashNav
