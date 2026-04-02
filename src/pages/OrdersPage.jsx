import React, { useState, useEffect } from 'react'
import { Package, ChevronDown, ChevronUp, XCircle, Clock, CheckCircle2, Truck } from 'lucide-react'
import { orderAPI } from '../services/api'
import toast from 'react-hot-toast'
import './OrdersPage.css'

const STATUS_CONFIG = {
  PENDING:    { label: 'Pending',    icon: Clock,         color: '#b45309', bg: '#fef3c7' },
  CONFIRMED:  { label: 'Confirmed',  icon: CheckCircle2,  color: '#065f46', bg: '#d1fae5' },
  PROCESSING: { label: 'Processing', icon: Package,       color: '#1d4ed8', bg: '#dbeafe' },
  SHIPPED:    { label: 'Shipped',    icon: Truck,         color: '#7c3aed', bg: '#ede9fe' },
  DELIVERED:  { label: 'Delivered',  icon: CheckCircle2,  color: '#166534', bg: '#dcfce7' },
  CANCELLED:  { label: 'Cancelled',  icon: XCircle,       color: '#991b1b', bg: '#fee2e2' },
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || {}
  const Icon = cfg.icon || Package
  return (
    <span className="status-badge" style={{ color: cfg.color, background: cfg.bg }}>
      <Icon size={13} />
      {cfg.label || status}
    </span>
  )
}

function OrderCard({ order, onCancel }) {
  const [expanded, setExpanded] = useState(false)
  const canCancel = order.status === 'PENDING' || order.status === 'CONFIRMED'
  const date = new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <div className="order-card">
      <div className="order-header" onClick={() => setExpanded(!expanded)}>
        <div className="order-meta">
          <span className="order-id">Order #{order.id}</span>
          <span className="order-date">{date}</span>
        </div>
        <div className="order-header-right">
          <StatusBadge status={order.status} />
          <span className="order-total">₹{parseFloat(order.totalAmount).toFixed(2)}</span>
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </div>

      {expanded && (
        <div className="order-body">
          <div className="order-items-list">
            {order.orderItems?.map(item => (
              <div key={item.id} className="order-item-row">
                <span className="oi-name">{item.itemName}</span>
                <span className="oi-qty">× {item.quantity}</span>
                <span className="oi-price">₹{parseFloat(item.unitPrice * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="order-info-grid">
            <div>
              <label>Delivery Address</label>
              <p>{order.deliveryAddress}</p>
            </div>
            <div>
              <label>Payment</label>
              <p>{order.paymentMethod?.replace(/_/g, ' ')}</p>
            </div>
            {order.orderNotes && (
              <div>
                <label>Notes</label>
                <p>{order.orderNotes}</p>
              </div>
            )}
          </div>
          {canCancel && (
            <button className="cancel-order-btn" onClick={() => onCancel(order.id)}>
              <XCircle size={15} /> Cancel Order
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchOrders = async () => {
    try {
      const res = await orderAPI.getMyOrders()
      setOrders(res.data.data || [])
    } catch {
      toast.error('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchOrders() }, [])

  const handleCancel = async (id) => {
    if (!confirm('Cancel this order?')) return
    try {
      await orderAPI.cancelOrder(id)
      toast.success('Order cancelled')
      fetchOrders()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel order')
    }
  }

  return (
    <div className="orders-page">
      <div className="orders-container">
        <h1 className="orders-heading fade-up">My Orders</h1>

        {loading ? (
          <div className="orders-loading">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton-order" />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="orders-empty fade-up">
            <Package size={48} strokeWidth={1} />
            <h3>No orders yet</h3>
            <p>Your order history will appear here</p>
          </div>
        ) : (
          <div className="orders-list fade-up">
            {orders.map(order => (
              <OrderCard key={order.id} order={order} onCancel={handleCancel} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
