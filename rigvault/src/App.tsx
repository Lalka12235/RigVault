import { useEffect, useMemo, useState, type FormEvent } from 'react'
import './App.css'

type PcComponent = {
  id: string
  name: string
  category: string
  description: string
  price: number
  quantity: number
  purchaseDate: string
  isWorking: boolean
  isFavorite: boolean
}

const initialComponents: PcComponent[] = [
  { id: '1', name: 'GeForce RTX 4070 SUPER', category: 'Видеокарта', description: 'Видеокарта для игрового ПК.', price: 65990, quantity: 1, purchaseDate: '2025-03-12', isWorking: true, isFavorite: true },
  { id: '2', name: 'Ryzen 7 7800X3D', category: 'Процессор', description: 'Процессор для игр и повседневных задач.', price: 38990, quantity: 1, purchaseDate: '2025-02-04', isWorking: true, isFavorite: false },
  { id: '3', name: 'Kingston Fury Beast 32 GB', category: 'Оперативная память', description: 'Комплект оперативной памяти DDR5.', price: 10990, quantity: 2, purchaseDate: '2025-01-20', isWorking: true, isFavorite: true },
]

type Page = 'dashboard' | 'components' | 'detail' | 'new' | 'edit' | 'stats' | 'favorites'

function getPage(path: string): Page {
  if (path === '/components/new') return 'new'
  if (path.endsWith('/edit')) return 'edit'
  if (path.startsWith('/components/') && path !== '/components/') return 'detail'
  if (path === '/components') return 'components'
  if (path === '/stats') return 'stats'
  if (path === '/favorites') return 'favorites'
  return 'dashboard'
}

function formatPrice(value: number) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(value)
}

function App() {
  const [path, setPath] = useState(window.location.pathname)
  const [items, setItems] = useState<PcComponent[]>(() => {
    const saved = localStorage.getItem('rigvault-components')
    return saved ? JSON.parse(saved) as PcComponent[] : initialComponents
  })
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Все категории')

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    localStorage.setItem('rigvault-components', JSON.stringify(items))
  }, [items])

  function navigate(to: string) {
    window.history.pushState({}, '', to)
    setPath(to)
    window.scrollTo(0, 0)
  }

  const page = getPage(path)
  const selectedId = path.split('/')[2]
  const selected = items.find((item) => item.id === selectedId)
  const categories = ['Все категории', ...new Set(items.map((item) => item.category))]
  const filtered = useMemo(() => items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'Все категории' || item.category === category
    return matchesSearch && matchesCategory
  }), [items, search, category])

  function saveComponent(data: Omit<PcComponent, 'id' | 'isFavorite'>, id?: string) {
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

  function link(to: string, label: string, active = false) {
    return <button className={active ? 'nav-link active' : 'nav-link'} onClick={() => navigate(to)}>{label}</button>
  }

  function componentCard(item: PcComponent) {
    return (
      <article className="component-card" key={item.id}>
        <div className="component-icon">{item.category === 'Видеокарта' ? '▰' : item.category === 'Процессор' ? '▦' : '▤'}</div>
        <div className="component-info">
          <button className="text-button component-name" onClick={() => navigate(`/components/${item.id}`)}>{item.name}</button>
          <span className="muted">{item.category}</span>
          <strong>{formatPrice(item.price)}</strong>
        </div>
        <button className="favorite-button" aria-label="Избранное" onClick={() => toggleFavorite(item.id)}>{item.isFavorite ? '★' : '☆'}</button>
      </article>
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => navigate('/')}> <span className="brand-mark">R</span> RigVault</button>
        <span className="nav-caption">МЕНЮ</span>
        {link('/', 'Обзор', page === 'dashboard')}
        {link('/components', 'Комплектующие', page === 'components' || page === 'detail' || page === 'new' || page === 'edit')}
        {link('/favorites', 'Избранное', page === 'favorites')}
        {link('/stats', 'Статистика', page === 'stats')}
        <div className="sidebar-bottom"><span className="status-dot" /> Локальное хранилище</div>
      </aside>

      <main className="main-content">
        <header className="topbar"><span className="muted">Личный кабинет / {page === 'dashboard' ? 'Обзор' : page === 'stats' ? 'Статистика' : page === 'favorites' ? 'Избранное' : 'Комплектующие'}</span><span className="avatar">U</span></header>

        {page === 'dashboard' && <section>
          <div className="page-heading"><div><p className="eyebrow">ВАША КОЛЛЕКЦИЯ</p><h1>Обзор</h1><p className="muted">Вся информация о комплектующих вашего ПК в одном месте.</p></div><button className="primary-button" onClick={() => navigate('/components/new')}>＋ Добавить компонент</button></div>
          <div className="stats-grid">
            <div className="stat-card"><span className="muted">Всего компонентов</span><strong>{items.length}</strong><small>Записей в коллекции</small></div>
            <div className="stat-card"><span className="muted">Общая стоимость</span><strong>{formatPrice(items.reduce((sum, item) => sum + item.price * item.quantity, 0))}</strong><small>По указанным ценам</small></div>
            <div className="stat-card"><span className="muted">В рабочем состоянии</span><strong>{items.filter((item) => item.isWorking).length}</strong><small>Из {items.length} компонентов</small></div>
          </div>
          <div className="section-heading"><div><h2>Последние компоненты</h2><p className="muted">Недавно добавленные позиции</p></div><button className="secondary-button" onClick={() => navigate('/components')}>Весь каталог →</button></div>
          <div className="component-list">{items.slice(-3).reverse().map(componentCard)}</div>
        </section>}

        {page === 'components' && <section>
          <div className="page-heading"><div><p className="eyebrow">КОЛЛЕКЦИЯ</p><h1>Комплектующие</h1><p className="muted">Управляйте списком деталей вашего компьютера.</p></div><button className="primary-button" onClick={() => navigate('/components/new')}>＋ Добавить компонент</button></div>
          <div className="filters"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Поиск по названию..." /><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((value) => <option key={value}>{value}</option>)}</select></div>
          <div className="component-list">{filtered.length ? filtered.map(componentCard) : <p className="empty-state">Ничего не найдено. Измените запрос или добавьте компонент.</p>}</div>
        </section>}

        {page === 'favorites' && <section>
          <div className="page-heading"><div><p className="eyebrow">БЫСТРЫЙ ДОСТУП</p><h1>Избранное</h1><p className="muted">Компоненты, которые вы отметили звёздочкой.</p></div></div>
          <div className="component-list">{items.filter((item) => item.isFavorite).map(componentCard)}{!items.some((item) => item.isFavorite) && <p className="empty-state">Пока здесь пусто. Добавьте компонент в избранное с помощью ☆.</p>}</div>
        </section>}

        {page === 'stats' && <section>
          <div className="page-heading"><div><p className="eyebrow">АНАЛИТИКА</p><h1>Статистика</h1><p className="muted">Краткая сводка по вашей коллекции.</p></div></div>
          <div className="stats-grid"><div className="stat-card"><span className="muted">Компонентов</span><strong>{items.length}</strong></div><div className="stat-card"><span className="muted">Общая стоимость</span><strong>{formatPrice(items.reduce((sum, item) => sum + item.price * item.quantity, 0))}</strong></div><div className="stat-card"><span className="muted">В избранном</span><strong>{items.filter((item) => item.isFavorite).length}</strong></div></div>
          <div className="panel"><h2>По категориям</h2>{categories.filter((value) => value !== 'Все категории').map((value) => <div className="category-row" key={value}><span>{value}</span><strong>{items.filter((item) => item.category === value).length}</strong></div>)}{items.length === 0 && <p className="muted">Добавьте компоненты, чтобы увидеть статистику.</p>}</div>
        </section>}

        {page === 'detail' && (selected ? <section>
          <button className="back-button" onClick={() => navigate('/components')}>← Назад к каталогу</button>
          <div className="page-heading"><div><p className="eyebrow">{selected.category}</p><h1>{selected.name}</h1><p className="muted">Информация о компоненте</p></div><div className="heading-actions"><button className="secondary-button" onClick={() => toggleFavorite(selected.id)}>{selected.isFavorite ? '★ В избранном' : '☆ В избранное'}</button><button className="primary-button" onClick={() => navigate(`/components/${selected.id}/edit`)}>Редактировать</button></div></div>
          <div className="panel detail-grid"><div><span className="muted">Цена</span><strong>{formatPrice(selected.price)}</strong></div><div><span className="muted">Количество</span><strong>{selected.quantity}</strong></div><div><span className="muted">Дата покупки</span><strong>{selected.purchaseDate || 'Не указана'}</strong></div><div><span className="muted">Состояние</span><strong>{selected.isWorking ? 'Работает' : 'Не работает'}</strong></div><div className="description-field"><span className="muted">Описание</span><p>{selected.description || 'Описание не добавлено.'}</p></div></div>
          <button className="danger-button" onClick={() => removeComponent(selected.id)}>Удалить компонент</button>
        </section> : <p className="empty-state">Компонент не найден.</p>)}

        {(page === 'new' || page === 'edit') && <ComponentForm initial={page === 'edit' ? selected : undefined} onCancel={() => navigate(page === 'edit' && selected ? `/components/${selected.id}` : '/components')} onSave={(data) => saveComponent(data, page === 'edit' ? selected?.id : undefined)} />}

      </main>
    </div>
  )
}

type FormData = Omit<PcComponent, 'id' | 'isFavorite'>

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

export default App
