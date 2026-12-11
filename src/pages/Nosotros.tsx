import { useEffect, useRef, useState, type ChangeEvent, type PointerEvent } from 'react';
import { Header } from '../components/Header/Header';
import { Modal } from '../components/Modal';
import { RadialButton } from '../components/RadialButton';
import { useAuth } from '../features/auth/AuthContext';
import { cargarFotos, eliminarFoto, rotacionDesdeId, subirFoto } from '../lib/fotos';
import type { IFoto } from '../types/IFoto';

const DURACION_APRETADO = 2000; // ms que hay que mantener apretada una foto
const TOLERANCIA_MOVIMIENTO = 10; // px: si el dedo se mueve más, es scroll y no cuenta

const fondoBoton = 'bg-[radial-gradient(100%_100%_at_100%_0%,#AA755B_0%,#915B4A_100%)]';

// Detecta cuando se mantiene apretado un elemento. Se cancela si se suelta,
// si el dedo se mueve (scroll) o si el navegador toma el gesto (pointercancel).
function useMantenerApretado(onCumplido: () => void) {
  const timer = useRef<number | null>(null);
  const inicio = useRef<{ x: number; y: number } | null>(null);
  const [apretando, setApretando] = useState(false);

  function cancelar() {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    inicio.current = null;
    setApretando(false);
  }

  useEffect(() => {
    const t = timer;
    return () => {
      if (t.current !== null) window.clearTimeout(t.current);
    };
  }, []);

  return {
    apretando,
    handlers: {
      onPointerDown(event: PointerEvent) {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        inicio.current = { x: event.clientX, y: event.clientY };
        setApretando(true);
        timer.current = window.setTimeout(() => {
          cancelar();
          navigator.vibrate?.(40);
          onCumplido();
        }, DURACION_APRETADO);
      },
      onPointerMove(event: PointerEvent) {
        if (!inicio.current) return;
        const distancia = Math.hypot(event.clientX - inicio.current.x, event.clientY - inicio.current.y);
        if (distancia > TOLERANCIA_MOVIMIENTO) cancelar();
      },
      onPointerUp: cancelar,
      onPointerLeave: cancelar,
      onPointerCancel: cancelar,
      // Evita el menú del navegador ("guardar imagen", etc.) al mantener apretado
      onContextMenu: (event: React.MouseEvent) => event.preventDefault(),
    },
  };
}

function Polaroid({ foto, onMantenerApretado }: { foto: IFoto; onMantenerApretado: (foto: IFoto) => void }) {
  const { apretando, handlers } = useMantenerApretado(() => onMantenerApretado(foto));
  const rotacion = rotacionDesdeId(foto.id);

  return (
    <li
      {...handlers}
      // Mientras se mantiene apretada se "despega" despacio, como indicador de progreso
      style={{
        transform: `rotate(${rotacion}deg) scale(${apretando ? 1.08 : 1})`,
        transitionDuration: apretando ? `${DURACION_APRETADO}ms` : '200ms',
      }}
      className={`polaroid relative w-[112%] origin-top transition-transform ease-out [&:nth-child(n+4)]:-mt-6 ${apretando ? 'z-10' : ''}`}
    >
      <span className="pin" aria-hidden="true" />
      <img
        src={foto.url}
        alt={foto.descripcion ?? 'Foto de nosotros'}
        loading="lazy"
        draggable={false}
        className="pointer-events-none block aspect-square w-full object-cover bg-black/10"
      />
    </li>
  );
}

export function Nosotros() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const inputRef = useRef<HTMLInputElement>(null);

  const [fotos, setFotos] = useState<IFoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [errorSubida, setErrorSubida] = useState(false);
  const [recarga, setRecarga] = useState(0); // al cambiar, se vuelven a pedir las fotos
  const [fotoAEliminar, setFotoAEliminar] = useState<IFoto | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState(false);

  useEffect(() => {
    let cancelado = false;

    cargarFotos()
      .then((data) => {
        if (cancelado) return;
        setFotos(data);
        setError(false);
      })
      .catch((err) => {
        if (cancelado) return;
        console.error('Error al cargar las fotos:', err);
        setError(true);
      })
      .finally(() => {
        if (!cancelado) setLoading(false);
      });

    return () => { cancelado = true; };
  }, [recarga]);

  async function handleArchivo(event: ChangeEvent<HTMLInputElement>) {
    const archivo = event.target.files?.[0];
    event.target.value = ''; // permite volver a elegir la misma foto
    if (!archivo || !userId) return;

    setSubiendo(true);
    setErrorSubida(false);
    try {
      await subirFoto(userId, archivo);
      setRecarga((actual) => actual + 1);
    } catch (err) {
      console.error('Error al subir la foto:', err);
      setErrorSubida(true);
    } finally {
      setSubiendo(false);
    }
  }

  function abrirEliminar(foto: IFoto) {
    setErrorEliminar(false);
    setFotoAEliminar(foto);
  }

  function cerrarEliminar() {
    if (eliminando) return;
    setFotoAEliminar(null);
  }

  async function confirmarEliminar() {
    if (!fotoAEliminar) return;
    setEliminando(true);
    setErrorEliminar(false);
    try {
      await eliminarFoto(fotoAEliminar);
      const id = fotoAEliminar.id;
      setFotos((actuales) => actuales.filter((foto) => foto.id !== id));
      setFotoAEliminar(null);
    } catch (err) {
      console.error('Error al eliminar la foto:', err);
      setErrorEliminar(true);
    } finally {
      setEliminando(false);
    }
  }

  const esMia = fotoAEliminar?.perfil_id === userId;

  return (
    <div className="bg-bg h-dvh flex flex-col items-center gap-4 pt-4 px-4 pb-[calc(5rem+env(safe-area-inset-bottom))]">
      <div className="w-full px-2">
        <Header />
      </div>

      {/* El marco queda fijo; lo que se desliza es el corcho de adentro */}
      <section aria-label="Pizarra de fotos" className="marco-madera flex-1 min-h-0 w-full max-w-3xl rounded-lg p-3">
        <div className="corcho relative h-full overflow-y-auto overscroll-contain rounded-sm">
          {(loading || error || errorSubida || fotos.length === 0) && (
            <p
              role={error || errorSubida ? 'alert' : undefined}
              className={`sticky top-3 z-10 mx-auto mt-3 w-fit max-w-[85%] rounded-sm bg-[#fdf6d8] px-3 py-1.5 text-center text-sm shadow-md ${error || errorSubida ? 'text-red-700' : 'text-text/70'}`}
            >
              {error
                ? 'No se pudieron cargar las fotos.'
                : errorSubida
                  ? 'No se pudo subir la foto.'
                  : loading
                    ? 'Cargando...'
                    : 'Todavía no hay fotos. ¡Subí la primera con el +!'}
            </p>
          )}

          {/* 3 por fila. Cada foto es un poco más ancha que su columna y las filas
              se suben sobre la anterior, así se pisan entre sí; las más nuevas quedan encima. */}
          <ul className="grid grid-cols-3 justify-items-center px-6 pt-6 pb-28">
            {fotos.map((foto) => (
              <Polaroid key={foto.id} foto={foto} onMantenerApretado={abrirEliminar} />
            ))}
          </ul>
        </div>
      </section>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleArchivo}
      />

      <RadialButton
        aria-label={subiendo ? 'Subiendo foto' : 'Agregar foto'}
        aria-busy={subiendo}
        disabled={subiendo}
        bgClassName={fondoBoton}
        className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-6 z-20 w-14 !h-14 !px-0 !rounded-full !text-3xl disabled:opacity-70 disabled:cursor-wait"
        onClick={() => inputRef.current?.click()}
      >
        {subiendo ? <span className="inline-block size-6 animate-spin rounded-full border-[3px] border-white/40 border-t-white align-middle" /> : '+'}
      </RadialButton>

      {fotoAEliminar && (
        <Modal title={esMia ? 'Eliminar foto' : 'Foto de otra persona'} onClose={cerrarEliminar}>
          <div className="bg-card bg-gradient-to-t from-white to-[#f4f7fb] flex flex-col items-center gap-4 p-9 rounded-[40px] border-4 border-white shadow-[0px_30px_30px_-20px_rgba(74,45,35,0.2)] w-[min(24rem,calc(100vw-2rem))]">
            <h2 className="text-primary text-2xl font-semibold text-center">
              {esMia ? '¿Eliminar esta foto?' : 'No podés eliminar esta foto'}
            </h2>

            <img
              src={fotoAEliminar.url}
              alt=""
              className="box-content w-32 aspect-square object-cover rotate-[-3deg] bg-[#fffdf8] p-2 pb-7 shadow-[2px_8px_14px_-4px_rgba(40,20,5,0.55)]"
            />

            <p className="text-text/70 text-sm text-center">
              {esMia
                ? 'Se va a sacar de la pizarra para los dos y no se puede deshacer.'
                : 'Solo quien subió la foto puede eliminarla.'}
            </p>

            {errorEliminar && (
              <p role="alert" className="text-red-700 text-sm text-center">No se pudo eliminar la foto.</p>
            )}

            {esMia ? (
              <>
                <RadialButton
                  bgClassName="bg-[radial-gradient(100%_100%_at_100%_0%,#d9534f_0%,#a5281f_100%)] disabled:opacity-50 disabled:cursor-not-allowed"
                  className="w-full mt-2 !rounded-3xl"
                  disabled={eliminando}
                  onClick={confirmarEliminar}
                >
                  {eliminando ? 'Eliminando...' : 'Eliminar'}
                </RadialButton>
                <button
                  type="button"
                  className="text-primary text-sm cursor-pointer disabled:opacity-50"
                  disabled={eliminando}
                  onClick={cerrarEliminar}
                >
                  Cancelar
                </button>
              </>
            ) : (
              <RadialButton bgClassName={fondoBoton} className="w-full mt-2 !rounded-3xl" onClick={cerrarEliminar}>
                Entendido
              </RadialButton>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
