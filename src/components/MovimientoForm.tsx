import { useEffect, useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { ETIQUETAS_TIPO } from '../lib/movimientos';
import { supabase } from '../lib/supabase';
import type { ICategoria } from '../types/ICategoria';
import type { IMovimiento } from '../types/IMovimiento';
import { Form, FormInput, FormSelect } from './Form';
import { RadialButton } from './RadialButton';

interface MovimientoFormProps {
  onGuardado: () => void;
  onCancelar: () => void;
}

// Fecha local en formato YYYY-MM-DD (toISOString usaría UTC)
function fechaDeHoy() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

export function MovimientoForm({ onGuardado, onCancelar }: MovimientoFormProps) {
  const { session } = useAuth();
  const [tipo, setTipo] = useState<IMovimiento['tipo']>('egreso');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState(fechaDeHoy);
  const [descripcion, setDescripcion] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [categorias, setCategorias] = useState<ICategoria[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;

    supabase
      .from('categorias')
      .select('id, nombre, tipo')
      .order('nombre')
      .overrideTypes<ICategoria[], { merge: false }>()
      .then(({ data, error }) => {
        if (cancelado) return;
        if (error) {
          console.error('Error al cargar las categorías:', error);
          setError('No se pudieron cargar las categorías.');
        } else {
          setCategorias(data);
        }
      });

    return () => { cancelado = true; };
  }, []);

  const tipoCategoria = tipo === 'ingreso' ? 'ingreso' : 'gasto';
  const categoriasDelTipo = categorias.filter((categoria) => categoria.tipo === tipoCategoria);

  function handleTipoChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setTipo(e.target.value as IMovimiento['tipo']);
    setCategoriaId(''); // las categorías dependen del tipo
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!session) return;

    setSubmitting(true);
    setError(null);

    const { error } = await supabase.from('movimientos').insert({
      perfil_id: session.user.id,
      tipo,
      monto: Number(monto),
      fecha,
      descripcion: descripcion.trim() || null,
      categoria_id: categoriaId || null,
    });

    setSubmitting(false);

    if (error) {
      console.error('Error al guardar el movimiento:', error);
      setError('No se pudo guardar el movimiento. Intentá de nuevo.');
      return;
    }

    onGuardado();
  }

  return (
    <Form title="Nuevo movimiento" onSubmit={handleSubmit}>
      <label className="flex flex-col gap-1 text-sm">
        Tipo
        <FormSelect value={tipo} onChange={handleTipoChange}>
          {Object.entries(ETIQUETAS_TIPO).map(([valor, etiqueta]) => (
            <option key={valor} value={valor}>{etiqueta}</option>
          ))}
        </FormSelect>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Monto
        <FormInput
          type="number"
          inputMode="decimal"
          min="0.01"
          max="99999999.99"
          step="0.01"
          value={monto}
          onChange={(e) => setMonto(e.target.value)}
          placeholder="0,00"
          required
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Fecha
        <FormInput
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          required
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Descripción
        <FormInput
          type="text"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Opcional"
        />
      </label>

      {/* El pago de tarjeta no tiene categorías propias */}
      {tipo !== 'pago_tarjeta' && (
        <label className="flex flex-col gap-1 text-sm">
          Categoría
          <FormSelect value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
            <option value="">Sin categoría</option>
            {categoriasDelTipo.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>
            ))}
          </FormSelect>
        </label>
      )}

      {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}

      <RadialButton
        type="submit"
        bgClassName="bg-[radial-gradient(100%_100%_at_100%_0%,#AA755B_0%,#915B4A_100%)] disabled:opacity-50 disabled:cursor-not-allowed"
        className="w-full mt-4 !rounded-3xl"
        disabled={submitting}
      >
        {submitting ? 'Guardando...' : 'Guardar'}
      </RadialButton>
      <button type="button" className="text-primary text-sm cursor-pointer" onClick={onCancelar}>
        Cancelar
      </button>
    </Form>
  );
}
