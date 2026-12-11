export type IMovimiento = {
  id: string;
  tipo: 'ingreso' | 'egreso' | 'pago_tarjeta';
  monto: number;
  fecha: string;
  descripcion: string | null;
  categorias: { nombre: string } | null;
  perfiles: { nombre: string };
};