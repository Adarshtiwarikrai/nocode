import { memo } from 'react';
import BaseNode from './BaseNode';

const AssistantNode = memo(({ data, selected }) => {
  return (
    <BaseNode
      data={{
        ...data,
        icon: '🤖',
        color: data.color || '#2196F3',
        children: (
          <div className="node-preview-content">
            <div>🤖 Assistant Response</div>
          </div>
        )
      }}
      selected={selected}
      type="assistant"
    />
  );
});

AssistantNode.displayName = 'AssistantNode';

export default AssistantNode;

