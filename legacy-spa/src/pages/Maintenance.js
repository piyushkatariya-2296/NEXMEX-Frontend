import React from 'react';

function Maintenance() {
  const tasks = [
    { id: 1, asset: 'HP Printer', task: 'Regular servicing', priority: 'High', dueDate: '2024-01-15', status: 'In Progress' },
    { id: 2, asset: 'Dell Monitor', task: 'Screen calibration', priority: 'Medium', dueDate: '2024-01-20', status: 'Pending' },
    { id: 3, asset: 'MacBook Pro', task: 'Battery replacement', priority: 'High', dueDate: '2024-01-18', status: 'Scheduled' },
    { id: 4, asset: 'Logitech Webcam', task: 'Firmware update', priority: 'Low', dueDate: '2024-01-25', status: 'Pending' },
  ];

  return (
    <div className="page">
      <h2>Maintenance Management</h2>
      <p>Track and manage all maintenance tasks</p>

      <div style={{marginTop: '1.5rem', marginBottom: '1.5rem'}}>
        <button className="btn">Schedule Maintenance</button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Task ID</th>
              <th>Asset</th>
              <th>Maintenance Task</th>
              <th>Priority</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(task => (
              <tr key={task.id}>
                <td>#{task.id}</td>
                <td>{task.asset}</td>
                <td>{task.task}</td>
                <td>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '12px',
                    backgroundColor: task.priority === 'High' ? '#f8d7da' : 
                                     task.priority === 'Medium' ? '#fff3cd' : '#d4edda',
                    color: task.priority === 'High' ? '#721c24' : 
                           task.priority === 'Medium' ? '#856404' : '#155724',
                    fontSize: '0.85rem',
                    fontWeight: '600'
                  }}>
                    {task.priority}
                  </span>
                </td>
                <td>{task.dueDate}</td>
                <td>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '12px',
                    backgroundColor: task.status === 'In Progress' ? '#cce5ff' : 
                                     task.status === 'Pending' ? '#fff3cd' : '#d4edda',
                    color: task.status === 'In Progress' ? '#004085' : 
                           task.status === 'Pending' ? '#856404' : '#155724',
                    fontSize: '0.85rem'
                  }}>
                    {task.status}
                  </span>
                </td>
                <td>
                  <button style={{
                    padding: '0.5rem 1rem',
                    marginRight: '0.5rem',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    backgroundColor: '#27ae60',
                    color: 'white'
                  }}>Complete</button>
                  <button style={{
                    padding: '0.5rem 1rem',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    backgroundColor: '#95a5a6',
                    color: 'white'
                  }}>Details</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Maintenance;
