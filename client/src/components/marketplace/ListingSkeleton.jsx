export default function ListingSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="cc-card rounded-2xl overflow-hidden animate-pulse">
          <div className="aspect-[4/3] bg-[#E6ECE7]/70" />
          <div className="p-4 space-y-3">
            <div className="flex justify-between">
              <div className="h-3 w-20 bg-[#E6ECE7] rounded-full" />
              <div className="h-3 w-14 bg-[#E6ECE7] rounded-full" />
            </div>
            <div className="h-4 w-4/5 bg-[#E6ECE7] rounded-full" />
            <div className="h-4 w-1/2 bg-[#E6ECE7] rounded-full" />
            <div className="pt-3 border-t border-[#F1F5F2] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[#E6ECE7]" />
                <div className="h-3 w-16 bg-[#E6ECE7] rounded-full" />
              </div>
              <div className="h-3 w-20 bg-[#E6ECE7] rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
