import { memo } from 'react';
import BaseNode from './BaseNode';

const UserNode = memo(({ data, selected }) => {
  return (
    <BaseNode
      data={{
        ...data,
        icon: '👤',
        color: data.color || '#2196F3',
        children: (
          <div className="node-preview-content">
            <div>👤 User Message</div>
          </div>
        )
      }}
      selected={selected}
      type="user"
    />
  );
});

UserNode.displayName = 'UserNode';

export default UserNode;

