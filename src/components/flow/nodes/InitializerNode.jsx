import { memo } from 'react';
import BaseNode from './BaseNode';

const InitializerNode = memo(({ data, selected }) => {
  return (
    <BaseNode
      data={{
        ...data,
        icon: '🚀',
        color: data.color || '#2196F3',
        children: (
          <div className="node-preview-content">
            <div>🚀 Start Flow</div>
          </div>
        )
      }}
      selected={selected}
      type="initializer"
    />
  );
});

InitializerNode.displayName = 'InitializerNode';

export default InitializerNode;

