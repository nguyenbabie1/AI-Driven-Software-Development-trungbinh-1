import {useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';
import {DEFAULT_BOOKING_DATE} from './utils.js';

const NAV_ITEMS = [
  {id: 'book', label: 'Đặt phòng'},
  {id: 'rooms', label: 'Phòng họp'},
  {id: 'my-bookings', label: 'Lịch của tôi'},
];

export default function App() {
  const [activeTab, setActiveTab] = useState('book');
  const [bookingDraft, setBookingDraft] = useState({
    roomId: '1',
    date: DEFAULT_BOOKING_DATE,
  });

  const handleSelectRoom = (roomId, date) => {
    setBookingDraft({roomId, date});
    setActiveTab('book');
  };

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <span className="brand">Đặt phòng họp</span>
          <nav className="nav-links" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-link${activeTab === item.id ? ' nav-link-active' : ''}`}
                aria-current={activeTab === item.id ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="main-container">
        {activeTab === 'book' && (
          <section className="page-section">
            <h1 className="page-title">Đặt phòng</h1>
            <BookingForm
              initialRoomId={bookingDraft.roomId}
              initialDate={bookingDraft.date}
            />
          </section>
        )}
        {activeTab === 'rooms' && <RoomsPage onSelectRoom={handleSelectRoom} />}
        {activeTab === 'my-bookings' && <MyBookingsPage />}
      </main>
    </div>
  );
}
