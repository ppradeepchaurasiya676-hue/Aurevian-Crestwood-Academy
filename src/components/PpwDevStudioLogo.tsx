import { ExternalLink } from 'lucide-react';
import { SCHOOL_INFO } from '../lib/pdf';

interface PpwDevStudioLogoProps {
  compact?: boolean;
  showButton?: boolean;
  buttonLabel?: string;
}

export function PpwDevStudioLogo({
  compact = false,
  showButton = true,
  buttonLabel = 'View Portfolio',
}: PpwDevStudioLogoProps) {
  return (
    <div className="inline-flex flex-col items-start gap-2.5 w-full sm:w-auto">
      <a
        href={SCHOOL_INFO.portfolioUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="PPW DevStudio by Pradeep Kumar — Visit Portfolio"
        className={`inline-flex items-center ${
          compact ? 'gap-2.5 px-3 py-2.5' : 'gap-2.5 sm:gap-3.5 px-3.5 sm:px-4 py-2.5 sm:py-3'
        } rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 font-['Plus_Jakarta_Sans',sans-serif] leading-none whitespace-nowrap max-w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0077B6]`}
      >
        <span
          className={`relative flex items-center justify-center ${
            compact
              ? 'w-11 h-11 rounded-[11px] text-[12px]'
              : 'w-11 h-11 sm:w-[56px] sm:h-[56px] rounded-[11px] sm:rounded-[14px] text-[13px] sm:text-[15px]'
          } bg-gradient-to-br from-[#102A5C] to-[#138FD0] text-white font-extrabold tracking-tight shrink-0 select-none`}
        >
          PPW
          <span
            aria-hidden="true"
            className={`absolute -top-[3px] -right-[3px] ${
              compact ? 'w-[11px] h-[11px]' : 'w-[11px] h-[11px] sm:w-[14px] sm:h-[14px]'
            } rounded-full bg-[#FBBF24] border-2 border-white`}
          />
        </span>
        <span className="flex flex-col justify-center min-w-0">
          <span
            className={`${
              compact ? 'text-[19px]' : 'text-[20px] sm:text-[26px]'
            } leading-[1.08] tracking-[-0.02em] whitespace-nowrap`}
          >
            <span className="font-extrabold text-[#0F2557]">PPW</span>{' '}
            <span className="font-light text-[#0EA5E9]">DevStudio</span>
          </span>
          <span
            className={`mt-1 ${
              compact
                ? 'text-[9.5px] tracking-[1.4px]'
                : 'text-[10px] sm:text-[14px] tracking-[1.5px] sm:tracking-[2px]'
            } font-semibold uppercase text-[#475569] leading-none whitespace-nowrap`}
          >
            BY PRADEEP KUMAR
          </span>
        </span>
      </a>

      {showButton && (
        <a
          href={SCHOOL_INFO.portfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0077B6] hover:bg-[#005F94] active:bg-[#004E7A] text-white text-sm font-semibold shadow-[0_6px_18px_rgba(0,119,182,0.28)] hover:shadow-[0_10px_24px_rgba(0,95,148,0.38)] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0077B6]"
        >
          <span>{buttonLabel}</span>
          <ExternalLink className="w-4 h-4 shrink-0" />
        </a>
      )}
    </div>
  );
}
