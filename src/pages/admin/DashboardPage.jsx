import { useCallback, useState } from 'react';
import ChartCanvas from '../../components/admin/ChartCanvas.jsx';
import { LoadError, Loading } from '../../components/common/Status.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { getDashboard } from '../../services/adminService.js';
import { formatMoney, toDateInput } from '../../utils/format.js';

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'];

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toDateInput(date);
};

export default function DashboardPage() {
  const [query, setQuery] = useState(() => ({ panelDate: daysAgo(0), startDate: daysAgo(6), endDate: daysAgo(0) }));
  const [range, setRange] = useState(query);
  const [rangeError, setRangeError] = useState(null);
  const load = useCallback(() => getDashboard(query), [query]);
  const { data, error, loading, reload } = useAsyncData(load);

  const applyRange = (event) => {
    event.preventDefault();
    if (range.startDate > range.endDate) {
      setRangeError('Ngày kết thúc không được nhỏ hơn ngày bắt đầu!');
      return;
    }
    setRangeError(null);
    setQuery({ ...query, startDate: range.startDate, endDate: range.endDate });
  };

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  return (
    <div className={loading ? 'opacity-50' : ''}>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <h3 className="fw-bold text-dark mb-0">Tổng quan hệ thống</h3>
          <p className="text-muted small mb-0">Thống kê dữ liệu hoạt động của nhà hàng</p>
        </div>
        <div className="d-flex align-items-center gap-2 bg-white p-2 rounded-pill shadow-sm border">
          <label className="small fw-bold text-muted ps-2" htmlFor="panel-date"><i className="fas fa-calendar-day me-1" />Xem Panel theo ngày:</label>
          <input
            id="panel-date"
            type="date"
            className="form-control form-control-sm border-0 fw-bold text-primary w-auto bg-transparent"
            value={query.panelDate}
            onChange={(event) => event.target.value && setQuery({ ...query, panelDate: event.target.value })}
          />
        </div>
      </div>

      <div className="row g-4 mb-4">
        <StatCard label="Doanh thu" icon="fa-money-bill-wave" color="success" value={formatMoney(data.panelRevenue)} />
        <StatCard label="Hóa đơn" icon="fa-receipt" color="primary" value={data.totalOrdersToday} note={`${data.paidOrdersCount} đơn đã thanh toán`} />
        <StatCard label="Lịch hẹn chờ duyệt" icon="fa-calendar-alt" color="warning" value={data.pendingReservations} note="Có hẹn trong ngày này" />
        <StatCard label={<>Bàn trống <span className="badge bg-info ms-1">Hiện tại</span></>} icon="fa-table" color="info" value={data.emptyTables} note={<span className="text-danger fw-bold">{data.occupiedTables} bàn đang có khách</span>} style={{ borderLeft: '4px solid #0dcaf0' }} />
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-header bg-white border-0 pt-4 pb-0 px-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <h5 className="fw-bold text-dark mb-0">Biểu đồ doanh thu</h5>
              <form className="d-flex flex-wrap align-items-center gap-2 bg-light p-1 rounded-3 border" onSubmit={applyRange}>
                <input type="date" aria-label="Từ ngày" className="form-control form-control-sm border-0 bg-transparent w-auto" value={range.startDate} onChange={(event) => setRange({ ...range, startDate: event.target.value })} required />
                <span className="text-muted">-</span>
                <input type="date" aria-label="Đến ngày" className="form-control form-control-sm border-0 bg-transparent w-auto" value={range.endDate} onChange={(event) => setRange({ ...range, endDate: event.target.value })} required />
                <button type="submit" className="btn btn-sm btn-dark px-3 rounded-2">Lọc</button>
              </form>
            </div>
            <div className="card-body p-4">
              {rangeError && <div className="alert alert-warning small py-2" role="alert">{rangeError}</div>}
              <RevenueChart labels={data.chartLabels} values={data.chartData} />
            </div>
          </div>
        </div>
        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-header bg-white border-0 pt-4 pb-0 px-4">
              <h5 className="fw-bold text-dark mb-0">Tỉ trọng món bán chạy</h5>
              <p className="small text-muted mb-0">Theo khoảng thời gian biểu đồ</p>
            </div>
            <div className="card-body p-4">
              <BestSellerChart labels={data.pieLabels} values={data.pieData} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, icon, color, value, note, style }) {
  return (
    <div className="col-12 col-sm-6 col-xl-3">
      <div className="card border-0 shadow-sm rounded-4 h-100" style={style}>
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="text-muted fw-bold text-uppercase small">{label}</div>
            <div className={`bg-${color}-subtle text-${color} rounded-circle d-flex align-items-center justify-content-center`} style={{ width: 45, height: 45 }}>
              <i className={`fas ${icon} fs-5`} />
            </div>
          </div>
          <h3 className="text-dark mb-1">{value}</h3>
          {note && <div className="small text-muted">{note}</div>}
        </div>
      </div>
    </div>
  );
}

function RevenueChart({ labels, values }) {
  const buildConfig = useCallback(
    (ctx) => {
      const gradient = ctx.createLinearGradient(0, 0, 0, 300);
      gradient.addColorStop(0, 'rgba(59, 130, 246, 0.4)');
      gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');
      return {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Doanh thu (VNĐ)',
            data: values,
            borderColor: '#3b82f6',
            backgroundColor: gradient,
            borderWidth: 3,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#3b82f6',
            pointBorderWidth: 2,
            pointRadius: 4,
            fill: true,
            tension: 0.4,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, grid: { color: '#e2e8f0' }, ticks: { precision: 0, callback: formatMoney } },
            x: { grid: { display: false } },
          },
        },
      };
    },
    [labels, values],
  );
  return <ChartCanvas buildConfig={buildConfig} height={300} label="Biểu đồ doanh thu theo ngày" />;
}

function BestSellerChart({ labels, values }) {
  const buildConfig = useCallback(() => {
    const empty = values.length === 0;
    return {
      type: 'doughnut',
      data: {
        labels: empty ? ['Chưa có dữ liệu'] : labels,
        datasets: [{ data: empty ? [1] : values, backgroundColor: empty ? ['#e2e8f0'] : PIE_COLORS, borderWidth: 0, hoverOffset: 4 }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          tooltip: { enabled: !empty },
          legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 15, font: { family: 'Inter', size: 11 } } },
        },
      },
    };
  }, [labels, values]);
  return <ChartCanvas buildConfig={buildConfig} height={280} label="Tỉ trọng món bán chạy" />;
}
