import { useMemo, useState } from 'react';

const dayLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const formatMonthLabel = (date) => {
  return `THÁNG ${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
};

const formatSidebarLabel = (date) => {
  return `${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
};

const formatPriceShort = (price) => {
  if (!price && price !== 0) return null;
  if (price >= 1000000000) return `${(price / 1000000000).toFixed(1)}B`;
  if (price >= 1000000) {
    const value = price / 1000000;
    return `${value % 1 === 0 ? value.toFixed(0) : value.toFixed(1)}M`;
  }
  if (price >= 1000) {
    const value = price / 1000;
    return `${value % 1 === 0 ? value.toFixed(0) : value.toFixed(1)}K`;
  }
  return price;
};

const parseDateString = (dateStr) => {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
};

const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const DepartureCalendar = ({ dates = [], selectedDate, onSelectDate }) => {
  const parsedDates = useMemo(() => {
    return dates
      .filter((entry) => entry && entry.date)
      .map((entry) => ({
        ...entry,
        dateObj: parseDateString(entry.date),
      }))
      .filter((entry) => entry.dateObj)
      .sort((a, b) => a.dateObj - b.dateObj);
  }, [dates]);

  const months = useMemo(() => {
    if (parsedDates.length === 0) return [];
    const uniqueMonths = [];
    parsedDates.forEach((entry) => {
      const year = entry.dateObj.getFullYear();
      const month = entry.dateObj.getMonth();
      const monthKey = `${year}-${month}`;
      if (!uniqueMonths.some((m) => m.key === monthKey)) {
        uniqueMonths.push({
          key: monthKey,
          date: new Date(year, month, 1),
        });
      }
    });
    return uniqueMonths;
  }, [parsedDates]);

  const [selectedMonthIndex, setSelectedMonthIndex] = useState(0);
  const selectedMonth = months[selectedMonthIndex]?.date || new Date();

  const datesMap = useMemo(() => {
    const map = {};
    parsedDates.forEach((entry) => {
      const key = entry.date;
      map[key] = entry;
    });
    return map;
  }, [parsedDates]);

  const daysInMonth = useMemo(() => {
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const result = [];
    for (let i = 1; i <= days; i++) {
      const date = new Date(year, month, i);
      const key = formatDateKey(date);
      const entry = datesMap[key];
      result.push({
        date,
        key,
        entry,
        isAvailable: !!entry,
      });
    }
    return result;
  }, [selectedMonth, datesMap]);

  const leadingDays = (() => {
    const firstDay = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1);
    const dayOfWeek = firstDay.getDay(); // Sunday=0
    // Convert to Monday=0
    return (dayOfWeek + 6) % 7;
  })();

  const handleSelectDate = (day) => {
    if (!day.isAvailable) return;
    if (onSelectDate) {
      onSelectDate(day.key, day.entry?.price);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-2xl font-bold mb-4 text-center">Lịch khởi hành</h3>
      {months.length === 0 ? (
        <p className="text-center text-gray-500">Hiện chưa có lịch khởi hành cho sản phẩm này.</p>
      ) : (
        <div className="md:flex gap-6">
          <div className="md:w-1/5 mb-4 md:mb-0">
            <p className="text-sm font-semibold text-gray-600 mb-2">Chọn tháng</p>
            <div className="space-y-2">
              {months.map((month, index) => (
                <button
                  key={month.key}
                  onClick={() => setSelectedMonthIndex(index)}
                  className={`w-full text-left px-4 py-2 rounded-md ${
                    selectedMonthIndex === index
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {formatSidebarLabel(month.date)}
                </button>
              ))}
            </div>
          </div>

          <div className="md:w-4/5">
            <div className="flex justify-between items-center mb-4">
              <button
                onClick={() => setSelectedMonthIndex(Math.max(selectedMonthIndex - 1, 0))}
                disabled={selectedMonthIndex === 0}
                className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-50"
              >
                ←
              </button>
              <h4 className="text-xl font-bold">{formatMonthLabel(selectedMonth)}</h4>
              <button
                onClick={() =>
                  setSelectedMonthIndex(Math.min(selectedMonthIndex + 1, months.length - 1))
                }
                disabled={selectedMonthIndex === months.length - 1}
                className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-50"
              >
                →
              </button>
            </div>

            <div className="grid grid-cols-7 gap-2 mb-2 text-center font-semibold text-gray-500">
              {dayLabels.map((label) => (
                <div key={label}>{label}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: leadingDays }).map((_, index) => (
                <div key={`empty-${index}`} className="h-20 bg-gray-50 rounded-lg" />
              ))}
              {daysInMonth.map((day) => {
                const isSelected = selectedDate === day.key;
                return (
                  <button
                    key={day.key}
                    onClick={() => handleSelectDate(day)}
                    className={`h-20 rounded-lg border flex flex-col items-center justify-center transition ${
                      day.isAvailable
                        ? isSelected
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white hover:border-blue-400 border-gray-200'
                        : 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed'
                    }`}
                    disabled={!day.isAvailable}
                  >
                    <span className="text-lg font-semibold">{day.date.getDate()}</span>
                    {day.isAvailable && (
                      <span className={`text-sm ${isSelected ? 'text-white' : 'text-blue-600'}`}>
                        {formatPriceShort(day.entry?.price)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="text-sm text-red-500 mt-4 text-center">
              Quý khách vui lòng chọn ngày phù hợp
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartureCalendar;

