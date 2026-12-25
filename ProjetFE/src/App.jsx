import { useState } from 'react'
import './App.css'

const products = [
  { id: 'espresso', name: 'Espresso', category: 'Cafés', icon: '☕', price: 12 },
  { id: 'cappuccino', name: 'Cappuccino', category: 'Cafés', icon: '☕', price: 22 },
  { id: 'latte', name: 'Latte', category: 'Cafés', icon: '☕', price: 25 },
  { id: 'the', name: 'Thé à la menthe', category: 'Boissons', icon: '🍵', price: 15 },
  { id: 'orange', name: "Jus d’orange", category: 'Boissons', icon: '🍊', price: 24 },
  { id: 'croissant', name: 'Croissant', category: 'Pâtisseries', icon: '🥐', price: 10 },
]

const categories = ['Tout', ...new Set(products.map(({ category }) => category))]
const storageKey = 'cafeshope.orders.v1'
const money = new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' })
const date = new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium', timeStyle: 'short' })

function readHistory() {
  try {
    const orders = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (!Array.isArray(orders) || orders.some((order) =>
      typeof order?.number !== 'number' ||
      typeof order.date !== 'string' ||
      typeof order.items !== 'string' ||
      typeof order.total !== 'number'
    )) {
      return { orders: [], error: 'Le format de l’historique local est invalide.' }
    }
    return { orders, error: '' }
  } catch {
    return { orders: [], error: 'Impossible de lire l’historique local des commandes.' }
  }
}

function App() {
  const [history, setHistory] = useState(readHistory)
  const [cart, setCart] = useState({})
  const [category, setCategory] = useState('Tout')
  const [feedback, setFeedback] = useState(null)
  const cartItems = products.filter(({ id }) => cart[id] > 0)
  const total = cartItems.reduce((sum, { id, price }) => sum + price * cart[id], 0)
  const visibleProducts = products.filter((product) => category === 'Tout' || product.category === category)

  function changeQuantity(id, amount) {
    setCart((current) => ({ ...current, [id]: Math.max(0, (current[id] ?? 0) + amount) }))
    setFeedback(null)
  }

  function submitOrder() {
    if (!cartItems.length || history.error) return

    const order = {
      number: (history.orders[0]?.number ?? 0) + 1,
      date: date.format(new Date()),
      items: cartItems.map(({ id, name }) => `${cart[id]} × ${name}`).join(', '),
      total,
    }
    const orders = [order, ...history.orders]

    try {
      localStorage.setItem(storageKey, JSON.stringify(orders))
    } catch {
      setFeedback({ error: true, text: 'Impossible d’enregistrer la commande. Le panier a été conservé.' })
      return
    }

    setHistory({ orders, error: '' })
    setCart({})
    setFeedback({ error: false, text: `Commande n°${order.number} enregistrée.` })
  }

  return (
    <>
      <header className="topbar">
        <div className="shell topbar-content">
          <a className="brand" href="#accueil"><span aria-hidden="true">☕</span> CafeShope</a>
          <nav aria-label="Navigation principale">
            <a href="#caisse">Caisse</a>
            <a href="#historique">Historique</a>
          </nav>
        </div>
      </header>

      <main className="shell" id="accueil">
        <div className="banner">
          <p className="eyebrow">GESTION DU CAFÉ</p>
          <h1>La caisse CafeShope</h1>
          <p>Composez une commande, ajustez les quantités et retrouvez vos ventes.</p>
        </div>

        <div className="workspace" id="caisse">
          <section aria-labelledby="menu-title">
            <h2 id="menu-title">Carte du café</h2>
            <div className="filters" role="group" aria-label="Catégories">
              {categories.map((name) => (
                <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>
                  {name}
                </button>
              ))}
            </div>
            <ul className="products">
              {visibleProducts.map(({ id, name, category, icon, price }) => (
                <li className="product panel" key={id}>
                  <div className="product-icon" aria-hidden="true">{icon}</div>
                  <p className="muted">{category}</p>
                  <h3>{name}</h3>
                  <div className="product-footer">
                    <strong>{money.format(price)}</strong>
                    <button type="button" aria-label={`Ajouter ${name}`} onClick={() => changeQuantity(id, 1)}>+</button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel order" aria-labelledby="order-title">
            <h2 id="order-title">Commande en cours</h2>
            {cartItems.length === 0 ? (
              <p className="empty">Le panier est vide. Ajoutez un produit depuis la carte.</p>
            ) : (
              <ul className="cart-items">
                {cartItems.map(({ id, name, price }) => (
                  <li key={id}>
                    <div><strong>{name}</strong><p className="muted">{money.format(price * cart[id])}</p></div>
                    <div className="quantity">
                      <button type="button" aria-label={`Retirer une unité : ${name}`} onClick={() => changeQuantity(id, -1)}>−</button>
                      <span>{cart[id]}</span>
                      <button type="button" aria-label={`Ajouter une unité : ${name}`} onClick={() => changeQuantity(id, 1)}>+</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="total" aria-live="polite"><span>Total</span><strong>{money.format(total)}</strong></div>
            <button type="button" className="checkout" disabled={!cartItems.length || Boolean(history.error)} onClick={submitOrder}>
              Enregistrer la commande
            </button>
            {history.error && <p className="error" role="alert">{history.error} L’enregistrement est désactivé.</p>}
            {feedback && (
              <p className={feedback.error ? 'error' : 'success'} role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>
            )}
          </section>
        </div>

        <section className="panel history" id="historique" aria-labelledby="history-title">
          <h2 id="history-title">Historique des commandes</h2>
          {history.error ? (
            <p className="muted">Historique indisponible.</p>
          ) : history.orders.length === 0 ? (
            <p className="muted">Aucune commande enregistrée.</p>
          ) : (
            <ul className="history-list">
              {history.orders.map((order) => (
                <li key={order.number}>
                  <div>
                    <h3>Commande n°{order.number}</h3>
                    <p>{order.items}</p>
                    <p className="muted">{order.date}</p>
                  </div>
                  <strong>{money.format(order.total)}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  )
}

export default App
