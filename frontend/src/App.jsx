/**
 * Event Management Dashboard - Main App Component
 * File: frontend/src/App.jsx
 */

import React, { useState, useEffect } from 'react';
import { Calendar, Users, UserCheck, Activity, Camera, TrendingUp, Clock, MapPin, Search, Download, RefreshCw } from 'lucide-react';
import eventService from './services/eventService';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [checkins, setCheckins] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [hourlyData, setHourlyData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch data
  useEffect(() => {
    fetchAnalytics();
    fetchEvents();
  }, []);

  useEffect(() => {
    if (selectedEvent) {
      fetchEventCheckins(selectedEvent.event_id);
      fetchHourlyData(selectedEvent.event_id);
    }
  }, [selectedEvent]);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/analytics/overview`);
      const data = await res.json();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const data = await eventService.getEvents();
      setEvents(data);
      if (data.length > 0 && !selectedEvent) {
        setSelectedEvent(data[0]);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    }
    setLoading(false);
  };

  const fetchEventCheckins = async (eventId) => {
    try {
      const data = await eventService.getEventCheckins(eventId, { limit: 100 });
      setCheckins(data);
    } catch (error) {
      console.error('Error fetching checkins:', error);
    }
  };

  const fetchHourlyData = async (eventId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/analytics/events/${eventId}/hourly`);
      const data = await res.json();
      setHourlyData(data);
    } catch (error) {
      console.error('Error fetching hourly data:', error);
    }
  };

  const syncCheckins = async (eventId) => {
    setLoading(true);
    try {
      const data = await eventService.syncCheckins(eventId);
      alert(`Đồng bộ thành công! ${data.checkins_created} check-ins mới`);
      fetchEventCheckins(eventId);
      fetchAnalytics();
    } catch (error) {
      console.error('Error syncing checkins:', error);
      alert('Lỗi khi đồng bộ check-ins');
    }
    setLoading(false);
  };

  const getStatusColor = (status) => {
    const colors = {
      ongoing: 'bg-green-500',
      upcoming: 'bg-blue-500',
      completed: 'bg-gray-500',
      cancelled: 'bg-red-500'
    };
    return colors[status] || 'bg-gray-400';
  };

  const getStatusText = (status) => {
    const texts = {
      ongoing: 'Đang diễn ra',
      upcoming: 'Sắp diễn ra',
      completed: 'Đã kết thúc',
      cancelled: 'Đã hủy'
    };
    return texts[status] || status;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredCheckins = checkins.filter(c => 
    c.person_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.employee_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Components
  const Sidebar = () => (
    <div className="w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col h-screen fixed left-0 top-0 shadow-2xl">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold">Event Manager</h1>
            <p className="text-xs text-slate-400">FaceMe Integration</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {['dashboard', 'events', 'checkins', 'analytics'].map(tab => {
          const icons = {
            dashboard: Activity,
            events: Calendar,
            checkins: UserCheck,
            analytics: TrendingUp
          };
          const labels = {
            dashboard: 'Dashboard',
            events: 'Sự kiện',
            checkins: 'Check-in',
            analytics: 'Thống kê'
          };
          const Icon = icons[tab];
          
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500 shadow-lg shadow-blue-500/50'
                  : 'hover:bg-slate-700'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{labels[tab]}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="bg-slate-700/50 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400">FaceMe Status</span>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          </div>
          <p className="text-sm font-medium">Connected</p>
        </div>
      </div>
    </div>
  );

  const StatsCard = ({ icon: Icon, title, value, subtitle, color }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow border border-slate-100">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-600 text-sm font-medium mb-1">{title}</p>
          <p className="text-3xl font-bold text-slate-900">{value}</p>
          {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  const EventCard = ({ event, isSelected, onClick }) => (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-lg transition-all border ${
        isSelected
          ? 'bg-blue-50 border-blue-300 shadow-md'
          : 'bg-white border-slate-200 hover:border-blue-200 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-slate-900 line-clamp-1">{event.event_name}</h3>
        <span className={`px-2 py-1 text-xs font-medium text-white rounded-full ${getStatusColor(event.status)}`}>
          {getStatusText(event.status)}
        </span>
      </div>
      <div className="flex items-center text-sm text-slate-600 mb-2">
        <MapPin className="w-4 h-4 mr-1" />
        <span className="line-clamp-1">{event.location || 'Chưa có địa điểm'}</span>
      </div>
      <div className="flex items-center text-sm text-slate-600 mb-3">
        <Clock className="w-4 h-4 mr-1" />
        <span>{formatDate(event.start_date)}</span>
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <div className="text-center flex-1">
          <p className="text-xs text-slate-500">Đăng ký</p>
          <p className="text-lg font-bold text-slate-900">{event.current_registered}</p>
        </div>
        <div className="w-px h-8 bg-slate-200"></div>
        <div className="text-center flex-1">
          <p className="text-xs text-slate-500">Check-in</p>
          <p className="text-lg font-bold text-green-600">{event.current_checkedin}</p>
        </div>
        <div className="w-px h-8 bg-slate-200"></div>
        <div className="text-center flex-1">
          <p className="text-xs text-slate-500">Tỷ lệ</p>
          <p className="text-lg font-bold text-blue-600">
            {event.current_registered > 0 
              ? Math.round((event.current_checkedin / event.current_registered) * 100)
              : 0}%
          </p>
        </div>
      </div>
    </button>
  );

  // Views
  const DashboardView = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Tổng quan hệ thống</h2>
        <p className="text-slate-600">Thống kê tổng thể về các sự kiện và check-in</p>
      </div>

      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            icon={Calendar}
            title="Tổng sự kiện"
            value={analytics.total_events}
            subtitle={`${analytics.active_events} đang diễn ra`}
            color="bg-gradient-to-br from-blue-500 to-blue-600"
          />
          <StatsCard
            icon={Users}
            title="Tổng đăng ký"
            value={analytics.total_registrations}
            color="bg-gradient-to-br from-purple-500 to-purple-600"
          />
          <StatsCard
            icon={UserCheck}
            title="Đã check-in"
            value={analytics.total_checkins}
            color="bg-gradient-to-br from-green-500 to-green-600"
          />
          <StatsCard
            icon={TrendingUp}
            title="Tỷ lệ check-in"
            value={`${analytics.avg_checkin_rate?.toFixed(1) || 0}%`}
            color="bg-gradient-to-br from-orange-500 to-orange-600"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Sự kiện gần đây</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {events.slice(0, 5).map(event => (
              <EventCard
                key={event.event_id}
                event={event}
                isSelected={selectedEvent?.event_id === event.event_id}
                onClick={() => setSelectedEvent(event)}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-900">Check-in mới nhất</h3>
            {selectedEvent && (
              <button
                onClick={() => syncCheckins(selectedEvent.event_id)}
                disabled={loading}
                className="flex items-center space-x-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="text-sm">Đồng bộ</span>
              </button>
            )}
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {checkins.slice(0, 10).map(checkin => (
              <div key={checkin.checkin_id} className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center text-white font-bold">
                  {checkin.person_name?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{checkin.person_name}</p>
                  <p className="text-sm text-slate-600 truncate">{checkin.email || checkin.employee_id}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">{formatDate(checkin.checkin_time)}</p>
                  {checkin.similarity && (
                    <p className="text-xs text-green-600 font-medium">{checkin.similarity}%</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const EventsView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Quản lý sự kiện</h2>
          <p className="text-slate-600">Danh sách tất cả các sự kiện</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map(event => (
          <EventCard
            key={event.event_id}
            event={event}
            isSelected={selectedEvent?.event_id === event.event_id}
            onClick={() => setSelectedEvent(event)}
          />
        ))}
      </div>
    </div>
  );

  const CheckinsView = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Danh sách check-in</h2>
        <p className="text-slate-600">
          {selectedEvent ? `Sự kiện: ${selectedEvent.event_name}` : 'Chọn một sự kiện để xem check-in'}
        </p>
      </div>

      {selectedEvent && (
        <>
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Tìm kiếm theo tên, email, mã nhân viên..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={() => syncCheckins(selectedEvent.event_id)}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              <span>Đồng bộ FaceMe</span>
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Người tham gia
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Thông tin
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Thời gian
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Camera
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Độ chính xác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredCheckins.map((checkin) => (
                    <tr key={checkin.checkin_id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                            {checkin.person_name?.charAt(0)}
                          </div>
                          <div className="ml-3">
                            <p className="font-semibold text-slate-900">{checkin.person_name}</p>
                            {checkin.group_name && (
                              <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                                {checkin.group_name}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-900">{checkin.employee_id || '-'}</p>
                        <p className="text-sm text-slate-500">{checkin.email || '-'}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-slate-900">{formatDate(checkin.checkin_time)}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <Camera className="w-4 h-4 text-slate-400 mr-2" />
                          <div>
                            <p className="text-sm text-slate-900">{checkin.camera_name || 'N/A'}</p>
                            <p className="text-xs text-slate-500">{checkin.camera_location || ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {checkin.similarity ? (
                          <div className="flex items-center">
                            <div className="w-full bg-slate-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-green-500 h-2 rounded-full"
                                style={{ width: `${checkin.similarity}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium text-slate-900">{checkin.similarity}%</span>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const AnalyticsView = () => {
    const maxCheckins = Math.max(...hourlyData.map(h => h.checkin_count), 1);
    
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Thống kê & Báo cáo</h2>
          <p className="text-slate-600">
            {selectedEvent ? `Sự kiện: ${selectedEvent.event_name}` : 'Chọn một sự kiện để xem thống kê'}
          </p>
        </div>

        {selectedEvent && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatsCard
                icon={Users}
                title="Tổng đăng ký"
                value={selectedEvent.current_registered}
                color="bg-gradient-to-br from-purple-500 to-purple-600"
              />
              <StatsCard
                icon={UserCheck}
                title="Đã check-in"
                value={selectedEvent.current_checkedin}
                subtitle={`${selectedEvent.unique_attendees || 0} người unique`}
                color="bg-gradient-to-br from-green-500 to-green-600"
              />
              <StatsCard
                icon={TrendingUp}
                title="Tỷ lệ tham gia"
                value={`${selectedEvent.checkin_rate || 0}%`}
                color="bg-gradient-to-br from-blue-500 to-blue-600"
              />
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Check-in theo giờ</h3>
              <div className="space-y-3">
                {hourlyData.length > 0 ? (
                  hourlyData.map((data) => (
                    <div key={data.hour} className="flex items-center space-x-4">
                      <div className="w-20 text-sm font-medium text-slate-600">
                        {data.hour}:00
                      </div>
                      <div className="flex-1 relative h-8 bg-slate-100 rounded-lg overflow-hidden">
                        <div
                          className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                          style={{ width: `${(data.checkin_count / maxCheckins) * 100}%` }}
                        ></div>
                        <div className="absolute inset-0 flex items-center justify-end pr-3">
                          <span className="text-sm font-semibold text-slate-700">
                            {data.checkin_count}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-slate-500 py-8">Chưa có dữ liệu check-in</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      
      <div className="flex-1 ml-64">
        <div className="p-8">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'events' && <EventsView />}
          {activeTab === 'checkins' && <CheckinsView />}
          {activeTab === 'analytics' && <AnalyticsView />}
        </div>
      </div>
    </div>
  );
};

export default App;