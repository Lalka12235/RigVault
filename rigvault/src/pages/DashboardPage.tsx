import { useEffect, useState } from 'react'
import type { PcComponent } from '../types/component'
import { getComponentsMock } from '../mocks/componentsMock'
import ComponentList from '../components/ComponentList'

type DashboardPageProps = {
  onAddClick: () => void
  onSelectComponent: (id: string) => void
  onToggleFavorite: (id: string) => void
}

function formatPrice(value: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(value)
}

function DashboardPage({
  onAddClick,
  onSelectComponent,
  onToggleFavorite,
}: DashboardPageProps) {
  const [components, setComponents] = useState<PcComponent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isActive = true

    getComponentsMock()
      .then((data) => {
        if (isActive) {
          setComponents(data)
          setIsLoading(false)
        }
      })
      .catch(() => {
        if (isActive) {
          setError('Не удалось загрузить комплектующие.')
          setIsLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [])

  const totalCost = components.reduce(
    (sum, component) => sum + component.price * component.quantity,
    0,
  )
  const workingCount = components.filter((component) => component.isWorking).length

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ВАША КОЛЛЕКЦИЯ</p>
          <h1>Обзор</h1>
          <p className="muted">
            RigVault помогает хранить информацию о комплектующих вашего компьютера.
          </p>
        </div>
        <button className="primary-button" onClick={onAddClick}>
          ＋ Добавить компонент
        </button>
      </div>

      {isLoading ? (
        <p className="loading-state" role="status">Загрузка...</p>
      ) : error ? (
        <p className="empty-state" role="alert">{error}</p>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <span className="muted">Всего компонентов</span>
              <strong>{components.length}</strong>
              <small>Записей в коллекции</small>
            </div>
            <div className="stat-card">
              <span className="muted">Общая стоимость</span>
              <strong>{formatPrice(totalCost)}</strong>
              <small>С учётом количества</small>
            </div>
            <div className="stat-card">
              <span className="muted">В рабочем состоянии</span>
              <strong>{workingCount}</strong>
              <small>Из {components.length} компонентов</small>
            </div>
          </div>

          <div className="section-heading">
            <div>
              <h2>Комплектующие</h2>
              <p className="muted">Данные получены из демонстрационного источника</p>
            </div>
          </div>
          <ComponentList
            items={components}
            onSelect={onSelectComponent}
            onToggleFavorite={onToggleFavorite}
          />
        </>
      )}
    </section>
  )
}

export default DashboardPage
