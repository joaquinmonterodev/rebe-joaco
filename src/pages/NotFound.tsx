import { Link } from 'react-router'

export function NotFound() {
  return (
    <div className="bg-gray-800 text-3xl text-white min-h-screen flex flex-col items-center justify-center gap-4">
      <h1>Página no encontrada</h1>
      <Link to="/login">Iniciar sesión</Link>
    </div>
  )
}