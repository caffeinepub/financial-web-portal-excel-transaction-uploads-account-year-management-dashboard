import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface MonthFilterProps {
  selectedMonth: string | null;
  onMonthChange: (month: string | null) => void;
}

const months = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

export default function MonthFilter({ selectedMonth, onMonthChange }: MonthFilterProps) {
  const [year, month] = selectedMonth ? selectedMonth.split('-') : ['', ''];

  const handleYearChange = (newYear: string) => {
    if (month) {
      onMonthChange(`${newYear}-${month}`);
    } else {
      onMonthChange(`${newYear}-01`);
    }
  };

  const handleMonthChange = (newMonth: string) => {
    if (year) {
      onMonthChange(`${year}-${newMonth}`);
    } else {
      onMonthChange(`${currentYear}-${newMonth}`);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="flex-1 space-y-2">
        <Label>Year</Label>
        <Select value={year} onValueChange={handleYearChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select year" />
          </SelectTrigger>
          <SelectContent>
            {years.map((y) => (
              <SelectItem key={y} value={y.toString()}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-1 space-y-2">
        <Label>Month</Label>
        <Select value={month} onValueChange={handleMonthChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select month" />
          </SelectTrigger>
          <SelectContent>
            {months.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
