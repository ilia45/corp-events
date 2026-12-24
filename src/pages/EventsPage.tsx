import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Search, Users, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { EventItem, Registration } from '../types';
import { useAuth } from '../context/AuthContext';

export const EventsPage = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [regs, setRegs] = useState<Registration[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [ev, rg] = await Promise.all([api.getEvents(), api.getRegistrations()]);
        setEvents(ev);
        setRegs(rg);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Не удалось загрузить мероприятия');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = events.filter((ev) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      ev.title.toLowerCase().includes(q) ||
      ev.location.toLowerCase().includes(q) ||
      ev.description.toLowerCase().includes(q)
    );
  });

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Загрузка мероприятий...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Корпоративные мероприятия</h1>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по названию или месту..."
            className="w-full rounded-lg border bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border bg-white p-12 text-center text-slate-500">
          Мероприятия не найдены.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ev) => {
            const evRegs = regs.filter((r) => r.eventId === ev.id);
            const isRegistered = user ? evRegs.some((r) => r.userId === user.id) : false;
            const isFull = ev.maxGuests !== null && evRegs.length >= ev.maxGuests;
            const isPast = new Date(ev.eventDate).getTime() < Date.now();

            return (
              <Link
                key={ev.id}
                to={`/events/${ev.id}`}
                className="group overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-md flex flex-col"
              >
                <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                  {ev.imageUrl && (
                    <img
                      src={ev.imageUrl}
                      alt={ev.title}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  )}
                  <div className="absolute right-3 top-3 flex gap-1.5">
                    {isRegistered && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white shadow">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Вы записаны
                      </span>
                    )}
                    {!isRegistered && isPast && (
                      <span className="rounded-full bg-slate-700/90 px-2.5 py-1 text-xs font-medium text-white">
                        Прошло
                      </span>
                    )}
                    {!isRegistered && !isPast && isFull && (
                      <span className="rounded-full bg-red-600 px-2.5 py-1 text-xs font-medium text-white">
                        Мест нет
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5 space-y-3">
                  <h2 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-600">
                    {ev.title}
                  </h2>
                  <p className="line-clamp-2 text-sm text-slate-600 flex-1">{ev.description}</p>
                  <div className="space-y-1.5 border-t pt-3 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                      {new Date(ev.eventDate).toLocaleString('ru-RU')}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                      {ev.location}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-indigo-500" />
                      {ev.maxGuests !== null
                        ? `${evRegs.length} / ${ev.maxGuests} участников`
                        : `Записалось: ${evRegs.length}`}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
