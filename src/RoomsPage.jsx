import {useEffect, useState} from 'react';
import {DEFAULT_ROOMS_DATE, formatDate} from './utils.js';

export default function RoomsPage({onSelectRoom}) {
  const [date, setDate] = useState(DEFAULT_ROOMS_DATE);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetch(`/api/rooms?date=${encodeURIComponent(date)}`)
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng họp');
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setRooms(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Đã xảy ra lỗi khi tải dữ liệu');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date]);

  const openPicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Trình duyệt không hỗ trợ showPicker hoặc cần tương tác trực tiếp
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="toolbar">
        <label className="date-pill">
          <span className="date-pill-text">Ngày: {formatDate(date)}</span>
          <input
            type="date"
            className="date-pill-input"
            aria-label="Chọn ngày xem phòng họp"
            value={date}
            onChange={(event) => {
              if (event.target.value) setDate(event.target.value);
            }}
            onClick={openPicker}
          />
        </label>
      </div>

      {error && <p className="feedback feedback-error">{error}</p>}
      {loading && <p className="state-text">Đang tải danh sách phòng họp...</p>}

      {!loading && !error && rooms.length === 0 && (
        <p className="state-text">Chưa có phòng họp nào.</p>
      )}

      {!loading && !error && rooms.length > 0 && (
        <div className="card-grid">
          {rooms.map((room) => {
            const bookedSlots = room.bookings ?? [];
            return (
              <article key={room.id} className="card room-card">
                <div className="card-body">
                  <h2 className="card-title">{room.name}</h2>
                  <p className="card-meta">Sức chứa: {room.capacity} người</p>

                  {bookedSlots.length > 0 ? (
                    <ul className="slot-list">
                      {bookedSlots.map((slot) => (
                        <li key={slot.id} className="slot-item">
                          {slot.startTime}–{slot.endTime} đã đặt
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="slot-empty">Còn trống cả ngày</p>
                  )}
                </div>

                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onSelectRoom(String(room.id), date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
