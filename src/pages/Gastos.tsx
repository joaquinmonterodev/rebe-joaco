import { useEffect, useState } from 'react';
import { Header } from '../components/Header/Header';
import { Modal } from '../components/Modal';
import { MovimientoForm } from '../components/MovimientoForm';
import { RadialButton } from '../components/RadialButton';
import { ETIQUETAS_TIPO } from '../lib/movimientos';
import { supabase } from '../lib/supabase';
import type { IMovimiento } from '../types/IMovimiento';

const CANTIDAD_MOVIMIENTOS = 10;

const formatoMonto = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });
const formatoFecha = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });

// Sin la hora, JS interpreta la fecha en UTC y puede mostrar el día anterior
function formatearFecha(fecha: string) {
  return formatoFecha.format(new Date(`${fecha}T00:00:00`));
}

export function Gastos() {
  const [movimientos, setMovimientos] = useState<IMovimiento[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [dineroActual, setDineroActual] = useState<number | null>(null);
  const [errorDinero, setErrorDinero] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [recarga, setRecarga] = useState(0); // al cambiar, se vuelven a pedir los datos

  useEffect(() => {
    let cancelado = false;

    async function cargarMovimientos() {
      const { data, error } = await supabase
        .from('movimientos')
        .select('id, tipo, monto, fecha, descripcion, categorias(nombre), perfiles(nombre)')
        .order('fecha', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(CANTIDAD_MOVIMIENTOS)
        .overrideTypes<IMovimiento[], { merge: false }>();

      if (cancelado) return;

      if (error) {
        console.error('Error al cargar los movimientos:', error);
        setError(true);
      } else {
        setMovimientos(data);
        setError(false);
      }
      setLoading(false);
    }

    // La suma se hace en la base: acá solo tenemos los últimos movimientos
    async function cargarDineroActual() {
      const { data, error } = await supabase.rpc('dinero_actual');

      if (cancelado) return;

      if (error) {
        console.error('Error al cargar el dinero actual:', error);
        setErrorDinero(true);
      } else {
        setDineroActual(data);
        setErrorDinero(false);
      }
    }

    cargarMovimientos();
    cargarDineroActual();

    return () => { cancelado = true; };
  }, [recarga]);

  function handleGuardado() {
    setModalAbierto(false);
    setRecarga((actual) => actual + 1);
  }

  return (
    <div className="bg-bg min-h-dvh flex flex-col items-center gap-4 pt-4 pb-40 px-6">
      <Header/>
      <div className="bg-card bg-gradient-to-t from-white to-[#f4f7fb] flex flex-col gap-2 px-9 py-6 rounded-[40px] border-4 border-white shadow-[0px_30px_30px_-20px_rgba(74,45,35,0.2)] max-w-sm w-full">
        <h2 className="text-primary text-xl font-semibold">Dinero actual</h2>

        {errorDinero ? (
          <p role="alert" className="text-red-700 text-sm">No se pudo cargar el dinero actual.</p>
        ) : dineroActual === null ? (
          <p className="text-text/60 text-sm">Cargando...</p>
        ) : (
          <p className={`text-3xl font-semibold break-words ${dineroActual < 0 ? 'text-red-700' : 'text-text'}`}>
            {formatoMonto.format(dineroActual)}
          </p>
        )}
      </div>

      <div className="bg-card bg-gradient-to-t from-white to-[#f4f7fb] flex flex-col gap-4 p-9 rounded-[40px] border-4 border-white shadow-[0px_30px_30px_-20px_rgba(74,45,35,0.2)] max-w-sm w-full">
        <h2 className="text-primary text-xl font-semibold">Últimos movimientos</h2>

        {loading && <p className="text-text/60 text-sm">Cargando...</p>}

        {error && (
          <p role="alert" className="text-red-700 text-sm">No se pudieron cargar los movimientos.</p>
        )}

        {!loading && !error && movimientos.length === 0 && (
          <p className="text-text/60 text-sm">Todavía no hay movimientos.</p>
        )}

        {movimientos.length > 0 && (
          <ul className="flex flex-col divide-y divide-black/10">
            {movimientos.map((movimiento) => {
              const esIngreso = movimiento.tipo === 'ingreso';
              const categoria = movimiento.categorias?.nombre ?? ETIQUETAS_TIPO[movimiento.tipo];

              return (
                <li key={movimiento.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="text-text font-medium truncate">{movimiento.descripcion || categoria}</p>
                    <p className="text-text/60 text-xs">
                      {movimiento.descripcion && `${categoria} · `}
                      {movimiento.perfiles.nombre} · {formatearFecha(movimiento.fecha)}
                    </p>
                  </div>
                  <span className={`shrink-0 font-semibold ${esIngreso ? 'text-green-700' : 'text-red-700'}`}>
                    {esIngreso ? '+' : '-'}{formatoMonto.format(movimiento.monto)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <RadialButton
        aria-label="Cargar movimiento"
        bgClassName="bg-[radial-gradient(100%_100%_at_100%_0%,#AA755B_0%,#915B4A_100%)]"
        className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-6 z-20 w-14 !h-14 !px-0 !rounded-full !text-3xl"
        onClick={() => setModalAbierto(true)}
      >
        +
      </RadialButton>

      {modalAbierto && (
        <Modal title="Nuevo movimiento" onClose={() => setModalAbierto(false)}>
          <MovimientoForm onGuardado={handleGuardado} onCancelar={() => setModalAbierto(false)} />
        </Modal>
      )}
    </div>
  )
}
