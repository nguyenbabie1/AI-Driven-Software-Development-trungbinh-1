import {useEffect, useState} from 'react';
import {CURRENT_USER, DEFAULT_BOOKING_DATE, formatDate, openPicker, safeJson} from './utils.js';

export default function BookingForm({initialRoomId = '1', initialDate = DEFAULT_BOOKING_DATE}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    roomId: initialRoomId,
    owner: CURRENT_USER,
    title: '',
    date: initialDate,
    startTime: '09:00',
    endTime: '10:00',
  });
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/rooms')
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const data = await safeJson(response);
        if (!Array.isArray(data)) throw new Error();
        if (!cancelled) setRooms(data);
      })
      .catch(() => {
        if (!cancelled) {
          setIsError(true);
          setMessage('Không thể tải danh sách phòng họp');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setForm((current) => ({
      ...current,
      roomId: initialRoomId,
      date: initialDate,
    }));
    setMessage('');
    setIsError(false);
  }, [initialRoomId, initialDate]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setMessage('');
    setIsError(false);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await safeJson(response);
      if (!response.ok) {
        setIsError(true);
        setMessage(result?.error || 'Không thể đặt phòng, vui lòng thử lại');
        return;
      }
      setIsError(false);
      setMessage('Đã đặt phòng');
    } catch {
      setIsError(true);
      setMessage('Không thể kết nối đến máy chủ');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card booking-form" onSubmit={submit}>
      <label className="form-field">
        <span className="form-label">Phòng</span>
        <select className="form-control" {...field('roomId')}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </label>

      <label className="form-field">
        <span className="form-label">Nội dung</span>
        <input className="form-control" placeholder="Nhập nội dung cuộc họp" {...field('title')} />
      </label>

      <label className="form-field">
        <span className="form-label">Ngày</span>
        <span className="form-date-wrapper">
          <span className="form-date-display">{formatDate(form.date)}</span>
          <input
            type="date"
            className="form-date-input"
            aria-label="Ngày đặt phòng"
            {...field('date')}
            onClick={openPicker}
          />
        </span>
      </label>

      <div className="form-row">
        <label className="form-field">
          <span className="form-label">Từ</span>
          <input type="time" className="form-control" {...field('startTime')} />
        </label>
        <label className="form-field">
          <span className="form-label">Đến</span>
          <input type="time" className="form-control" {...field('endTime')} />
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Đang đặt...' : 'Đặt phòng'}
        </button>
      </div>

      {message && (
        <p className={`feedback ${isError ? 'feedback-error' : 'feedback-success'}`}>{message}</p>
      )}
    </form>
  );
}
