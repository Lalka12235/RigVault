import type { PcComponent } from '../types/component'

export const mockComponents: PcComponent[] = [
  {
    id: '1',
    name: 'GeForce RTX 4070 SUPER',
    category: 'Видеокарта',
    description: 'Видеокарта для игрового ПК.',
    price: 65990,
    quantity: 1,
    purchaseDate: '2025-03-12',
    isWorking: true,
    isFavorite: true,
  },
  {
    id: '2',
    name: 'Ryzen 7 7800X3D',
    category: 'Процессор',
    description: 'Процессор для игр и повседневных задач.',
    price: 38990,
    quantity: 1,
    purchaseDate: '2025-02-04',
    isWorking: true,
    isFavorite: false,
  },
  {
    id: '3',
    name: 'Kingston Fury Beast 32 GB',
    category: 'Оперативная память',
    description: 'Комплект оперативной памяти DDR5.',
    price: 10990,
    quantity: 2,
    purchaseDate: '2025-01-20',
    isWorking: true,
    isFavorite: true,
  },
]

/**
 * Имитирует запрос к серверу и возвращает демонстрационные комплектующие.
 */
export function getComponentsMock(): Promise<PcComponent[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockComponents), 600)
  })
}
