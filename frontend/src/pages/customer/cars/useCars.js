import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { api } from '../../../services/api';

// Hook quản lý dữ liệu và sự kiện; không chứa mã hiển thị JSX.
export default function useCars({ params }) {
  // Lấy dữ liệu xe; lưu các lựa chọn lọc, sắp xếp và số trang hiện tại.
  const { data } = useApp();
  const start = params.get('start'),
    end = params.get('end'),
    mode = params.get('mode'),
    location = params.get('location');
  const [brand, setBrand] = useState('');
  const [type, setType] = useState('');
  const [seats, setSeats] = useState('');
  const [maxPrice, setMaxPrice] = useState(5000000);
  const [sort, setSort] = useState('default');
  const [page, setPage] = useState(1);
  const hasDateRange = Boolean(start && end);
  const [onlyAvailable, setOnlyAvailable] = useState(hasDateRange);
  const [availableIds, setAvailableIds] = useState(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');
  const [availabilityRetry, setAvailabilityRetry] = useState(0);
  const availabilityVersion = data.availability
    .map(({ carId, start: bookedStart, end: bookedEnd, status }) =>
      `${carId}:${bookedStart}:${bookedEnd}:${status}`,
    )
    .sort()
    .join('|');
  const previousDateRange = useRef(hasDateRange);

  useEffect(() => {
    if (previousDateRange.current !== hasDateRange) {
      previousDateRange.current = hasDateRange;
      setOnlyAvailable(hasDateRange);
    }
  }, [hasDateRange]);

  useEffect(() => {
    let active = true;
    if (!onlyAvailable || !hasDateRange) {
      if (!hasDateRange) setOnlyAvailable(false);
      setAvailableIds(null);
      setAvailabilityLoading(false);
      setAvailabilityError('');
      return () => {
        active = false;
      };
    }

    const query = new URLSearchParams({ start, end, limit: '50' });
    if (mode) query.set('mode', mode);
    if (location) query.set('location', location);
    setAvailableIds(null);
    setAvailabilityLoading(true);
    setAvailabilityError('');

    const loadAvailableCars = async () => {
      try {
        const firstPage = await api(`/cars?${query}`);
        const cars = [...firstPage.items];
        for (let currentPage = 2; currentPage <= firstPage.pages; currentPage += 1) {
          query.set('page', String(currentPage));
          const nextPage = await api(`/cars?${query}`);
          cars.push(...nextPage.items);
        }
        if (active) setAvailableIds(new Set(cars.map((car) => car.id)));
      } catch (error) {
        if (active) {
          setAvailableIds(new Set());
          setAvailabilityError(error.message);
        }
      } finally {
        if (active) setAvailabilityLoading(false);
      }
    };

    loadAvailableCars();
    return () => {
      active = false;
    };
  }, [
    onlyAvailable,
    hasDateRange,
    start,
    end,
    mode,
    location,
    availabilityVersion,
    availabilityRetry,
  ]);

  // Mỗi điều kiện && phải đúng; bộ lọc rỗng nghĩa là chấp nhận mọi giá trị.
  const filtered = data.cars.filter(
    (car) =>
      car.active &&
      (!brand || car.brand === brand) &&
      (!type || car.type === type) &&
      (!seats || car.seats === Number(seats)) &&
      car.price <= maxPrice &&
      (!mode || car.modes.includes(mode)) &&
      (!onlyAvailable || !hasDateRange || availableIds?.has(car.id)),
  );
  // Sao chép trước khi sắp xếp giá: asc tăng dần, desc giảm dần.
  const sorted = [...filtered].sort((a, b) =>
    sort === 'asc' ? a.price - b.price : sort === 'desc' ? b.price - a.price : 0,
  );
  // Nút xóa bộ lọc đưa hãng/loại/số chỗ/giá và trang về giá trị ban đầu.
  const reset = () => {
    setBrand('');
    setType('');
    setSeats('');
    setMaxPrice(5000000);
    setPage(1);
  };

  // Bộ lọc thay đổi luôn quay về trang đầu để không hiển thị trang trống.
  const changeFilter = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };
  const changeAvailability = (event) => {
    setOnlyAvailable(event.target.checked);
    setPage(1);
  };
  // Set loại hãng trùng nhau; slice chỉ lấy 6 xe cho trang đang xem.
  const brands = [...new Set(data.cars.map((car) => car.brand))];
  const visibleCars = sorted.slice((page - 1) * 6, page * 6);
  // Gửi danh sách đã lọc và các hàm điều khiển cho Cars.jsx.
  return {
    brands,
    brand,
    setBrand,
    type,
    setType,
    seats,
    setSeats,
    maxPrice,
    setMaxPrice,
    sort,
    setSort,
    page,
    setPage,
    onlyAvailable,
    changeAvailability,
    hasDateRange,
    availabilityLoading,
    availabilityError,
    retryAvailability: () => setAvailabilityRetry((value) => value + 1),
    filtered,
    visibleCars,
    reset,
    changeFilter,
  };
}
