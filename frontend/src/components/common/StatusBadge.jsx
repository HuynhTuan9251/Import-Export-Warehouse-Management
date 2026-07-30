const StatusBadge = ({ status }) => {
  const config = {
    pending: { label: 'Chờ duyệt', className: 'badge badge-warning' },
    approved: { label: 'Đã duyệt', className: 'badge badge-success' },
    rejected: { label: 'Từ chối', className: 'badge badge-danger' },
  };

  const { label, className } = config[status] || { label: status, className: 'badge badge-neutral' };

  return <span className={className}>{label}</span>;
};

export default StatusBadge;
