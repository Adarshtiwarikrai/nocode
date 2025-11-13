import SmoothEdge from './ConditionalEdge';
import StraightEdge from './StraightEdge';
import StepEdge from './StepEdge';

// React Flow v12 built-in edge types as fallback
// If custom components fail, React Flow will use these built-in types
export const edgeTypes = {
  smooth: SmoothEdge,
  straight: StraightEdge,
  step: StepEdge,
  // Also support React Flow's built-in types as strings
  default: SmoothEdge, // Bezier/smooth
  conditional: SmoothEdge, // Keep for backward compatibility
};

export { SmoothEdge, StraightEdge, StepEdge };

