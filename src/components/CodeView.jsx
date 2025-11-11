import { useState } from 'react';
import { generateJavaScriptCode, downloadAsScript } from '../utils/codeGenerator';
import './CodeView.css';

export default function CodeView({ nodes, connections }) {
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerateCode = () => {
    const generatedCode = generateJavaScriptCode(nodes, connections);
    setCode(generatedCode);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (code) {
      downloadAsScript(code, 'flow-script.js');
    }
  };

  const handleImportScript = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCode(e.target.result);
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="code-view">
      <div className="code-toolbar">
        <button onClick={handleGenerateCode} className="generate-btn">
          Generate Code
        </button>
        {code && (
          <>
            <button onClick={handleCopyCode} className="copy-btn">
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
            <button onClick={handleDownload} className="download-btn">
              Download as .js
            </button>
          </>
        )}
        <label className="import-btn">
          Import Script
          <input
            type="file"
            accept=".js"
            onChange={handleImportScript}
            style={{ display: 'none' }}
          />
        </label>
      </div>
      
      <div className="code-info">
        <p>Nodes: {nodes.length} | Connections: {connections.length}</p>
      </div>

      <div className="code-editor-container">
        <pre className="code-editor">
          <code>{code || 'Click "Generate Code" to convert your flow diagram to JavaScript'}</code>
        </pre>
      </div>

      {code && (
        <div className="code-usage">
          <h3>Usage:</h3>
          <pre className="usage-example">
{`// As a script tag:
<script src="flow-script.js"></script>
<script>
  FlowExecutor.executeFlow({ userInput: 'Hello' })
    .then(context => console.log(context));
</script>

// As a module:
import { executeFlow } from './flow-script.js';
await executeFlow({ userInput: 'Hello' });`}
          </pre>
        </div>
      )}
    </div>
  );
}

