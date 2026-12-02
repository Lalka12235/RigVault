import type { PcComponent } from '../types/component'

type ComponentListProps = {
  items: PcComponent[]
  onSelect: (id: string) => void
  onToggleFavorite: (id: string) => void
}

function ComponentList({ items, onSelect, onToggleFavorite }: ComponentListProps) {
  if (items.length === 0) {
    return <p className="empty-state">Комплектующие пока не добавлены.</p>
  }

  return (
    <div className="component-list">
      {items.map((item) => (
        <article className="component-card" key={item.id}>
          <div className="component-icon">
            {item.category === 'Видеокарта' ? '▰' : item.category === 'Процессор' ? '▦' : '▤'}
          </div>
          <div className="component-info">
            <button className="text-button component-name" onClick={() => onSelect(item.id)}>
              {item.name}
            </button>
            <span className="muted">{item.category}</span>
            <strong>
              {new Intl.NumberFormat('ru-RU', {
                style: 'currency',
                currency: 'RUB',
                maximumFractionDigits: 0,
              }).format(item.price)}
            </strong>
          </div>
          <button
            className="favorite-button"
            aria-label={item.isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
            onClick={() => onToggleFavorite(item.id)}
          >
            {item.isFavorite ? '★' : '☆'}
          </button>
        </article>
      ))}
    </div>
  )
}

export default ComponentList
