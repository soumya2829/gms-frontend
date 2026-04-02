import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, MapPin, CreditCard } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { orderAPI } from '../services/api'
import toast from 'react-hot-toast'
import './CartPage.css'

const PAYMENT_METHODS = [
  { value: 'CASH_ON_DELIVERY', label: 'Cash on Delivery' },
  { value: 'UPI', label: 'UPI' },
  { value: 'CREDIT_CARD', label: 'Credit Card' },
  { value: 'DEBIT_CARD', label: 'Debit Card' },
  { value: 'NET_BANKING', label: 'Net Banking' },
]

export default function CartPage() {
  const { cart, updateQuantity, removeItem, clearCart } = useCart()
  const [placing, setPlacing] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [order, setOrder] = useState({ deliveryAddress: '', paymentMethod: 'CASH_ON_DELIVERY', orderNotes: '' })
  const navigate = useNavigate()

  const items = cart?.items || []
  const total = cart?.totalAmount || items.reduce((s, i) => s + i.groceryItem.price * i.quantity, 0)

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    if (!order.deliveryAddress.trim()) { toast.error('Please enter a delivery address'); return }
    setPlacing(true)
    try {
      const res = await orderAPI.placeOrder(order)
      toast.success('Order placed successfully! 🎉')
      navigate(`/orders`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order')
    } finally {
      setPlacing(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="cart-empty fade-up">
        <div className="empty-bag">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Add some fresh items to get started</p>
        <Link to="/" className="shop-now-btn">
          <ShoppingBag size={17} /> Shop Now
        </Link>
      </div>
    )
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <h1 className="cart-heading fade-up">Your Cart <span>({items.length} {items.length === 1 ? 'item' : 'items'})</span></h1>

        <div className="cart-layout">
          {/* Items list */}
          <div className="cart-items fade-up">
            {items.map(item => (
              <div key={item.id} className="cart-item">
                <div className="item-img">
                  <img
                    src={item.groceryItem.imageUrl || `https://placehold.co/80x80/e8f0e0/2d5016?text=${encodeURIComponent(item.groceryItem.name)}`}
                    alt={item.groceryItem.name}
                    onError={e => { e.target.src = `https://placehold.co/80x80/e8f0e0/2d5016?text=${encodeURIComponent(item.groceryItem.name)}` }}
                  />
                </div>
                <div className="item-details">
                  <h3>{item.groceryItem.name}</h3>
                  <p className="item-cat">{item.groceryItem.category}</p>
                  <p className="item-price">₹{parseFloat(item.groceryItem.price).toFixed(2)} / {item.groceryItem.unit || 'unit'}</p>
                </div>
                <div className="item-qty">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}><Minus size={14} /></button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus size={14} /></button>
                </div>
                <div className="item-subtotal">
                  ₹{(parseFloat(item.groceryItem.price) * item.quantity).toFixed(2)}
                </div>
                <button className="item-remove" onClick={() => removeItem(item.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            <div className="cart-actions">
              <button className="clear-btn" onClick={clearCart}>Clear cart</button>
              <Link to="/" className="continue-btn">+ Continue shopping</Link>
            </div>
          </div>

          {/* Summary & Checkout */}
          <div className="cart-summary fade-up">
            <div className="summary-card">
              <h2>Order Summary</h2>
              <div className="summary-lines">
                {items.map(item => (
                  <div key={item.id} className="summary-line">
                    <span>{item.groceryItem.name} × {item.quantity}</span>
                    <span>₹{(parseFloat(item.groceryItem.price) * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="summary-divider" />
              <div className="summary-total">
                <span>Total</span>
                <span>₹{parseFloat(total).toFixed(2)}</span>
              </div>

              {!showCheckout ? (
                <button className="checkout-btn" onClick={() => setShowCheckout(true)}>
                  Proceed to Checkout <ArrowRight size={17} />
                </button>
              ) : (
                <form onSubmit={handlePlaceOrder} className="checkout-form">
                  <h3><MapPin size={16} /> Delivery Details</h3>
                  <textarea
                    placeholder="Enter your full delivery address…"
                    value={order.deliveryAddress}
                    onChange={e => setOrder(o => ({ ...o, deliveryAddress: e.target.value }))}
                    required
                    rows={3}
                  />
                  <div className="form-row">
                    <label><CreditCard size={14} /> Payment Method</label>
                    <select value={order.paymentMethod} onChange={e => setOrder(o => ({ ...o, paymentMethod: e.target.value }))}>
                      {PAYMENT_METHODS.map(pm => (
                        <option key={pm.value} value={pm.value}>{pm.label}</option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    placeholder="Order notes (optional)…"
                    value={order.orderNotes}
                    onChange={e => setOrder(o => ({ ...o, orderNotes: e.target.value }))}
                    rows={2}
                  />
                  <button type="submit" className="place-order-btn" disabled={placing}>
                    {placing ? <span className="spinner" /> : <>Place Order · ₹{parseFloat(total).toFixed(2)}</>}
                  </button>
                  <button type="button" className="back-btn" onClick={() => setShowCheckout(false)}>← Back</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
