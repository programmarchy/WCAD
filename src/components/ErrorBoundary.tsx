import { Component, type ErrorInfo, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ name: string; children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error(`[${this.props.name}]`, error, info.componentStack) }
  render() {
    if (this.state.error) {
      return (
        <div className="wrap" role="alert" style={{ padding: '2rem 0', color: 'var(--ink-3)' }}>
          This section ({this.props.name}) failed to render: {this.state.error.message}
        </div>
      )
    }
    return this.props.children
  }
}
