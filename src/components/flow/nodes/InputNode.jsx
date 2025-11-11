import { memo } from 'react';
import BaseNode from './BaseNode';

const InputNode = memo(({ data, selected }) => {
  const variable = data.variableName || 'userInput';
  const prompt = data.prompt || 'Enter input:';
  const truncatedPrompt = prompt.length > 40 ? prompt.substring(0, 40) + '...' : prompt;

  return (
    <BaseNode
      data={{
        ...data,
        icon: '⌨️',
        color: data.color || '#2196F3',
        children: (
          <div className="node-preview-content">
            <div className="preview-variable">{variable}</div>
            <div className="preview-prompt">{truncatedPrompt}</div>
          </div>
        )
      }}
      selected={selected}
      type="input"
    />
  );
});

InputNode.displayName = 'InputNode';

export default InputNode;

