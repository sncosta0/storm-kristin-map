interface LoadingOverlayProps {
  message: string;
}

export default function LoadingOverlay({ message }: LoadingOverlayProps) {
  return (
    <div className="absolute inset-0 z-[2000] flex items-center justify-center bg-black/20 pointer-events-none">
      <div className="bg-white rounded-xl shadow-2xl px-6 py-4 flex items-center gap-3">
        <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm text-gray-700">{message}</span>
      </div>
    </div>
  );
}
