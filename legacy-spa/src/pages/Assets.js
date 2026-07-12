import React, { useState } from 'react';

function Assets() {
  const [assets] = useState([
    { id: 1, name: 'MacBook Pro 16"', category: 'Laptop', status: 'Available', location: 'IT Department' },
    { id: 2, name: 'Dell Monitor 27"', category: 'Monitor', status: 'In Use', location: 'Engineering' },
    { id: 3, name: 'HP Printer', category: 'Printer', status: 'Maintenance', location: 'Office' },
    { id: 4, name: 'iPhone 14 Pro', category: 'Mobile', status: 'Available', location: 'Sales' },
    { id: 5, name: 'Logitech Webcam', category: 'Accessory', status: 'In Use', location: 'Marketing' },
  ]);

  return (
    <div className="page">
      <h2>Asset Directory</h2>
      <p>Manage and track all organizational assets</p>

      <div style={{marginTop: '1.5rem', marginBottom: '1.5rem'}}>
        <button className="btn">Add New Asset</button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Asset Name</th>
              <th>Category</th>
              <th>Status</th>
              <th>Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {assets.map(asset => (
              <tr key={asset.id}>
                <td>#{asset.id}</td>
                <td>{asset.name}</td>
                <td>{asset.category}</td>
                <td>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '12px',
                    backgroundColor: asset.status === 'Available' ? '#d4edda' : 
                                     asset.status === 'In Use' ? '#fff3cd' : '#f8d7da',
                    color: asset.status === 'Available' ? '#155724' : 
                           asset.status === 'In Use' ? '#856404' : '#721c24',
                    fontSize: '0.85rem'
                  }}>
                    {asset.status}
                  </span>
                </td>
                <td>{asset.location}</td>
                <td>
                  <button style={{
                    padding: '0.5rem 1rem',
                    marginRight: '0.5rem',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    backgroundColor: '#3498db',
                    color: 'white'
                  }}>View</button>
                  <button style={{
                    padding: '0.5rem 1rem',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    backgroundColor: '#95a5a6',
                    color: 'white'
                  }}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Assets;
