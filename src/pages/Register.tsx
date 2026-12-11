import { Link } from 'react-router'
import { supabase } from '../lib/supabase'
import { useState } from 'react'
import { Modal } from '../components/Modal'
import type { AuthError } from '@supabase/supabase-js'
import { getAuthErrorMessage } from '../features/auth/authErrors'
import { Form, FormInput } from '../components/Form'
import { RadialButton } from '../components/RadialButton'

export function Register() {
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<AuthError | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error)
    }
    setSubmitting(false)
  }

  return (
    <div className="bg-bg text-white min-h-svh flex flex-col items-center justify-center gap-4 p-9">
      <Form className="justify-between" title="Registro" onSubmit={handleSubmit}>
        <FormInput
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ingresá tu nombre"
          required
        />
        <FormInput
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Ingresá tu correo electrónico"
          required
        />
        <FormInput
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Ingresá tu clave"
          required
        />
        <RadialButton
          type="submit"
          bgClassName="bg-[radial-gradient(100%_100%_at_100%_0%,#AA755B_0%,#915B4A_100%)] disabled:opacity-50 disabled:cursor-not-allowed"
          className="w-full my-4 !rounded-3xl"
          disabled={submitting}
        >
          {submitting ? 'Iniciando sesión...' : 'Ingresar'}
        </RadialButton>
        <p className="text-xs text-center text-gray-600">
          ¿Ya tenés cuenta?{" | "}
          <Link to="/login" className="text-primary text-xs self-end">
            Iniciar sesión
          </Link>
        </p>
        {error && <Modal title="Error al iniciar sesión" message={getAuthErrorMessage(error)} onClose={() => setError(null)} />}
      </Form>
    </div>
  )
}