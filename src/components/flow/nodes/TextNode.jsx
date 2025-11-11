import { memo } from 'react';
import BaseNode from './BaseNode';

const TextNode = memo(({ data, selected }) => {
  const preview = data.text || 'No text';
  const truncated = preview.length > 50 ? preview.substring(0, 50) + '...' : preview;

  return (
    <BaseNode
      data={{
        ...data,
        icon: '📝',
        color: data.color || '#2196F3',
        children: (
          <div className="node-preview-content">
            {truncated}
          </div>
        )
      }}
      selected={selected}
      type="text"
    />
  );
});

TextNode.displayName = 'TextNode';

export default TextNode;

