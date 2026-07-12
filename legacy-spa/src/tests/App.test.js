import { render, screen } from '@testing-library/react';
import App from '../App';

test('renders NEXMEX Legacy header', () => {
  render(<App />);
  const headerElement = screen.getByText(/NEXMEX Legacy/i);
  expect(headerElement).toBeInTheDocument();
});

test('renders navigation links', () => {
  render(<App />);
  expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
  expect(screen.getByText(/Assets/i)).toBeInTheDocument();
  expect(screen.getByText(/Maintenance/i)).toBeInTheDocument();
  expect(screen.getByText(/Reports/i)).toBeInTheDocument();
});
