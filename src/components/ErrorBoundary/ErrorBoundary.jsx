import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-10 max-w-md w-full text-center space-y-5">
            <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
              <i className="fa-solid fa-triangle-exclamation text-2xl"></i>
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-slate-900">
                Something went wrong
              </h1>
              <p className="text-sm text-slate-500">
                An unexpected error occurred while rendering this page.
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white text-sm font-semibold transition-colors"
            >
              <i className="fa-solid fa-house text-xs"></i>
              <span>Return to Home</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
