import { Logo } from "@/components/Logo"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"

export default function LoginGestaoPage() {
  const token = cookies().get('arko_admin_token')?.value

  if (token) {
    redirect('/admin')
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-200 p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-slate-200 p-10">
        <div className="text-center mb-10">
          <Logo />
          <h1 className="text-2xl font-bold text-slate-900 mt-4">Gestão ADM</h1>
        </div>

        <form action="/api/auth/gestao" method="POST" className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-2">
              Usuário
            </label>
            <input
              type="text"
              id="username"
              name="username"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              placeholder="gestaoadm"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
              Senha
            </label>
            <input
              type="password"
              id="password"
              name="password"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              placeholder="******"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-xl font-semibold text-lg transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Acessar Gestão
          </button>
        </form>
      </div>
    </main>
  )
}
