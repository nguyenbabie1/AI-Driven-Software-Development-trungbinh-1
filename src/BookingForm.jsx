import {useEffect, useState} from 'react';
import {CURRENT_USER, DEFAULT_BOOKING_DATE, formatDate} from './utils.js';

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

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms);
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

  const openPicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Trình duyệt không hỗ trợ showPicker hoặc cần tương tác trực tiếp
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify(form),
    });
    const result = await response.json();
    setIsError(!response.ok);
    setMessage(response.ok ? 'Đã đặt phòng' : result.error);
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
        <button type="submit" className="btn-primary">
          Đặt phòng
        </button>
      </div>

      {message && (
        <p className={`feedback ${isError ? 'feedback-error' : 'feedback-success'}`}>{message}</p>
      )}
    </form>
  );
}
