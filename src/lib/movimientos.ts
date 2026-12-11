import type { IMovimiento } from '../types/IMovimiento';

export const ETIQUETAS_TIPO: Record<IMovimiento['tipo'], string> = {
  ingreso: 'Ingreso',
  egreso: 'Egreso',
  pago_tarjeta: 'Pago de tarjeta',
};
