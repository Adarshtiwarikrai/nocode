import SmoothEdge from './ConditionalEdge';
import StraightEdge from './StraightEdge';
import StepEdge from './StepEdge';

export const edgeTypes = {
  smooth: SmoothEdge,
  straight: StraightEdge,
  step: StepEdge,
  default: SmoothEdge,
  conditional: SmoothEdge,
};

export { SmoothEdge, StraightEdge, StepEdge };

