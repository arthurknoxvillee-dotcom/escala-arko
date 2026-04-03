import { Logo } from "@/components/Logo"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"

export default function LoginFuncionarioPage() {
  const token = cookies().get('arko_token')?.value

  if (token) {
    redirect('/funcionario')
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-200 p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-slate-200 p-10">
        <div className="text-center mb-10">
          <Logo />
        </div>

        <form action="/api/auth/funcionario" method="POST" className="space-y-6">
          <div>
            <label htmlFor="cpf" className="block text-sm font-medium text-slate-700 mb-2">
              CPF
            </label>
            <input
              type="text"
              id="cpf"
              name="cpf"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="000.000.000-00"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl font-semibold text-lg transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Entrar
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Senha padrão: <strong>1234</strong>
        </p>
      </div>
    </main>
  )
}
