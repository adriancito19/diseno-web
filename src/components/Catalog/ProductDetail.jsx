import './ProductDetail.css';
import { ShoppingCart } from 'lucide-react';

const ProductDetail = ({
  modalProduct,
  closeProductDetail,
  addToCart,
  viewProductDetail,
  products,
  status,
  errorMessage,
  onRetry,
}) => {
  if (status === 'loading') {
    return (
      <section className="product-detail-view-section section-padding-large">
        <div className="container no-products-found" role="status">
          <h3>Cargando producto...</h3>
        </div>
      </section>
    );
  }

  if (status === 'error') {
    return (
      <section className="product-detail-view-section section-padding-large">
        <div className="container no-products-found" role="alert">
          <h3>No pudimos cargar el producto</h3>
          <p>{errorMessage}</p>
          <button className="btn-outline-glass" onClick={onRetry}>Reintentar</button>
        </div>
      </section>
    );
  }

  if (!modalProduct) return null;

  return (
    <section className="product-detail-view-section section-padding-large">
      <div className="container">
        <div className="product-detail-full-card">
          <button className="btn-back-catalog" onClick={closeProductDetail}>← Volver al Catálogo</button>
          
          <div className="product-modal-grid">
            <div className="product-modal-image-col">
              <div className="product-modal-image-wrapper">
                <img src={modalProduct.image} alt={modalProduct.name} />
              </div>
            </div>
            
            <div className="product-modal-info-col">
              <span className="product-modal-category">{modalProduct.category.toUpperCase()}</span>
              <h2 className="product-modal-title">{modalProduct.name}</h2>
              
              {modalProduct.description && (
                <p className="product-modal-desc">{modalProduct.description}</p>
              )}
              
              <div className="product-modal-specs">
                <h4>Especificaciones Técnicas</h4>
                <ul>
                  {modalProduct.specs.map((spec, i) => (
                    <li key={i}>{spec}</li>
                  ))}
                </ul>
              </div>
            </div>
            
            <div className="product-modal-buy-col">
              <div className="buy-box-card">
                <div className="buy-box-price">${modalProduct.price.toLocaleString()}</div>
                <div className="buy-box-delivery">
                  Entrega estimada en <strong>5–7 días laborables</strong>
                </div>
                <div className="buy-box-stock">
                  {modalProduct.stock > 0
                    ? `${modalProduct.stock} unidad(es) disponibles`
                    : 'Agotado'}
                </div>
                <button
                  className="btn-add-to-cart-large"
                  disabled={modalProduct.stock <= 0}
                  onClick={() => addToCart(modalProduct)}
                >
                  <ShoppingCart size={18} aria-hidden="true" />
                  {modalProduct.stock > 0 ? 'Añadir al carrito' : 'Producto agotado'}
                </button>
                <div className="buy-box-meta">
                  <p>Vendido y gestionado por <span>PC ASSEMBLY</span></p>
                </div>
              </div>
            </div>
          </div>

          <div className="product-modal-related">
            <h3>Productos Relacionados</h3>
            <div className="related-products-row">
              {products.filter(p => p.category === modalProduct.category && p.id !== modalProduct.id).slice(0, 4).map(related => (
                <div key={related.id} className="related-product-card" onClick={() => viewProductDetail(related)}>
                  <img src={related.image} alt={related.name} />
                  <h5>{related.name}</h5>
                  <span>${related.price.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default ProductDetail;
