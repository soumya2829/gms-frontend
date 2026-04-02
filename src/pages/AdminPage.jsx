import React, { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Package, RefreshCw, ChevronDown, X, Save, BarChart3 } from 'lucide-react'
import { groceryAPI, orderAPI } from '../services/api'
import toast from 'react-hot-toast'
import './AdminPage.css'

const EMPTY_ITEM = { name: '', description: '', price: '', stockQuantity: '', category: '', imageUrl: '', unit: '', available: true }

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

export default function AdminPage() {
  const [tab, setTab] = useState('items')
  const [items, setItems] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_ITEM)
  const [saving, setSaving] = useState(false)
  const [stockEdit, setStockEdit] = useState({})

  useEffect(() => {
    if (tab === 'items') fetchItems()
    else fetchOrders()
  }, [tab])

  const fetchItems = async () => {
    setLoading(true)
    try {
      const res = await groceryAPI.getAll()
      setItems(res.data.data || [])
    } catch { toast.error('Failed to load items') }
    finally { setLoading(false) }
  }

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const res = await orderAPI.getAllOrders()
      setOrders(res.data.data || [])
    } catch { toast.error('Failed to load orders') }
    finally { setLoading(false) }
  }

  const openCreate = () => { setEditing(null); setForm(EMPTY_ITEM); setShowForm(true) }
  const openEdit = (item) => { setEditing(item.id); setForm({ ...item, price: String(item.price), stockQuantity: String(item.stockQuantity) }); setShowForm(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, price: parseFloat(form.price), stockQuantity: parseInt(form.stockQuantity) }
      if (editing) {
        await groceryAPI.update(editing, payload)
        toast.success('Item updated')
      } else {
        await groceryAPI.create(payload)
        toast.success('Item created')
      }
      setShowForm(false)
      fetchItems()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return
    try {
      await groceryAPI.delete(id)
      toast.success('Item deleted')
      fetchItems()
    } catch { toast.error('Delete failed') }
  }

  const handleStockUpdate = async (id) => {
    const qty = parseInt(stockEdit[id])
    if (isNaN(qty) || qty < 0) { toast.error('Invalid quantity'); return }
    try {
      await groceryAPI.updateStock(id, qty)
      toast.success('Stock updated')
      setStockEdit(s => { const n = { ...s }; delete n[id]; return n })
      fetchItems()
    } catch { toast.error('Stock update failed') }
  }

  const handleOrderStatus = async (id, status) => {
    try {
      await orderAPI.updateStatus(id, status)
      toast.success(`Status updated to ${status}`)
      fetchOrders()
    } catch { toast.error('Status update failed') }
  }

  return (
    <div className="admin-page">
      <div className="admin-container">
        <div className="admin-header fade-up">
          <div>
            <h1 className="admin-title">Admin Panel</h1>
            <p className="admin-sub">Manage your grocery store</p>
          </div>
          <div className="admin-stats">
            <div className="stat-pill"><Package size={15} />{items.length} Items</div>
            <div className="stat-pill"><BarChart3 size={15} />{orders.length} Orders</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="admin-tabs fade-up">
          <button className={tab === 'items' ? 'active' : ''} onClick={() => setTab('items')}>Grocery Items</button>
          <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>All Orders</button>
        </div>

        {/* ─── ITEMS TAB ─── */}
        {tab === 'items' && (
          <div className="fade-up">
            <div className="tab-toolbar">
              <button className="refresh-btn" onClick={fetchItems}><RefreshCw size={15} /> Refresh</button>
              <button className="add-item-btn" onClick={openCreate}><Plus size={16} /> Add Item</button>
            </div>

            {loading ? (
              <div className="admin-loading">{[...Array(5)].map((_, i) => <div key={i} className="skeleton-row" />)}</div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(item => (
                      <tr key={item.id}>
                        <td>
                          <div className="item-cell">
                            <div className="item-thumb">
                              <img src={item.imageUrl || `https://placehold.co/48/e8f0e0/2d5016?text=${encodeURIComponent(item.name[0])}`}
                                alt={item.name}
                                onError={e => { e.target.src = `https://placehold.co/48/e8f0e0/2d5016?text=${encodeURIComponent(item.name[0])}` }} />
                            </div>
                            <div>
                              <div className="item-name">{item.name}</div>
                              <div className="item-unit">{item.unit}</div>
                            </div>
                          </div>
                        </td>
                        <td><span className="cat-tag">{item.category}</span></td>
                        <td><strong>₹{parseFloat(item.price).toFixed(2)}</strong></td>
                        <td>
                          <div className="stock-edit">
                            <input
                              type="number"
                              min="0"
                              value={stockEdit[item.id] !== undefined ? stockEdit[item.id] : item.stockQuantity}
                              onChange={e => setStockEdit(s => ({ ...s, [item.id]: e.target.value }))}
                            />
                            {stockEdit[item.id] !== undefined && (
                              <button className="stock-save" onClick={() => handleStockUpdate(item.id)}>✓</button>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className={`avail-badge ${item.available ? 'avail' : 'unavail'}`}>
                            {item.available ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td>
                          <div className="row-actions">
                            <button className="edit-btn" onClick={() => openEdit(item)}><Pencil size={14} /></button>
                            <button className="del-btn" onClick={() => handleDelete(item.id, item.name)}><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ─── ORDERS TAB ─── */}
        {tab === 'orders' && (
          <div className="fade-up">
            <div className="tab-toolbar">
              <button className="refresh-btn" onClick={fetchOrders}><RefreshCw size={15} /> Refresh</button>
            </div>

            {loading ? (
              <div className="admin-loading">{[...Array(5)].map((_, i) => <div key={i} className="skeleton-row" />)}</div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.id}>
                        <td><strong>#{order.id}</strong></td>
                        <td>{order.user?.email || '—'}</td>
                        <td>{order.orderItems?.length || 0} items</td>
                        <td><strong>₹{parseFloat(order.totalAmount).toFixed(2)}</strong></td>
                        <td className="date-cell">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                        <td>
                          <select
                            className="status-select"
                            value={order.status}
                            onChange={e => handleOrderStatus(order.id, e.target.value)}
                          >
                            {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── Item Form Modal ─── */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h2>{editing ? 'Edit Item' : 'New Item'}</h2>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="item-form">
              <div className="form-grid">
                <div className="field">
                  <label>Name *</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="e.g. Organic Tomatoes" />
                </div>
                <div className="field">
                  <label>Category *</label>
                  <input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} required placeholder="e.g. Vegetables" />
                </div>
                <div className="field">
                  <label>Price (₹) *</label>
                  <input type="number" step="0.01" min="0" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required />
                </div>
                <div className="field">
                  <label>Stock Qty *</label>
                  <input type="number" min="0" value={form.stockQuantity} onChange={e => setForm(f => ({ ...f, stockQuantity: e.target.value }))} required />
                </div>
                <div className="field">
                  <label>Unit</label>
                  <input value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} placeholder="kg, piece, litre…" />
                </div>
                <div className="field">
                  <label>Available</label>
                  <select value={form.available ? 'true' : 'false'} onChange={e => setForm(f => ({ ...f, available: e.target.value === 'true' }))}>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
              </div>
              <div className="field full">
                <label>Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} placeholder="Short product description…" />
              </div>
              <div className="field full">
                <label>Image URL</label>
                <input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="https://…" />
              </div>
              <div className="modal-footer">
                <button type="button" className="cancel-form-btn" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="save-form-btn" disabled={saving}>
                  {saving ? <span className="spinner" /> : <><Save size={15} /> {editing ? 'Save Changes' : 'Create Item'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
