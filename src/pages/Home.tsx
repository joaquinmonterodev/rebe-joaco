import { Header } from '../components/Header/Header';
// import { useAuth } from '../features/auth/AuthContext';
// import { supabase } from '../lib/supabase';

export function Home() {
  // const { session } = useAuth();

  return (
    <div className="bg-bg min-h-dvh flex flex-col items-center gap-4 pt-4 pb-24 px-6">
      <Header/>
      <h1>Inicio</h1>
    </div>
  )
}