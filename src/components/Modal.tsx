import { useEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  title: string;
  message?: string;
  children?: ReactNode; // si se pasa, reemplaza al mensaje con botón "Cerrar"
  onClose: () => void;
}

export function Modal({ title, message, children, onClose }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // showModal() lo muestra por encima de todo, bloquea el fondo y permite cerrar con Escape
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={onClose}
      className="m-auto w-fit max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] overflow-y-auto bg-transparent text-gray-800 backdrop:bg-black/50"
    >
      {children ?? (
        <div className="bg-white p-4 rounded-md shadow-md">
          <p>{title}</p>
          <p>{message}</p>
          <button
            type="button"
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md cursor-pointer"
            onClick={onClose}
          >
            Cerrar
          </button>
        </div>
      )}
    </dialog>
  )
}
