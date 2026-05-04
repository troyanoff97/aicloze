import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  Camera,
  ChevronRight,
  Heart,
  Home,
  Link,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  WandSparkles,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

const products = [
  {
    id: 'blazer',
    title: 'Пиджак оверсайз',
    price: '$39',
    category: 'Верх',
    image: '/showcase/after-1.jpeg',
  },
  {
    id: 'dress',
    title: 'Платье вечернее',
    price: '$64',
    category: 'Верх',
    image: '/showcase/after-2.jpeg',
  },
  {
    id: 'jeans',
    title: 'Джинсы прямые',
    price: '$32',
    category: 'Низ',
    image: '/showcase/before.jpeg',
  },
  {
    id: 'bag',
    title: 'Сумка багет',
    price: '$19',
    category: 'Обувь',
    image: '/showcase/after-1.jpeg',
  },
]

const savedLooks = [
  { title: 'Бежевый образ', date: '12 мая', image: '/showcase/after-1.jpeg', liked: true },
  { title: 'Вечерний выход', date: '8 мая', image: '/showcase/after-2.jpeg', liked: true },
  { title: 'Каждый день', date: '3 мая', image: '/showcase/before.jpeg', liked: false },
  { title: 'Джинсовый сет', date: '28 апр.', image: '/showcase/after-1.jpeg', liked: false },
]

const tabs = [
  { id: 'home', label: 'Главная', icon: Home },
  { id: 'tryon', label: 'Примерка', icon: Sparkles },
  { id: 'add', label: 'Добавить', icon: Plus, primary: true },
  { id: 'looks', label: 'Луки', icon: Heart },
  { id: 'profile', label: 'Профиль', icon: User },
]

function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [category, setCategory] = useState('Все')
  const [tokens, setTokens] = useState(12)
  const [selectedProduct, setSelectedProduct] = useState(products[0])
  const [isTrying, setIsTrying] = useState(false)
  const [tryProgress, setTryProgress] = useState(0)
  const [hasResult, setHasResult] = useState(false)

  const filteredProducts = useMemo(
    () =>
      category === 'Все'
        ? products
        : products.filter((product) => product.category === category),
    [category],
  )

  useEffect(() => {
    if (!isTrying) return undefined

    const startedAt = performance.now()
    const progressTimer = window.setInterval(() => {
      const elapsed = performance.now() - startedAt
      setTryProgress(Math.min(96, Math.round((elapsed / 2500) * 100)))
    }, 70)

    const completeTimer = window.setTimeout(() => {
      window.clearInterval(progressTimer)
      setTryProgress(100)
      setIsTrying(false)
      setHasResult(true)
      setTokens((value) => Math.max(0, value - 1))
    }, 2500)

    return () => {
      window.clearInterval(progressTimer)
      window.clearTimeout(completeTimer)
    }
  }, [isTrying])

  function startTryOn(product = selectedProduct) {
    setSelectedProduct(product)
    setActiveTab('tryon')
    setHasResult(false)
    setTryProgress(0)
    setIsTrying(true)
  }

  function openProduct(product) {
    setSelectedProduct(product)
    setActiveTab('tryon')
  }

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="desktop-stage" aria-label="AI Гардероб desktop app">
        <aside className="sidebar">
          <div className="brand">
            <span>
              <WandSparkles size={22} />
            </span>
            <div>
              <strong>AI Гардероб</strong>
              <small>Virtual try-on studio</small>
            </div>
          </div>
          <TabBar activeTab={activeTab} onChange={setActiveTab} />
          <div className="sidebar-card">
            <Sparkles size={20} />
            <strong>{tokens} токенов</strong>
            <span>1 примерка = 1 токен</span>
            <button onClick={() => setActiveTab('profile')}>Пополнить</button>
          </div>
        </aside>

        <section className="workspace">
          <DesktopTopBar tokens={tokens} onTry={() => startTryOn(selectedProduct)} />
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <HomeScreen
                key="home"
                tokens={tokens}
                onPhoto={() => startTryOn(selectedProduct)}
                onAdd={() => setActiveTab('add')}
                onLooks={() => setActiveTab('looks')}
                onTry={() => startTryOn(selectedProduct)}
              />
            )}
            {activeTab === 'add' && (
              <AddScreen
                key="add"
                category={category}
                products={filteredProducts}
                onCategory={setCategory}
                onProduct={openProduct}
              />
            )}
            {activeTab === 'tryon' && (
              <TryOnScreen
                key="tryon"
                selectedProduct={selectedProduct}
                isTrying={isTrying}
                progress={tryProgress}
                hasResult={hasResult}
                onTry={() => startTryOn(selectedProduct)}
                onBuy={() => setActiveTab('profile')}
              />
            )}
            {activeTab === 'looks' && <LooksScreen key="looks" />}
            {activeTab === 'profile' && (
              <ProfileScreen
                key="profile"
                tokens={tokens}
                onBuyTokens={() => setTokens((value) => value + 10)}
              />
            )}
          </AnimatePresence>
        </section>
      </div>
    </main>
  )
}

function Screen({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -16, filter: 'blur(8px)' }}
      transition={{ duration: 0.24 }}
      className={`screen ${className}`}
    >
      {children}
    </motion.div>
  )
}

function DesktopTopBar({ tokens, onTry }) {
  return (
    <header className="desktop-topbar">
      <div className="input-shell top-search">
        <Search size={17} />
        <span>Найти одежду, лук или ссылку на товар</span>
      </div>
      <div className="token-pill">
        <Sparkles size={17} />
        <strong>{tokens}</strong>
        <span>токенов</span>
      </div>
      <button className="desktop-cta" onClick={onTry}>
        <Sparkles size={18} />
        AI примерка
      </button>
    </header>
  )
}

function HomeScreen({ tokens, onPhoto, onAdd, onLooks, onTry }) {
  return (
    <Screen>
      <header className="top-row">
        <h2>Гардероб</h2>
        <div className="token-pill">
          <Sparkles size={17} />
          <strong>{tokens}</strong>
          <span>токенов</span>
        </div>
      </header>

      <section className="hero-card">
        <div className="hero-copy">
          <span>AI-примерка</span>
          <h1>за 10 секунд</h1>
          <p>Попробуй образ до покупки</p>
          <button onClick={onTry}>
            <Sparkles size={18} />
            Примерить сейчас
          </button>
        </div>
        <img src="/showcase/after-2.jpeg" alt="AI примерка" />
        <div className="neon-ring" />
      </section>

      <section className="quick-actions">
        <ActionButton icon={Camera} title="Сделать фото" text="Быстрое фото в полный рост" onClick={onPhoto} />
        <ActionButton icon={ShoppingBag} title="Добавить одежду" text="Подключи маркетплейс" onClick={onAdd} />
        <ActionButton icon={Heart} title="Мои луки" text="Сохраняй образы" onClick={onLooks} />
      </section>

      <section className="section-head">
        <h3>Тренды для тебя</h3>
        <button>
          Смотреть все
          <ChevronRight size={16} />
        </button>
      </section>
      <div className="trend-strip">
        {products.slice(0, 3).map((product) => (
          <img key={product.id} src={product.image} alt={product.title} />
        ))}
      </div>
    </Screen>
  )
}

function AddScreen({ category, products, onCategory, onProduct }) {
  return (
    <Screen>
      <HeaderWithBack title="Добавить одежду" />
      <div className="input-shell">
        <Search size={17} />
        <span>Вставьте ссылку на товар</span>
        <Link size={17} />
      </div>
      <div className="market-row">
        {['WB', 'OZON', 'Lamoda'].map((market) => (
          <button key={market}>{market}</button>
        ))}
      </div>
      <Segmented
        items={['Все', 'Верх', 'Низ', 'Обувь']}
        value={category}
        onChange={onCategory}
      />
      <div className="product-grid">
        {products.map((product) => (
          <button key={product.id} className="product-card" onClick={() => onProduct(product)}>
            <img src={product.image} alt={product.title} />
            <span>{product.title}</span>
            <strong>{product.price}</strong>
            <Heart size={17} />
          </button>
        ))}
      </div>
    </Screen>
  )
}

function TryOnScreen({ selectedProduct, isTrying, progress, hasResult, onTry, onBuy }) {
  return (
    <Screen className="try-screen">
      <HeaderWithBack title={isTrying ? 'AI примеряет образ...' : hasResult ? 'Результат' : 'Примерка'} />
      <section className="try-canvas">
        <img
          className={hasResult ? 'clear' : ''}
          src={hasResult ? selectedProduct.image : '/showcase/before.jpeg'}
          alt="Фото пользователя"
        />
        {!hasResult && !isTrying && <div className="ghost-garment">Выбран: {selectedProduct.title}</div>}
        {isTrying && <TryOnOverlay progress={progress} />}
        {hasResult && <ResultStats />}
      </section>
      <div className="carousel">
        {products.map((product) => (
          <div
            key={product.id}
            className={product.id === selectedProduct.id ? 'thumb active' : 'thumb'}
          >
            <img src={product.image} alt={product.title} />
          </div>
        ))}
      </div>
      <div className="bottom-actions">
        <button className="primary-action" onClick={onTry} disabled={isTrying}>
          <Sparkles size={18} />
          {hasResult ? 'Примерить ещё' : 'Примерить'}
        </button>
        <button className="buy-action" onClick={onBuy}>
          <ShoppingBag size={18} />
          Купить
        </button>
      </div>
      <p className="token-note">1 примерка = 1 токен</p>
    </Screen>
  )
}

function LooksScreen() {
  return (
    <Screen>
      <HeaderWithBack title="Мои луки" />
      <Segmented items={['Все', 'Повседневные', 'Вечерние']} value="Все" onChange={() => {}} />
      <div className="looks-grid">
        {savedLooks.map((look) => (
          <article key={look.title} className="look-card">
            <img src={look.image} alt={look.title} />
            <div>
              <strong>{look.title}</strong>
              <span>{look.date}</span>
            </div>
            <Heart className={look.liked ? 'liked' : ''} size={17} />
          </article>
        ))}
      </div>
    </Screen>
  )
}

function ProfileScreen({ tokens, onBuyTokens }) {
  return (
    <Screen>
      <HeaderWithBack title="Токены" />
      <section className="balance-card">
        <span>Ваш баланс</span>
        <strong>{tokens}</strong>
        <p>токенов</p>
        <Sparkles className="balance-spark" size={84} />
      </section>
      <h3 className="monet-title">1 примерка = 1 токен</h3>
      <div className="plans">
        {[
          ['10 токенов', '$4.99', 'Выгода'],
          ['30 токенов', '$12.99', 'Выбор'],
          ['100 токенов', '$29.99', 'Премиум'],
        ].map(([name, price, badge]) => (
          <button key={name} onClick={onBuyTokens}>
            <span>{name}</span>
            <strong>{price}</strong>
            <em>{badge}</em>
          </button>
        ))}
      </div>
      <button className="wide-buy" onClick={onBuyTokens}>Купить токены</button>
    </Screen>
  )
}

function TryOnOverlay({ progress }) {
  return (
    <motion.div className="try-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div
        className="scan-line"
        animate={{ top: ['18%', '76%', '18%'] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="mesh" />
      <div className="progress-block">
        <span>{progress}%</span>
        <div>
          <motion.i animate={{ width: `${progress}%` }} />
        </div>
        <p>AI анализирует посадку, освещение и текстуру ткани...</p>
      </div>
    </motion.div>
  )
}

function ResultStats() {
  return (
    <motion.div className="result-sheet" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
      <div>
        <span>Посадка</span>
        <strong>94%</strong>
      </div>
      <div>
        <span>Размер</span>
        <strong>M</strong>
      </div>
      <div>
        <span>Рекомендуем</span>
        <strong>Сумка + обувь</strong>
      </div>
    </motion.div>
  )
}

function HeaderWithBack({ title }) {
  return (
    <header className="inner-header">
      <button>
        <ArrowLeft size={20} />
      </button>
      <strong>{title}</strong>
      <button>
        <Heart size={19} />
      </button>
    </header>
  )
}

function Segmented({ items, value, onChange }) {
  return (
    <div className="segmented">
      {items.map((item) => (
        <button key={item} className={value === item ? 'active' : ''} onClick={() => onChange(item)}>
          {item}
        </button>
      ))}
    </div>
  )
}

function ActionButton({ icon: Icon, title, text, onClick }) {
  return (
    <button className="action-card" onClick={onClick}>
      <span>
        <Icon size={25} />
      </span>
      <strong>{title}</strong>
      <small>{text}</small>
    </button>
  )
}

function TabBar({ activeTab, onChange }) {
  return (
    <nav className="tab-bar">
      {tabs.map((tab) => {
        const Icon = tab.icon
        return (
          <button
            key={tab.id}
            className={`${activeTab === tab.id ? 'active' : ''} ${tab.primary ? 'primary-tab' : ''}`}
            onClick={() => onChange(tab.id)}
          >
            <Icon size={tab.primary ? 26 : 21} />
            <span>{tab.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

export default App
