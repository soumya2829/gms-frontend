import React from 'react'
import { ShoppingCart, Tag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import './ProductCard.css'

export default function ProductCard({ item }) {
  const { addToCart, cartLoading } = useCart()
  const { isLoggedIn } = useAuth()
  const navigate = useNavigate()

  const handleAdd = (e) => {
    e.preventDefault()
    if (!isLoggedIn) { navigate('/login'); return }
    addToCart(item.id)
  }

  const imageUrl = item.imageUrl || `https://placehold.co/400x300/e8f0e0/2d5016?text=${encodeURIComponent(item.name)}`

  return (
    <article className="product-card fade-up">
      <div className="product-img-wrap">
        <img
          src={imageUrl}
          alt={item.name}
          onError={e => { e.target.src = `https://placehold.co/400x300/e8f0e0/2d5016?text=${encodeURIComponent(item.name)}` }}
        />
        <span className="product-category"><Tag size={10} />{item.category}</span>
        {item.stockQuantity < 5 && item.stockQuantity > 0 && (
          <span className="low-stock">Only {item.stockQuantity} left!</span>
        )}
        {item.stockQuantity === 0 && <span className="out-stock">Out of stock</span>}
      </div>

      <div className="product-info">
        <h3 className="product-name">{item.name}</h3>
        {item.description && <p className="product-desc">{item.description}</p>}
        <div className="product-footer">
          <div>
            <span className="product-price">₹{parseFloat(item.price).toFixed(2)}</span>
            {item.unit && <span className="product-unit">/{item.unit}</span>}
          </div>
          <button
            className="add-btn"
            onClick={handleAdd}
            disabled={cartLoading || item.stockQuantity === 0}
          >
            <ShoppingCart size={15} />
            Add
          </button>
        </div>
      </div>
    </article>
  )
}
