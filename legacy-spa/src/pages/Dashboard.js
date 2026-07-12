import React from 'react';

function Dashboard() {
  return (
    <div className="page">
      <h2>Dashboard Overview</h2>
      <p>Welcome to the NEXMEX Asset Management Legacy System</p>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Assets</h3>
          <div className="value">1,234</div>
        </div>
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'}}>
          <h3>Active Bookings</h3>
          <div className="value">56</div>
        </div>
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'}}>
          <h3>Maintenance Tasks</h3>
          <div className="value">23</div>
        </div>
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'}}>
          <h3>Available Assets</h3>
          <div className="value">890</div>
        </div>
      </div>

      <div style={{marginTop: '2rem'}}>
        <h3>Recent Activity</h3>
        <div className="card-list">
          <div className="card">
            <h4>New Asset Added</h4>
            <p>MacBook Pro 16" added to inventory - 2 hours ago</p>
          </div>
          <div className="card">
            <h4>Maintenance Completed</h4>
            <p>HP Printer servicing completed - 5 hours ago</p>
          </div>
          <div className="card">
            <h4>Asset Transferred</h4>
            <p>Dell Monitor transferred to Engineering dept - 1 day ago</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
