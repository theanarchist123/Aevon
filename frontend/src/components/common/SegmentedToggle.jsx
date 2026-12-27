import { Box, ButtonBase } from '@mui/material';

/** Pill switch, as used for "All Posts / Promotions" on the reference page. */
export default function SegmentedToggle({ label, options, value, onChange }) {
  return (
    <Box role="group" aria-label={label} sx={{ display: 'flex', p: 0.5, border: '1px solid', borderColor: 'divider', borderRadius: 99 }}>
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <ButtonBase
            key={option.id}
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            sx={{ flex: 1, py: 1, borderRadius: 99, font: 'inherit', fontWeight: 700, border: '1px solid', borderColor: selected ? 'primary.main' : 'transparent', color: selected ? 'primary.main' : 'text.secondary', bgcolor: selected ? 'rgba(10,124,255,.12)' : 'transparent' }}
          >
            {option.label}
          </ButtonBase>
        );
      })}
    </Box>
  );
}
