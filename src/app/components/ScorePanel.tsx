interface ScorePanelProps {
  score: number;
  level: number;
  lines: number;
}

export function ScorePanel({ score, level, lines }: ScorePanelProps) {
  return (
    <div className="flex flex-col gap-4" style={{ fontFamily: 'monospace' }}>
      <div className="flex flex-col gap-1">
        <div className="text-[#0f0] tracking-wider">SCORE</div>
        <div 
          className="bg-black px-3 py-2 text-[#fff] text-right tracking-wider"
          style={{ border: '3px solid #444', minWidth: '120px' }}
        >
          {score.toString().padStart(6, '0')}
        </div>
      </div>
      
      <div className="flex flex-col gap-1">
        <div className="text-[#0f0] tracking-wider">LEVEL</div>
        <div 
          className="bg-black px-3 py-2 text-[#fff] text-right tracking-wider"
          style={{ border: '3px solid #444', minWidth: '120px' }}
        >
          {level.toString().padStart(2, '0')}
        </div>
      </div>
      
      <div className="flex flex-col gap-1">
        <div className="text-[#0f0] tracking-wider">LINES</div>
        <div 
          className="bg-black px-3 py-2 text-[#fff] text-right tracking-wider"
          style={{ border: '3px solid #444', minWidth: '120px' }}
        >
          {lines.toString().padStart(3, '0')}
        </div>
      </div>
    </div>
  );
}
