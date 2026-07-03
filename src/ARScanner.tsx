import { useEffect, useRef, useState } from 'react';
import 'mind-ar/dist/mindar-image-three.prod.js';
import { arTargets } from './config/ar-config';
import { useNavigate } from 'react-router-dom';

declare global {
  interface Window {
    MINDAR: any;
  }
}

interface ARScannerProps {
  onClose: () => void;
}

export default function ARScanner({ onClose }: ARScannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [detectedTargetIndex, setDetectedTargetIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isMatchError, setIsMatchError] = useState(false);
  const mindarThreeRef = useRef<any>(null);
    const navigate = useNavigate(); 

  useEffect(() => {
    let active = true;

    const startAR = async () => {
      if (!containerRef.current) return;

      try {
        const mindarThree = new window.MINDAR.IMAGE.MindARThree({
          container: containerRef.current,
          imageTargetSrc: '/targets.mind',
          uiLoading: 'yes',
          uiScanning: 'yes',
          uiError: 'yes'
        });
        
        mindarThreeRef.current = mindarThree;
        
        const { renderer, scene, camera } = mindarThree;

        // Lấy tất cả anchors từ MindAR
        const anchors = arTargets.map(target => mindarThree.addAnchor(target.targetIndex));

        anchors.forEach((anchor: any, index: number) => {
          anchor.onTargetFound = () => {
            if (active) {
              setDetectedTargetIndex(index);
              setIsMatchError(false);
            }
          };
          
          anchor.onTargetLost = () => {
             // Có thể reset khi mất mục tiêu
             // setDetectedTargetIndex(null);
          };
        });

        await mindarThree.start();

        if (active) {
          renderer.setAnimationLoop(() => {
            renderer.render(scene, camera);
          });
        }

      } catch (err: any) {
        if (active) {
          console.error("Lỗi khi khởi tạo AR:", err);
          setError("Không thể khởi động camera. Vui lòng cấp quyền truy cập camera.");
        }
      }
    };

    startAR();

    return () => {
      active = false;
      if (mindarThreeRef.current) {
        try {
          mindarThreeRef.current.stop();
          if (mindarThreeRef.current.renderer) {
              mindarThreeRef.current.renderer.setAnimationLoop(null);
          }
        } catch(e) {
            console.error(e);
        }
      }
    };
  }, []);

  const handleScanClick = () => {
    if (detectedTargetIndex !== null) {
      const target = arTargets.find(t => t.targetIndex === detectedTargetIndex);
      if (target) {
         if (mindarThreeRef.current) {
             mindarThreeRef.current.stop();
         }
         navigate(`/ar-video/${target.id}`);
      }
    } else {
      setIsMatchError(true);
      // Tự động ẩn thông báo lỗi sau 3 giây
      setTimeout(() => setIsMatchError(false), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black">
      <div 
        ref={containerRef} 
        className="mindar-container w-full h-full relative overflow-hidden"
      />
      
      {/* Nút Đóng */}
      <button 
        onClick={onClose}
        className="absolute top-6 right-6 z-[110] w-10 h-10 bg-black/50 backdrop-blur text-white rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Thông báo lỗi */}
      {error && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[110] bg-white/90 p-6 rounded-2xl text-center shadow-xl max-w-sm w-full mx-4">
          <p className="text-crimson font-medium mb-4">{error}</p>
          <button onClick={onClose} className="btn-primary py-2 px-6">Đóng</button>
        </div>
      )}

      {/* Thông báo không khớp */}
      {isMatchError && (
        <div className="absolute top-24 left-1/2 transform -translate-x-1/2 z-[110] w-11/12 max-w-md animate-fade-in-up">
           <div className="bg-crimson text-white px-4 py-3 rounded-lg shadow-lg text-sm text-center">
              Ảnh không khớp. Vui lòng hướng camera vào trang sách có hình AR trong sách Đời Người Đời Kể.
           </div>
        </div>
      )}

      {/* Nút Quét / Xác nhận */}
      <div className="absolute bottom-10 left-0 right-0 z-[110] flex justify-center px-4">
        <button
  onClick={handleScanClick}
  className={`
    relative px-8 py-4 rounded-full font-bold flex items-center gap-2
    transition-all duration-300
    ${
      detectedTargetIndex !== null
        ? `
          bg-gradient-to-r from-amber-300 to-yellow-400
          text-black
          shadow-[0_0_20px_rgba(255,215,0,0.8)]
          ring-4 ring-yellow-300/60
          animate-pulse
          scale-105
          hover:scale-110
        `
        : `
          bg-white/20
          text-white
          backdrop-blur
          border border-white/50
          hover:bg-white/30
        `
    }
  `}
>
  {/* Vầng sáng phía sau */}
  {detectedTargetIndex !== null && (
    <span className="absolute inset-0 rounded-full bg-yellow-300 opacity-40 blur-xl animate-ping"></span>
  )}

  <svg
    className="relative w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>

  <span className="relative">
    {detectedTargetIndex !== null ? "▶ Phát video" : "📷 Quét ảnh"}
  </span>
</button>
      </div>
      
      {/* Khung ngắm */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[105] pointer-events-none w-64 h-64 border-2 border-white/50 rounded-2xl flex flex-col items-center justify-center">
         <div className="w-8 h-8 border-t-4 border-l-4 border-white absolute top-0 left-0 rounded-tl-xl"></div>
         <div className="w-8 h-8 border-t-4 border-r-4 border-white absolute top-0 right-0 rounded-tr-xl"></div>
         <div className="w-8 h-8 border-b-4 border-l-4 border-white absolute bottom-0 left-0 rounded-bl-xl"></div>
         <div className="w-8 h-8 border-b-4 border-r-4 border-white absolute bottom-0 right-0 rounded-br-xl"></div>
      </div>
    </div>
  );
}
