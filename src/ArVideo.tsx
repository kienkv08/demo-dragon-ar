import { useNavigate, useParams } from "react-router-dom";
import { arTargets } from "./config/ar-config";

export default function ArVideo() {
  const { id } = useParams();
  const navigate = useNavigate();

  const target = arTargets.find((x) => x.id === id);

  if (!target) {
    return (
      <div className="h-screen flex items-center justify-center">
        Không tìm thấy video
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black">
      <button
        onClick={() => navigate("/")}
        className="absolute top-5 left-5 z-20 bg-white px-4 py-2 rounded-lg"
      >
        ← Quay lại
      </button>

      <video
        src={target.path}
        controls
        autoPlay
        playsInline
        className="w-full h-full object-contain"
      />
    </div>
  );
}