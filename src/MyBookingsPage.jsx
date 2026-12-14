import {useCallback, useEffect, useState} from 'react';
import {CURRENT_USER, formatDate, safeJson} from './utils.js';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`);
      const data = await safeJson(response);
      if (!response.ok || !Array.isArray(data)) {
        setError(data?.error || 'Không thể tải lịch đặt phòng');
        return;
      }
      setBookings(data);
    } catch {
      setError('Không thể kết nối đến máy chủ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (!confirmTarget) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setConfirmTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmTarget, cancelling]);

  const confirmCancel = async () => {
    if (!confirmTarget) return;
    setCancelling(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${confirmTarget.id}/cancel`, {method: 'PATCH'});
      const result = await safeJson(response);
      if (!response.ok) {
        setError(result?.error || 'Không thể hủy lịch đặt phòng');
        return;
      }
      setConfirmTarget(null);
      await loadBookings();
    } catch {
      setError('Không thể kết nối đến máy chủ');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {error && <p className="feedback feedback-error">{error}</p>}
      {loading && <p className="state-text">Đang tải lịch đặt phòng...</p>}

      {!loading && !error && bookings.length === 0 && (
        <p className="state-text">Bạn chưa có lịch đặt phòng nào.</p>
      )}

      {!loading && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="card booking-card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.roomName}</p>
                  <p className="card-meta">
                    {formatDate(booking.date)} · {booking.startTime}–{booking.endTime}
                  </p>
                  <div className="badge-row">
                    <span className={`status-badge ${isCancelled ? 'status-cancelled' : 'status-booked'}`}>
                      {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                    </span>
                  </div>
                </div>

                {!isCancelled && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-outline-danger"
                      onClick={() => setConfirmTarget(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {confirmTarget && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => {
            if (!cancelling) setConfirmTarget(null);
          }}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-text">
              Bạn có chắc muốn hủy lịch <strong>{confirmTarget.title}</strong> tại{' '}
              <strong>{confirmTarget.roomName}</strong> vào ngày {formatDate(confirmTarget.date)} (
              {confirmTarget.startTime}–{confirmTarget.endTime}) không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={cancelling}
                onClick={() => setConfirmTarget(null)}
              >
                Không
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={cancelling}
                onClick={confirmCancel}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
