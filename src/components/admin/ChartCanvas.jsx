import Chart from 'chart.js/auto';
import { useEffect, useRef } from 'react';

/** buildConfig(ctx) trả về cấu hình Chart.js; phải ổn định (useCallback) để không vẽ lại thừa. */
export default function ChartCanvas({ buildConfig, height, label }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const chart = new Chart(canvasRef.current, buildConfig(canvasRef.current.getContext('2d')));
    return () => chart.destroy();
  }, [buildConfig]);
  return (
    <div className="position-relative w-100" style={{ height }}>
      <canvas ref={canvasRef} role="img" aria-label={label} />
    </div>
  );
}
