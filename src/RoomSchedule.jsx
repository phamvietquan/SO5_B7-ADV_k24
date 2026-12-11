import {useEffect, useState} from 'react';

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = WEEKDAYS[date.getDay()];
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  return `${weekday}, ${dd}/${mm}`;
}

export default function RoomSchedule() {
  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [roomsError, setRoomsError] = useState('');

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setRooms(data);
          if (data.length > 0) {
            setSelectedRoomId(String(data[0].id));
          }
          setRoomsLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setRoomsError(err.message);
          setRoomsLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedRoomId) {
      setBookings([]);
      setBookingsLoading(false);
      return;
    }

    let active = true;
    setBookingsLoading(true);
    setBookingsError('');

    fetch(`/api/bookings?roomId=${encodeURIComponent(selectedRoomId)}`)
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được lịch của phòng này');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setBookings(data);
          setBookingsLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setBookingsError(err.message);
          setBookingsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedRoomId]);

  if (roomsLoading) {
    return <p className="status-text">Đang tải danh sách phòng...</p>;
  }

  if (roomsError) {
    return <p className="error-text">{roomsError}</p>;
  }

  if (rooms.length === 0) {
    return (
      <div className="empty-state">
        <p>Chưa có phòng họp nào.</p>
      </div>
    );
  }

  const selectedRoom = rooms.find((room) => String(room.id) === selectedRoomId);

  return (
    <section className="room-schedule" aria-label="Lịch theo phòng">
      <div className="room-selector-bar">
        <label htmlFor="room-schedule-select" className="room-selector-label">
          Chọn phòng
          <select
            id="room-schedule-select"
            value={selectedRoomId}
            onChange={(event) => setSelectedRoomId(event.target.value)}
          >
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </select>
        </label>
        {selectedRoom && (
          <p className="room-selector-meta">
            Sức chứa: {selectedRoom.capacity} người
          </p>
        )}
      </div>

      {bookingsLoading ? (
        <p className="status-text">Đang tải lịch đặt phòng...</p>
      ) : bookingsError ? (
        <p className="error-text">{bookingsError}</p>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <p>
            {selectedRoom
              ? `${selectedRoom.name} hiện chưa có lịch đặt phòng nào.`
              : 'Phòng này hiện chưa có lịch đặt phòng nào.'}
          </p>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => (
            <article key={booking.id} className="booking-card">
              <div className="booking-card-main">
                <div className="booking-info">
                  <h2 className="booking-title">{booking.title}</h2>
                  <p className="booking-owner">Người đặt: {booking.owner}</p>
                  <p className="booking-time">
                    {formatDate(booking.date)} · {booking.startTime}–{booking.endTime}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
