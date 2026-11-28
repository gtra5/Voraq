import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { buttonClasses } from './ui/buttonStyles';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Surface the error to the console for debugging without crashing the app.
    console.error('[ErrorBoundary] Uncaught error:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-paper px-6">
          <div className="max-w-md text-center">
            <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-2xl bg-danger-soft text-danger">
              <AlertTriangle className="size-7" aria-hidden="true" />
            </div>
            <h1 className="mb-3 text-3xl tracking-[-0.02em] text-ink">Something went wrong</h1>
            <p className="mb-8 text-ink-2">
              An unexpected error occurred while rendering this page. Please reload to try again.
            </p>
            <button type="button" onClick={this.handleReload} className={buttonClasses({ size: 'lg' })}>
              <RefreshCw aria-hidden="true" />
              Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
