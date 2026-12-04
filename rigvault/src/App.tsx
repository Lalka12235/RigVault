import { useMemo, useState, type FormEvent } from 'react'
import {
  BrowserRouter,
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'
import './App.css'
import AppHeader from './components/AppHeader'
import DashboardPage from './pages/DashboardPage'
import type { PcComponent } from './types/component'

const initialComponents: PcComponent[] = [
  { id: '1', name: 'GeForce RTX 4070 SUPER', category: 'Видеокарта', description: 'Видеокарта для игрового ПК.', price: 65990, quantity: 1, purchaseDate: '2025-03-12', isWorking: true, isFavorite: true },
  { id: '2', name: 'Ryzen 7 7800X3D', category: 'Процессор', description: 'Процессор для игр и повседневных задач.', price: 38990, quantity: 1, purchaseDate: '2025-02-04', isWorking: true, isFavorite: false },
  { id: '3', name: 'Kingston Fury Beast 32 GB', category: 'Оперативная память', description: 'Комплект оперативной памяти DDR5.', price: 10990, quantity: 2, purchaseDate: '2025-01-20', isWorking: true, isFavorite: true },
]

type FormData = Omit<PcComponent, 'id' | 'isFavorite'>

type AppContext = {
  items: PcComponent[]
  search: string
  setSearch: (value: string) => void
  category: string
  setCategory: (value: string) => void
  categories: string[]
  filtered: PcComponent[]
  saveComponent: (data: FormData, id?: string) => void
  removeComponent: (id: string) => void
  toggleFavorite: (id: string) => void
}

function formatPrice(value: number) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(value)
}

function AppLayout() {
  const location = useLocation()
  const currentPage = location.pathname === '/' ? 'Обзор'
    : location.pathname === '/stats' ? 'Статистика'
    : location.pathname === '/favorites' ? 'Избранное'
    : location.pathname === '/components/new' ? 'Добавление'
    : location.pathname.endsWith('/edit') ? 'Редактирование'
    : location.pathname.startsWith('/components/') ? 'Карточка компонента'
    : 'Комплектующие'

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/">
          <span className="brand-mark">R</span> RigVault
        </Link>
        <span className="nav-caption">МЕНЮ</span>
        <NavLink end to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Обзор</NavLink>
        <NavLink to="/components" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Комплектующие</NavLink>
        <NavLink to="/favorites" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Избранное</NavLink>
        <NavLink to="/stats" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Статистика</NavLink>
        <div className="sidebar-bottom"><span className="status-dot" /> Локальное хранилище</div>
      </aside>
      <main className="main-content">
        <AppHeader currentPage={currentPage} />
        <Outlet />
      </main>
    </div>
  )
}

function DashboardRoute() {
  const navigate = useNavigate()
  return <DashboardPage
    onAddClick={() => navigate('/components/new')}
    onSelectComponent={(id) => navigate(`/components/${id}`)}
  />
}

function ComponentsRoute() {
  const context = useAppContext()
  const navigate = useNavigate()

  function componentCard(item: PcComponent) {
    return (
      <article className="component-card" key={item.id}>
        <div className="component-icon">{item.category === 'Видеокарта' ? '▰' : item.category === 'Процессор' ? '▦' : '▤'}</div>
        <div className="component-info">
          <button className="text-button component-name" onClick={() => navigate(`/components/${item.id}`)}>{item.name}</button>
          <span className="muted">{item.category}</span>
          <strong>{formatPrice(item.price)}</strong>
        </div>
        <button className="favorite-button" aria-label="Избранное" onClick={() => context.toggleFavorite(item.id)}>{item.isFavorite ? '★' : '☆'}</button>
      </article>
    )
  }

  return <section>
    <div className="page-heading"><div><p className="eyebrow">КОЛЛЕКЦИЯ</p><h1>Комплектующие</h1><p className="muted">Управляйте списком деталей вашего компьютера.</p></div><button className="primary-button" onClick={() => navigate('/components/new')}>＋ Добавить компонент</button></div>
    <div className="filters">
      <input value={context.search} onChange={(event) => context.setSearch(event.target.value)} placeholder="Поиск по названию..." />
      <select value={context.category} onChange={(event) => context.setCategory(event.target.value)}>{context.categories.map((value) => <option key={value}>{value}</option>)}</select>
    </div>
    <div className="component-list">{context.filtered.length ? context.filtered.map(componentCard) : <p className="empty-state">Ничего не найдено. Измените запрос или добавьте компонент.</p>}</div>
  </section>
}

function FavoritesRoute() {
  const { items, toggleFavorite } = useAppContext()
  const navigate = useNavigate()
  const favorites = items.filter((item) => item.isFavorite)

  return <section>
    <div className="page-heading"><div><p className="eyebrow">БЫСТРЫЙ ДОСТУП</p><h1>Избранное</h1><p className="muted">Компоненты, которые вы отметили звёздочкой.</p></div></div>
    <div className="component-list">{favorites.map((item) => (
      <article className="component-card" key={item.id}>
        <div className="component-icon">▤</div>
        <div className="component-info">
          <button className="text-button component-name" onClick={() => navigate(`/components/${item.id}`)}>{item.name}</button>
          <span className="muted">{item.category}</span><strong>{formatPrice(item.price)}</strong>
        </div>
        <button className="favorite-button" aria-label="Убрать из избранного" onClick={() => toggleFavorite(item.id)}>★</button>
      </article>
    ))}{favorites.length === 0 && <p className="empty-state">Пока здесь пусто. Добавьте компонент в избранное с помощью ☆.</p>}</div>
  </section>
}

function StatsRoute() {
  const { items, categories } = useAppContext()
  return <section>
    <div className="page-heading"><div><p className="eyebrow">АНАЛИТИКА</p><h1>Статистика</h1><p className="muted">Краткая сводка по вашей коллекции.</p></div></div>
    <div className="stats-grid">
      <div className="stat-card"><span className="muted">Компонентов</span><strong>{items.length}</strong></div>
      <div className="stat-card"><span className="muted">Общая стоимость</span><strong>{formatPrice(items.reduce((sum, item) => sum + item.price * item.quantity, 0))}</strong></div>
      <div className="stat-card"><span className="muted">В избранном</span><strong>{items.filter((item) => item.isFavorite).length}</strong></div>
    </div>
    <div className="panel"><h2>По категориям</h2>{categories.filter((value) => value !== 'Все категории').map((value) => <div className="category-row" key={value}><span>{value}</span><strong>{items.filter((item) => item.category === value).length}</strong></div>)}{items.length === 0 && <p className="muted">Добавьте компоненты, чтобы увидеть статистику.</p>}</div>
  </section>
}

function ComponentDetailRoute() {
  const { id = '' } = useParams()
  const { items, toggleFavorite, removeComponent } = useAppContext()
  const navigate = useNavigate()
  const selected = items.find((item) => item.id === id)

  if (!selected) return <section><p className="empty-state">Компонент не найден.</p><Link className="back-button" to="/components">Вернуться к каталогу</Link></section>

  return <section>
    <button className="back-button" onClick={() => navigate('/components')}>← Назад к каталогу</button>
    <div className="page-heading"><div><p className="eyebrow">{selected.category}</p><h1>{selected.name}</h1><p className="muted">Информация о компоненте</p></div><div className="heading-actions"><button className="secondary-button" onClick={() => toggleFavorite(selected.id)}>{selected.isFavorite ? '★ В избранном' : '☆ В избранное'}</button><button className="primary-button" onClick={() => navigate(`/components/${selected.id}/edit`)}>Редактировать</button></div></div>
    <div className="panel detail-grid">
      <div><span className="muted">Цена</span><strong>{formatPrice(selected.price)}</strong></div>
      <div><span className="muted">Количество</span><strong>{selected.quantity}</strong></div>
      <div><span className="muted">Дата покупки</span><strong>{selected.purchaseDate || 'Не указана'}</strong></div>
      <div><span className="muted">Состояние</span><strong>{selected.isWorking ? 'Работает' : 'Не работает'}</strong></div>
      <div className="description-field"><span className="muted">Описание</span><p>{selected.description || 'Описание не добавлено.'}</p></div>
    </div>
    <button className="danger-button" onClick={() => removeComponent(selected.id)}>Удалить компонент</button>
  </section>
}

function ComponentFormRoute() {
  const { id } = useParams()
  const { items, saveComponent } = useAppContext()
  const navigate = useNavigate()
  const initial = id ? items.find((item) => item.id === id) : undefined

  if (id && !initial) return <section><p className="empty-state">Компонент не найден.</p><Link className="back-button" to="/components">Вернуться к каталогу</Link></section>

  return <ComponentForm
    key={id ?? 'new'}
    initial={initial}
    onCancel={() => navigate(id && initial ? `/components/${id}` : '/components')}
    onSave={(data) => saveComponent(data, id)}
  />
}

function ComponentForm({ initial, onSave, onCancel }: { initial?: PcComponent; onSave: (data: FormData) => void; onCancel: () => void }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [category, setCategory] = useState(initial?.category ?? 'Видеокарта')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [price, setPrice] = useState(String(initial?.price ?? ''))
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? '1'))
  const [purchaseDate, setPurchaseDate] = useState(initial?.purchaseDate ?? '')
  const [isWorking, setIsWorking] = useState(initial?.isWorking ?? true)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave({ name: name.trim(), category, description: description.trim(), price: Number(price), quantity: Number(quantity), purchaseDate, isWorking })
  }

  return <section>
    <button className="back-button" onClick={onCancel}>← Назад</button>
    <div className="page-heading"><div><p className="eyebrow">КОЛЛЕКЦИЯ</p><h1>{initial ? 'Редактировать компонент' : 'Новый компонент'}</h1><p className="muted">Заполните основные сведения о комплектующей.</p></div></div>
    <form className="panel form-panel" onSubmit={submit}>
      <label>Название<input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="Например, GeForce RTX 4070" /></label>
      <label>Категория<select value={category} onChange={(event) => setCategory(event.target.value)}>{['Видеокарта', 'Процессор', 'Материнская плата', 'Оперативная память', 'Накопитель', 'Блок питания', 'Корпус', 'Охлаждение', 'Другое'].map((value) => <option key={value}>{value}</option>)}</select></label>
      <label>Описание<textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Дополнительная информация..." /></label>
      <div className="form-row"><label>Цена, ₽<input required type="number" min="0" step="1" value={price} onChange={(event) => setPrice(event.target.value)} /></label><label>Количество<input required type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label></div>
      <label>Дата покупки<input type="date" value={purchaseDate} onChange={(event) => setPurchaseDate(event.target.value)} /></label>
      <label className="checkbox-label"><input type="checkbox" checked={isWorking} onChange={(event) => setIsWorking(event.target.checked)} /> Компонент исправен</label>
      <div className="form-actions"><button type="button" className="secondary-button" onClick={onCancel}>Отмена</button><button className="primary-button" type="submit" disabled={!name.trim() || price === '' || Number(price) < 0 || Number(quantity) < 1}>Сохранить</button></div>
    </form>
  </section>
}

function NotFoundRoute() {
  return <section className="not-found-page">
    <p className="eyebrow">404</p>
    <h1>Страница не найдена</h1>
    <p className="muted">Такого адреса нет в RigVault. Проверьте ссылку или вернитесь на главную.</p>
    <Link className="primary-button" to="/">На главную</Link>
  </section>
}

function useAppContext() {
  const context = useOutletContext<AppContext | null>()
  if (!context) throw new Error('Контекст приложения недоступен')
  return context
}

function AppRoutes() {
  const [items, setItems] = useState<PcComponent[]>(() => {
    const saved = localStorage.getItem('rigvault-components')
    return saved ? JSON.parse(saved) as PcComponent[] : initialComponents
  })
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Все категории')
  const navigate = useNavigate()

  const categories = ['Все категории', ...new Set(items.map((item) => item.category))]
  const filtered = useMemo(() => items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'Все категории' || item.category === category
    return matchesSearch && matchesCategory
  }), [items, search, category])

  function saveComponent(data: FormData, id?: string) {
    if (id) {
      setItems((current) => current.map((item) => item.id === id ? { ...item, ...data } : item))
      navigate(`/components/${id}`)
    } else {
      const newItem: PcComponent = { ...data, id: crypto.randomUUID(), isFavorite: false }
      setItems((current) => [...current, newItem])
      navigate(`/components/${newItem.id}`)
    }
  }

  function removeComponent(id: string) {
    if (window.confirm('Удалить этот компонент?')) {
      setItems((current) => current.filter((item) => item.id !== id))
      navigate('/components')
    }
  }

  function toggleFavorite(id: string) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, isFavorite: !item.isFavorite } : item))
  }

  // Сохраняем коллекцию между переходами и перезагрузками страницы.
  useMemo(() => {
    localStorage.setItem('rigvault-components', JSON.stringify(items))
  }, [items])

  const context: AppContext = { items, search, setSearch, category, setCategory, categories, filtered, saveComponent, removeComponent, toggleFavorite }

  return <Routes>
    <Route element={<AppLayout />}>
      <Route index element={<DashboardRoute />} />
      <Route path="components" element={<ComponentsRoute />} />
      <Route path="components/new" element={<ComponentFormRoute />} />
      <Route path="components/:id/edit" element={<ComponentFormRoute />} />
      <Route path="components/:id" element={<ComponentDetailRoute />} />
      <Route path="favorites" element={<FavoritesRoute />} />
      <Route path="stats" element={<StatsRoute />} />
      <Route path="*" element={<NotFoundRoute />} />
    </Route>
  </Routes>
}

function AppWithState() {
  const [items, setItems] = useState<PcComponent[]>(() => {
    const saved = localStorage.getItem('rigvault-components')
    return saved ? JSON.parse(saved) as PcComponent[] : initialComponents
  })
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Все категории')
  const navigate = useNavigate()
  const categories = ['Все категории', ...new Set(items.map((item) => item.category))]
  const filtered = useMemo(() => items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'Все категории' || item.category === category
    return matchesSearch && matchesCategory
  }), [items, search, category])

  function saveComponent(data: FormData, id?: string) {
    if (id) {
      setItems((current) => current.map((item) => item.id === id ? { ...item, ...data } : item))
      navigate(`/components/${id}`)
    } else {
      const newItem: PcComponent = { ...data, id: crypto.randomUUID(), isFavorite: false }
      setItems((current) => [...current, newItem])
      navigate(`/components/${newItem.id}`)
    }
  }
  function removeComponent(id: string) {
    if (window.confirm('Удалить этот компонент?')) {
      setItems((current) => current.filter((item) => item.id !== id))
      navigate('/components')
    }
  }
  function toggleFavorite(id: string) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, isFavorite: !item.isFavorite } : item))
  }

  // Сохраняем данные коллекции в LocalStorage при изменении.
  useMemo(() => {
    localStorage.setItem('rigvault-components', JSON.stringify(items))
  }, [items])

  const context: AppContext = { items, search, setSearch, category, setCategory, categories, filtered, saveComponent, removeComponent, toggleFavorite }

  return <Routes>
    <Route element={<AppLayout />}>
      <Route index element={<DashboardRoute />} />
      <Route path="components" element={<ComponentsRoute />} />
      <Route path="components/new" element={<ComponentFormRoute />} />
      <Route path="components/:id/edit" element={<ComponentFormRoute />} />
      <Route path="components/:id" element={<ComponentDetailRoute />} />
      <Route path="favorites" element={<FavoritesRoute />} />
      <Route path="stats" element={<StatsRoute />} />
      <Route path="*" element={<NotFoundRoute />} />
    </Route>
  </Routes>
}

function App() {
  return <BrowserRouter><AppWithState /></BrowserRouter>
}

export default App
