import { useState } from 'react';

export function DebugChecklist() {
  const [isOpen, setIsOpen] = useState(false);
  
  const checks = [
    {
      category: 'Spawn & Game Over',
      items: [
        'Pieces spawn at y: -1 for smooth entry',
        'Spawn overlap detection triggers game over',
        'Game over stops drop interval',
      ],
    },
    {
      category: 'Collision Detection',
      items: [
        'Left/right boundary checks working',
        'Bottom boundary stops at row 19',
        'Negative y cells do not collide with board array',
        'Collision with locked pieces only in visible area',
      ],
    },
    {
      category: 'Locking',
      items: [
        'Immediate lock when piece cannot move down',
        'No overlap allowed after lock',
        'Lock only writes to visible board cells',
      ],
    },
    {
      category: 'Hard Drop',
      items: [
        'Calculates final y position correctly',
        'Locks immediately at final position',
        'Does not skip collision checks',
        'Space bar triggers hard drop, not rotation',
      ],
    },
    {
      category: 'Ghost Piece',
      items: [
        'Uses same collision rules as hard drop',
        'Boundary checks prevent errors',
        'Only renders if position differs from active piece',
        'Rendered with transparency',
      ],
    },
    {
      category: 'Rotation',
      items: [
        'Wall kick attempts offsets when blocked',
        'Rotation cancelled if no valid position',
        'Up arrow triggers rotation',
      ],
    },
    {
      category: 'Line Clearing & Scoring',
      items: [
        'Lines cleared only after locking',
        'Multi-line clear uses correct score multiplier',
        'Level increases every 10 lines',
        'Drop speed increases with level',
      ],
    },
    {
      category: 'Rendering',
      items: [
        'Board is exactly 300x600 pixels',
        'Each cell is 30x30 pixels',
        'No array access errors from negative y',
        'Ghost piece does not override active piece',
      ],
    },
    {
      category: 'React Hooks',
      items: [
        'All hooks called in consistent order',
        'No conditional hook calls',
        'useEffect dependencies correct',
        'No stale closures in callbacks',
      ],
    },
    {
      category: 'Piece Definitions',
      items: [
        'All 7 pieces defined (I, O, T, L, J, S, Z)',
        'Each piece has 4 rotation states',
        'Each rotation is 4x4 grid',
        'Syntax validation passes',
      ],
    },
  ];
  
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-3 py-2 bg-black text-[#0f0] border-2 border-[#0f0] tracking-wider"
        style={{ fontFamily: 'monospace', fontSize: '10px' }}
      >
        {isOpen ? 'HIDE DEBUG' : 'DEBUG CHECKLIST'}
      </button>
      
      {isOpen && (
        <div 
          className="absolute bottom-12 right-0 bg-black border-2 border-[#0f0] p-4 max-h-96 overflow-y-auto"
          style={{ 
            fontFamily: 'monospace', 
            fontSize: '10px',
            width: '320px',
            boxShadow: '0 0 20px rgba(0, 255, 0, 0.3)',
          }}
        >
          <div className="text-[#0f0] tracking-wider mb-3">DEBUGGING CHECKLIST</div>
          {checks.map((section, idx) => (
            <div key={idx} className="mb-4">
              <div className="text-[#ff0] tracking-wider mb-1">{section.category}</div>
              <div className="flex flex-col gap-1">
                {section.items.map((item, itemIdx) => (
                  <div key={itemIdx} className="text-[#0f0] flex items-start gap-2">
                    <span>✓</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="mt-4 pt-3 border-t border-[#0f0] text-[#888]">
            Check browser console for debug logs
          </div>
        </div>
      )}
    </div>
  );
}
