import { ChipRow, type ChipOption } from '@/components/ChipRow';
import { arNum, formatHour } from '@/lib/clock';
import type { Bedtime } from '@/hooks/useStoredBedtime';

const BED_HOURS = [21, 22, 23, 0, 1];
const MINUTES = [0, 30];

type Props = {
  value: Bedtime;
  onChange: (next: Bedtime) => void;
  accent: string;
  isRTL: boolean;
  ar: boolean;
};

/** Hour + half-hour pills for the usual bedtime. */
export function BedtimePicker({ value, onChange, accent, isRTL, ar }: Props) {
  const hourOpts: ChipOption<number>[] = BED_HOURS.map((h) => ({ value: h, label: formatHour(h, ar) }));
  const minuteOpts: ChipOption<number>[] = MINUTES.map((m) => {
    const raw = `:${String(m).padStart(2, '0')}`;
    return { value: m, label: ar ? arNum(raw) : raw };
  });
  return (
    <>
      <ChipRow
        options={hourOpts}
        selected={value.hour}
        onSelect={(hour) => onChange({ ...value, hour })}
        accent={accent}
        isRTL={isRTL}
      />
      <ChipRow
        options={minuteOpts}
        selected={value.minute}
        onSelect={(minute) => onChange({ ...value, minute })}
        accent={accent}
        isRTL={isRTL}
      />
    </>
  );
}
