interface ControlsProps {
  status: 'playing' | 'paused' | 'gameover';
  onPause: () => void;
  onReset: () => void;
}

export function Controls({ status, onPause, onReset }: ControlsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="text-[#0f0] tracking-wider mb-2" style={{ fontFamily: 'monospace' }}>
        CONTROLS
      </div>
      
      <div className="flex flex-col gap-2 text-[#888]" style={{ fontFamily: 'monospace', fontSize: '11px' }}>
        <div>← → : MOVE</div>
        <div>↑ : ROTATE</div>
        <div>↓ : SOFT DROP</div>
        <div>SPACE : HARD DROP</div>
      </div>
      
      <div className="flex flex-col gap-2 mt-3">
        <button
          onClick={onPause}
          disabled={status === 'gameover'}
          className="px-4 py-2 bg-black text-[#0f0] tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ 
            border: '3px solid #444',
            fontFamily: 'monospace',
            cursor: status === 'gameover' ? 'not-allowed' : 'pointer',
          }}
        >
          {status === 'paused' ? 'RESUME' : 'PAUSE'}
        </button>
        
        <button
          onClick={onReset}
          className="px-4 py-2 bg-black text-[#f00] tracking-wider"
          style={{ 
            border: '3px solid #444',
            fontFamily: 'monospace',
            cursor: 'pointer',
          }}
        >
          RESET
        </button>
      </div>
    </div>
  );
}
