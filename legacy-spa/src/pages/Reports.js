import React from 'react';

function Reports() {
  const reports = [
    { name: 'Asset Utilization Report', description: 'Track asset usage across departments', lastGenerated: '2024-01-10' },
    { name: 'Maintenance Cost Analysis', description: 'Analyze maintenance spending trends', lastGenerated: '2024-01-08' },
    { name: 'Asset Lifecycle Report', description: 'Monitor asset depreciation and lifecycle', lastGenerated: '2024-01-05' },
    { name: 'Department Allocation Report', description: 'View asset distribution by department', lastGenerated: '2024-01-12' },
  ];

  return (
    <div className="page">
      <h2>Reports & Analytics</h2>
      <p>Generate and view comprehensive asset reports</p>

      <div className="stats-grid" style={{marginTop: '2rem'}}>
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
          <h3>Total Reports</h3>
          <div className="value">24</div>
        </div>
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'}}>
          <h3>Scheduled Reports</h3>
          <div className="value">8</div>
        </div>
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'}}>
          <h3>Custom Reports</h3>
          <div className="value">12</div>
        </div>
      </div>

      <div style={{marginTop: '2rem'}}>
        <h3>Available Reports</h3>
        <div className="card-list">
          {reports.map((report, index) => (
            <div className="card" key={index}>
              <h4>{report.name}</h4>
              <p>{report.description}</p>
              <p style={{marginTop: '0.5rem', fontSize: '0.85rem', color: '#95a5a6'}}>
                Last Generated: {report.lastGenerated}
              </p>
              <div style={{marginTop: '1rem'}}>
                <button className="btn" style={{marginRight: '0.5rem'}}>Generate</button>
                <button style={{
                  padding: '0.75rem 1.5rem',
                  border: '1px solid #3498db',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  backgroundColor: 'white',
                  color: '#3498db'
                }}>View History</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{marginTop: '2rem'}}>
        <button className="btn" style={{backgroundColor: '#27ae60'}}>Create Custom Report</button>
      </div>
    </div>
  );
}

export default Reports;
