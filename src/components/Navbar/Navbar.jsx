import './Navbar.css';
import { Search, User, ShoppingCart } from 'lucide-react';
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
  return (
    <header className="navbar-wrapper">
      <nav className="navbar-container">
        <div className="nav-top-row">
          <div className="nav-brand" onClick={() => { setActiveView('home'); setSelectedCategory('all'); }}>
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
              <button className="nav-btn-action btn-glass" onClick={() => setIsLoginOpen(true)}>
                <span className="btn-icon"><User size={20} /></span>
                <span className="btn-label">Iniciar Sesión</span>
              </button>
            )}

            <button className="nav-btn-action btn-primary-solid" onClick={() => setIsCartOpen(true)}>
              <span className="btn-icon"><ShoppingCart size={20} /></span>
              <span className="btn-label">Mi Carrito</span>
              <span className="cart-badge">{cartCount}</span>
            </button>
          </div>
        </div>

        <div className="nav-bottom-row">
          <ul className="nav-navlist">
            <li>
              <button 
                className={`nav-link-btn ${activeView === 'home' ? 'active' : ''}`}
                onClick={() => { setActiveView('home'); setSelectedCategory('all'); }}
              >
                Inicio
              </button>
            </li>
            <li>
              <button 
                className={`nav-link-btn ${activeView === 'builder' ? 'active' : ''}`}
                onClick={() => setActiveView('builder')}
              >
                PC Builder <span className="beta-tag">Interactivo</span>
              </button>
            </li>
            <li>
              <button 
                className={`nav-link-btn ${activeView === 'catalog' ? 'active' : ''}`}
                onClick={() => { setActiveView('catalog'); setSelectedCategory('all'); }}
              >
                Catálogo
              </button>
            </li>
            <li>
              <button 
                className={`nav-link-btn ${activeView === 'contact' ? 'active' : ''}`}
                onClick={() => setActiveView('contact')}
              >
                Contacto
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
