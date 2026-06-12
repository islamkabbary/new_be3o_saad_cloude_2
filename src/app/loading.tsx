export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <i className="fa-solid fa-circle-notch fa-spin text-[#09537C] text-4xl"></i>
        <p className="text-gray-500 text-sm">Loading...</p>
      </div>
    </div>
  )
}
