import Image from "next/image"

export function Logo(){
  return (
    <div className="flex items-center gap-3">
      <Image 
        src="/assets/logo-arko.jpg" 
        alt="Arko Inovando soluções" 
        width={180} 
        height={96}
        priority
        className="h-12 w-auto object-contain"
      />
      <span className="text-xl font-bold text-slate-900 tracking-tight">Escalas</span>
    </div>
  )
}
