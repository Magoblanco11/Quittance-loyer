import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { Info } from 'lucide-react';

interface InfoTooltipProps {
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export function InfoTooltip({ children, icon, className }: InfoTooltipProps) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          className={`text-muted-foreground hover:text-foreground focus:outline-none p-2.5 -m-2.5 touch-manipulation ${className ?? ''}`}
          aria-label="Information"
        >
          {icon ?? <Info className="w-4 h-4" />}
        </button>
      </PopoverTrigger>
      <PopoverContent className="max-w-xs text-sm">
        {children}
      </PopoverContent>
    </Popover>
  );
}
