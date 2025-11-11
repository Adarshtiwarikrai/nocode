import { memo } from 'react';
import BaseNode from './BaseNode';

const ApiNode = memo(({ data, selected }) => {
  const method = data.apiMethod || 'GET';
  const url = data.apiUrl || 'No URL';
  const truncatedUrl = url.length > 40 ? url.substring(0, 40) + '...' : url;

  return (
    <BaseNode
      data={{
        ...data,
        icon: '🌐',
        color: data.color || '#2196F3',
        children: (
          <div className="node-preview-content">
            <div className="preview-method">{method}</div>
            <div className="preview-url">{truncatedUrl}</div>
          </div>
        )
      }}
      selected={selected}
      type="api"
    />
  );
});

ApiNode.displayName = 'ApiNode';

export default ApiNode;

