import {useEffect, useState} from 'react';
import {DEFAULT_ROOMS_DATE, formatDate, openPicker, safeJson} from './utils.js';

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
      .then(async (response) => {
        const data = await safeJson(response);
        if (!response.ok || !Array.isArray(data)) {
          throw new Error(data?.error || 'Không thể tải danh sách phòng họp');
        }
        if (!cancelled) setRooms(data);
      })
      .catch(() => {
        if (!cancelled) setError('Không thể tải danh sách phòng họp');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date]);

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
