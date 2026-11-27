/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Une erreur inattendue est survenue.'
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = 'Une interruption temporaire est survenue lors de l\'accès aux services citoyens.';
      if (this.state.errorMessage?.includes('Missing or insufficient permissions')) {
        friendlyMessage = 'Accès refusé par les règles de sécurité Firestore. Veuillez vérifier votre session citoyenne Google.';
      }

      return (
        <div className="min-h-screen bg-[#f8f9ff] text-[#0d1c2f] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-2xl p-6 shadow-md border border-[#dde9ff] flex flex-col space-y-3 text-center">
            <div className="w-12 h-12 rounded-full bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[26px]">error</span>
            </div>
            <h2 className="font-serif font-bold text-lg text-[#000f22]">
              Service momentanément interrompu
            </h2>
            <p className="text-xs text-[#43474d] leading-relaxed">{friendlyMessage}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: null });
                window.location.reload();
              }}
              className="mt-2 h-11 rounded-xl bg-[#000f22] text-white text-xs font-bold hover:bg-[#3755c3] transition-colors"
            >
              Recharger le portail BUNEC Douala
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
