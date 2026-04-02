import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { cartAPI } from '../services/api'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { isLoggedIn } = useAuth()
  const [cart, setCart] = useState(null)
  const [cartLoading, setCartLoading] = useState(false)

  const fetchCart = useCallback(async () => {
    if (!isLoggedIn) { setCart(null); return }
    try {
      const res = await cartAPI.getCart()
      setCart(res.data.data)
    } catch {
      setCart(null)
    }
  }, [isLoggedIn])

  useEffect(() => { fetchCart() }, [fetchCart])

  const addToCart = async (itemId, quantity = 1) => {
    setCartLoading(true)
    try {
      await cartAPI.addToCart(itemId, quantity)
      await fetchCart()
      toast.success('Added to cart!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add item')
    } finally {
      setCartLoading(false)
    }
  }

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      await cartAPI.updateQuantity(cartItemId, quantity)
      await fetchCart()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update')
    }
  }

  const removeItem = async (cartItemId) => {
    try {
      await cartAPI.removeItem(cartItemId)
      await fetchCart()
      toast.success('Item removed')
    } catch {
      toast.error('Failed to remove item')
    }
  }

  const clearCart = async () => {
    try {
      await cartAPI.clearCart()
      await fetchCart()
    } catch {
      toast.error('Failed to clear cart')
    }
  }

  const cartCount = cart?.items?.reduce((sum, i) => sum + i.quantity, 0) || 0

  return (
    <CartContext.Provider value={{ cart, cartLoading, cartCount, addToCart, updateQuantity, removeItem, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
