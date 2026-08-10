import { useState } from 'react';
import './Navbar.css';
import { Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import logo from '../../assets/logo.jpeg';

const Navbar = ({ 
  activeView, 
  setActiveView, 
  searchQuery, 
  setSearchQuery, 
  setSelectedCategory, 
  resultCount,
  user, 
  handleLogout,
  setIsLoginOpen, 
  setIsCartOpen, 
  cartCount 
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="navbar-wrapper">
      <nav className="navbar-container">
        <div className="nav-top-row">
          <div className="nav-brand" onClick={() => { setActiveView('home'); setSelectedCategory('all'); setIsMobileMenuOpen(false); }}>
            <img src={logo} alt="PC ASSEMBLY Logo" className="brand-logo-img" />
            <span className="brand-text">PC<span className="text-accent"> ASSEMBLY</span></span>
          </div>

          <div className="nav-search-bar">
            <span className="search-icon"><Search size={18} /></span>
            <input 
              type="text" 
              placeholder="Busca tu Producto (ej: RTX, Ryzen, Laptop...)"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsMobileMenuOpen(false);
                if (activeView !== 'catalog' && activeView !== 'home') {
                  setActiveView('catalog');
                }
              }}
            />
            <span className="search-count-badge">{resultCount}</span>
            <button 
              className="search-btn"
              onClick={() => {
                setActiveView('catalog');
                setIsMobileMenuOpen(false);
              }}
            >
              Buscar
            </button>
          </div>

          <div className="nav-actions">
            {user ? (
              <div className="user-profile-menu">
                <div className="avatar"><User size={20} /></div>
                <span className="user-email">{user.email?.split('@')[0] ?? 'Usuario'}</span>
                <button className="btn-logout" onClick={handleLogout}>Salir</button>
              </div>
            ) : (
              <button
                className="nav-btn-action btn-glass"
                onClick={() => { setIsLoginOpen(true); setIsMobileMenuOpen(false); }}
                aria-label="Iniciar sesión"
              >
                <span className="btn-icon"><User size={20} /></span>
                <span className="btn-label">Iniciar Sesión</span>
              </button>
            )}

            <button
              className="nav-btn-action btn-primary-solid"
              onClick={() => { setIsCartOpen(true); setIsMobileMenuOpen(false); }}
              aria-label={`Abrir carrito con ${cartCount} productos`}
            >
              <span className="btn-icon"><ShoppingCart size={20} /></span>
              <span className="btn-label">Mi Carrito</span>
              <span className="cart-badge">{cartCount}</span>
            </button>
          </div>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="primary-navigation"
            onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <div className={`nav-bottom-row ${isMobileMenuOpen ? 'is-open' : ''}`}>
          <ul className="nav-navlist" id="primary-navigation">
            <li>
              <button 
                className={`nav-link-btn ${activeView === 'home' ? 'active' : ''}`}
                onClick={() => { setActiveView('home'); setSelectedCategory('all'); setIsMobileMenuOpen(false); }}
              >
                Inicio
              </button>
            </li>
            <li>
              <button 
                className={`nav-link-btn ${activeView === 'builder' ? 'active' : ''}`}
                onClick={() => { setActiveView('builder'); setIsMobileMenuOpen(false); }}
              >
                PC Builder <span className="beta-tag">Interactivo</span>
              </button>
            </li>
            <li>
              <button 
                className={`nav-link-btn ${activeView === 'catalog' ? 'active' : ''}`}
                onClick={() => { setActiveView('catalog'); setSelectedCategory('all'); setIsMobileMenuOpen(false); }}
              >
                Catálogo
              </button>
            </li>
            <li>
              <button 
                className={`nav-link-btn ${activeView === 'contact' ? 'active' : ''}`}
                onClick={() => { setActiveView('contact'); setIsMobileMenuOpen(false); }}
              >
                Contacto
              </button>
            </li>
            {user && (
              <li className="mobile-session-action">
                <span>{user.email?.split('@')[0] ?? 'Usuario'}</span>
                <button type="button" onClick={handleLogout}>Cerrar sesión</button>
              </li>
            )}
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
