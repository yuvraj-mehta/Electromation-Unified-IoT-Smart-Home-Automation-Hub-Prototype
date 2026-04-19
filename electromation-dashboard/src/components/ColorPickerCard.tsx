import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store/store';
import { setFeatureValue } from '../store/deviceApiSlice';
import { getFeature } from '../api/types';

interface ColorPickerProps {
  deviceId: string;
}

const PRESET_COLORS = ['#ffffff', '#ffd700', '#ff6b6b', '#4ecdc4', '#2e5bf0', '#a78bfa'];

export default function ColorPickerCard({ deviceId }: ColorPickerProps) {
  const dispatch = useDispatch<AppDispatch>();
  const device = useSelector((s: RootState) => s.deviceApi.devices[deviceId]);
  const colorFeature = device ? getFeature(device, 'color') : undefined;
  
  const storeValue = colorFeature?.current_value || '#ffffff';
  const [localColor, setLocalColor] = useState(storeValue);
  
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Only sink the value when the user isn't actively changing the color
    setLocalColor(storeValue);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [storeValue]);

  const handleColorChange = (color: string) => {
    setLocalColor(color);
    if (!colorFeature) return;

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      dispatch(setFeatureValue({ deviceId, featureId: colorFeature.id, value: color }) as any);
    }, 150);
  };

  if (!colorFeature) return null;

  return (
    <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-gray-900 font-semibold text-[0.9375rem]">Color</h3>
        <span className="text-[0.6875rem] font-bold text-gray-400 uppercase tracking-wider">{localColor}</span>
      </div>
      <div className="flex gap-3 items-center flex-wrap">
        {PRESET_COLORS.map(c => (
          <button 
            key={c}
            onClick={() => handleColorChange(c)}
            className={`w-9 h-9 rounded-full border-2 transition-all cursor-pointer ${
              localColor.toLowerCase() === c.toLowerCase() 
                ? 'border-gray-800 scale-110 shadow-md' 
                : 'border-gray-200 hover:scale-105 hover:border-gray-300'
            }`}
            style={{ background: c }} 
          />
        ))}
        {/* Custom Color Wheel */}
        <div 
          className={`relative w-9 h-9 rounded-full overflow-hidden border-2 transition-all ${
             !PRESET_COLORS.some(c => c.toLowerCase() === localColor.toLowerCase())
               ? 'border-gray-800 scale-110 shadow-md'
               : 'border-gray-300 hover:scale-105'
          }`}
        >
          <input 
            type="color" 
            value={localColor}
            onChange={(e) => handleColorChange(e.target.value)}
            className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer opacity-0 z-10"
          />
          <div 
            className="w-full h-full pointer-events-none" 
            style={{ 
              background: `conic-gradient(from 90deg, red, yellow, lime, aqua, blue, magenta, red)` 
            }} 
          />
        </div>
      </div>
    </div>
  );
}
