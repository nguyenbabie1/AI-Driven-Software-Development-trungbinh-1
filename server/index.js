import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
    const date = url.searchParams.get('date');
    if (!date) {
      return send(response, 200, rooms);
    }
    const bookings = db
      .prepare(
        `SELECT id, room_id AS roomId, owner, title, date, start_time AS startTime, end_time AS endTime, status
         FROM bookings
         WHERE date = ? AND status != 'cancelled'
         ORDER BY start_time ASC, id ASC`,
      )
      .all(date);
    const byRoom = new Map();
    for (const booking of bookings) {
      if (!byRoom.has(booking.roomId)) byRoom.set(booking.roomId, []);
      byRoom.get(booking.roomId).push(booking);
    }
    return send(
      response,
      200,
      rooms.map((room) => ({...room, bookings: byRoom.get(room.id) ?? []})),
    );
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const date = url.searchParams.get('date');
    const clauses = [];
    const params = [];
    if (owner) {
      clauses.push('b.owner = ?');
      params.push(owner);
    }
    if (date) {
      clauses.push('b.date = ?');
      params.push(date);
    }
    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = db
      .prepare(
        `SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title, b.date,
                b.start_time AS startTime, b.end_time AS endTime, b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         ${where}
         ORDER BY b.date ASC, b.start_time ASC, b.id ASC`,
      )
      .all(...params);
    return send(response, 200, rows);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    const {roomId, owner, title, date, startTime, endTime} = JSON.parse(raw);
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare(
        `SELECT id FROM bookings
         WHERE room_id = ? AND date = ? AND status != 'cancelled' AND start_time < ? AND end_time > ?`,
      )
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare(
      `INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status)
       VALUES (?, ?, ?, ?, ?, ?, 'booked')`,
    ).run(roomId, owner, title, date, startTime, endTime);
    return send(response, 201, {ok: true});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const id = Number(cancelMatch[1]);
    const existing = db.prepare('SELECT id, status FROM bookings WHERE id = ?').get(id);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
    }
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
    return send(response, 200, {ok: true, id, status: 'cancelled'});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
