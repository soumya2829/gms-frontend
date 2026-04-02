import React, { useState, useEffect } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { groceryAPI } from '../services/api'
import ProductCard from '../components/ProductCard'
import './ShopPage.css'

export default function ShopPage() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchTimeout, setSearchTimeout] = useState(null)

  useEffect(() => {
    fetchCategories()
    fetchItems()
  }, [])

  const fetchCategories = async () => {
    try {
      const res = await groceryAPI.getCategories()
      setCategories(['All', ...(res.data.data || [])])
    } catch {}
  }

  const fetchItems = async (keyword = '', category = 'All') => {
    setLoading(true)
    try {
      let res
      if (keyword) {
        res = await groceryAPI.search(keyword)
      } else if (category !== 'All') {
        res = await groceryAPI.getByCategory(category)
      } else {
        res = await groceryAPI.getAvailable()
      }
      setItems(res.data.data || [])
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (val) => {
    setSearch(val)
    setActiveCategory('All')
    clearTimeout(searchTimeout)
    const t = setTimeout(() => fetchItems(val), 400)
    setSearchTimeout(t)
  }

  const handleCategory = (cat) => {
    setActiveCategory(cat)
    setSearch('')
    fetchItems('', cat)
  }

  const clearSearch = () => {
    setSearch('')
    fetchItems()
  }

  return (
    <div className="shop-page">
      {/* Hero */}
      <section className="shop-hero">
        <div className="hero-content fade-up">
          <p className="hero-label">Farm to doorstep</p>
          <h1 className="hero-title">Fresh groceries,<br /><em>delivered with care</em></h1>
          <p className="hero-sub">Handpicked fruits, vegetables, and pantry essentials</p>
        </div>
        <div className="hero-decoration">
          <div className="deco-circle c1" />
          <div className="deco-circle c2" />
          <div className="deco-circle c3" />
        </div>
      </section>

      <div className="shop-container">
        {/* Search & Filter bar */}
        <div className="toolbar fade-up">
          <div className="search-wrap">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search vegetables, fruits, dairy…"
              value={search}
              onChange={e => handleSearch(e.target.value)}
              className="search-input"
            />
            {search && (
              <button onClick={clearSearch} className="clear-search"><X size={15} /></button>
            )}
          </div>
          <div className="result-count">
            {!loading && <span>{items.length} items</span>}
          </div>
        </div>

        {/* Categories */}
        <div className="categories-scroll fade-up">
          {categories.map(cat => (
            <button
              key={cat}
              className={`cat-pill ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => handleCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="loading-grid">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="skeleton-card" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🥬</div>
            <h3>No items found</h3>
            <p>Try a different search or category</p>
            <button onClick={clearSearch} className="reset-btn">Show all items</button>
          </div>
        ) : (
          <div className="products-grid">
            {items.map((item, i) => (
              <div key={item.id} style={{ animationDelay: `${i * 0.05}s` }}>
                <ProductCard item={item} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
