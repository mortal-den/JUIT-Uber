export default function Navbar({ items = [], activeTab, onChange }) {
  return (
    <nav className="sticky bottom-0 z-10 border-t border-[#2a2a2a] bg-[#111111]/95 backdrop-blur">
      <div className="mx-auto grid max-w-[375px] grid-cols-3 gap-2 px-4 py-3">
        {items.map((item) => {
          const isActive = item.key === activeTab

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onChange(item.key)}
              className={`flex flex-col items-center justify-center rounded-2xl px-3 py-2 text-xs font-medium transition ${
                isActive
                  ? 'bg-[#FF6B00] text-white'
                  : 'bg-[#1a1a1a] text-[#888888] hover:text-white'
              }`}
              aria-pressed={isActive}
            >
              <span className="text-sm">{item.icon}</span>
              <span className="mt-1">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
