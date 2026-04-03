import { Logo } from "@/components/Logo"
import { supabase } from "@/lib/supabase"

export default async function HomePage(){
  const { data: locations } = await supabase.from('work_locations').select('id, name').eq('active', true).order('name')
  const { data: schedules } = await supabase.from('shift_schedules').select('*, work_locations(name)').eq('status', 'ativo').order('work_date', { ascending: false }).limit(10)

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <header className="bg-white/80 backdrop-blur-lg sticky top-0 z-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Logo />
            <div className="flex gap-3">
              <a href="/login/funcionario" className="btn btn-secondary px-4 py-2 rounded-lg text-sm font-medium">Login Funcionário</a>
              <a href="/login/gestao" className="btn btn-primary px-4 py-2 rounded-lg text-sm font-medium">Gestão ADM</a>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent mb-6">
            Mural de Escalas
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Cada funcionário escalado deve acessar com CPF e senha 1234 para confirmar, recusar ou marcar talvez.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {schedules?.map(schedule => (
            <div key={schedule.id} className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 p-8 border border-slate-100">
              <div className="flex items-start justify-between mb-4">
                <div className="text-2xl font-bold text-slate-900">{schedule.work_locations.name}</div>
                <div className="text-sm font-medium text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full">
                  {schedule.work_date}
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex gap-2 text-sm">
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">Supervisor loja</span>
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs">Suporte resp.</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
