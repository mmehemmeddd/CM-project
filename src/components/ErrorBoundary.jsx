import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('ClassPulse UI error:', error, info?.componentStack);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-200 p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-coral-100 text-coral-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-800">Something went wrong</h1>
            <p className="text-sm text-slate-500">
              ClassPulse encountered an unexpected error. Your classroom data is safely saved.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="btn-primary inline-flex items-center gap-2 text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              Reload ClassPulse
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
