import { memo } from 'react';
import BaseNode from './BaseNode';

const DelayNode = memo(({ data, selected }) => {
  const delay = data.delayMs || 1000;

  return (
    <BaseNode
      data={{
        ...data,
        icon: '⏱️',
        color: data.color || '#2196F3',
        children: (
          <div className="node-preview-content">
            <div className="preview-delay">Wait: {delay}ms</div>
          </div>
        )
      }}
      selected={selected}
      type="delay"
    />
  );
});

DelayNode.displayName = 'DelayNode';

export default DelayNode;

