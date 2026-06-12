import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import Button from '../ui/Button';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error Boundary caught:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="empty-state" style={{ minHeight: '60vh' }}>
          <div className="empty-icon" style={{ background: 'rgba(244, 63, 94, 0.1)' }}>
            <AlertTriangle size={36} color="var(--accent-rose)" />
          </div>
          <h3 className="empty-title">Something went wrong</h3>
          <p className="empty-desc">
            {this.state.error?.message || 'An unexpected error occurred. Please try again.'}
          </p>
          <Button variant="primary" icon={RefreshCw} onClick={this.handleRetry}>
            Try Again
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
