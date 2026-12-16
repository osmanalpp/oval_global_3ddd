import React from 'react';
import { WebGLFallback } from './WebGLFallback';

interface Props {
  scene: 'hero' | 'air' | 'ocean' | 'warehouse' | 'globe' | 'container' | 'journey';
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
}

export class CanvasErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <WebGLFallback scene={this.props.scene} />;
    }
    return this.props.children;
  }
}
