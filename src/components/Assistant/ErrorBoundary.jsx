import React from 'react';
import PropTypes from 'prop-types';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-slate-900 border border-rose-500/20 rounded-2xl p-4 sm:p-6 shadow-xl flex flex-col items-center justify-center text-center h-[500px]">
          <div className="p-3 bg-rose-950/40 border border-rose-500/20 text-rose-400 rounded-2xl mb-4">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-100 mb-2">AI Assistant Error</h3>
          <p className="text-sm text-slate-400 max-w-sm mb-6">
            Something went wrong rendering the Chat Window. This is likely due to unexpected API formats or syntax errors.
          </p>
          <button
            onClick={this.handleReset}
            className="cursor-pointer bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 border border-slate-700 hover:border-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <RefreshCw className="w-4 h-4" />
            Reset Chat Component
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
  onReset: PropTypes.func
};
