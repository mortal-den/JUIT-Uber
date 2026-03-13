const STATUS_STYLES = {
  requested: 'bg-[#92400e] text-[#fcd34d]',
  accepted: 'bg-[#1d4ed8] text-[#93c5fd]',
  in_progress: 'bg-[#FF6B00] text-white',
  completed: 'bg-[#14532d] text-[#86efac]',
  cancelled: 'bg-[#7f1d1d] text-[#fca5a5]'
}

const formatStatus = (status) => {
  if (!status) return 'Unknown'
  return status.replace(/_/g, ' ')
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_STYLES[status] ?? 'bg-[#2a2a2a] text-white'}`}
    >
      {formatStatus(status)}
    </span>
  )
}
