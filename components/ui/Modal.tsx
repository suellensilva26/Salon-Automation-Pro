import { ReactNode } from 'react'

type Props = { open: boolean; onClose?: () => void; title?: string; children: ReactNode }

export default function Modal({ open, onClose, title, children }: Props) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 backdrop-blur-sm p-6 sm:p-8" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="relative w-full max-w-[500px] rounded-2xl border border-[#F0F0F0] bg-white p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.08)] animate-modalIn" onClick={(e) => e.stopPropagation()}>
        {title && <h2 className="mb-4 type-h3">{title}</h2>}
        <button
          type="button"
          aria-label="Fechar"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#EEEEEE] text-[#999999] hover:bg-[#FFF5F9] hover:text-[#FF6B9D] transition"
        >
          ×
        </button>
        {children}
      </div>
    </div>
  )
}