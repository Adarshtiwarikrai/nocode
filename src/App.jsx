import { useState } from 'react';
import FlowBuilder from './components/FlowBuilder';
import CodeView from './components/CodeView';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('flow');
  const [nodes, setNodes] = useState([
    {
      id: 'node-initializer',
      type: 'initializer',
      label: 'Initializer',
      icon: '🚀',
      color: '#2196F3',
      x: 100,
      y: 100,
      width: 120,
      height: 60,
    },
    {
      id: 'node-user',
      type: 'user',
      label: 'User',
      icon: '👤',
      color: '#2196F3',
      x: 250,
      y: 100,
      width: 120,
      height: 60,
    },
    {
      id: 'node-assistant',
      type: 'assistant',
      label: 'Assistant',
      icon: '🤖',
      color: '#2196F3',
      x: 400,
      y: 100,
      width: 120,
      height: 60,
    },
  ]);
  const [connections, setConnections] = useState([
    { id: 'conn-1', from: 'node-initializer', to: 'node-user' },
    { id: 'conn-2', from: 'node-user', to: 'node-assistant' },
  ]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-logo">Agentok Studio</h1>
        </div>
        <nav className="header-nav">
          <button className="nav-link">New Project</button>
          <button className="nav-link">Chats</button>
          <button className="nav-link">Tools</button>
          <button className="nav-link">Discover</button>
        </nav>
      </header>

      <div className="workspace">
        <div className="workspace-tabs">
          <button
            className={`tab ${activeTab === 'flow' ? 'active' : ''}`}
            onClick={() => setActiveTab('flow')}
          >
            Flow
          </button>
          <button
            className={`tab ${activeTab === 'code' ? 'active' : ''}`}
            onClick={() => setActiveTab('code')}
          >
            {'</> Code'}
          </button>
        </div>

        <div className="workspace-content">
          {activeTab === 'flow' && (
            <FlowBuilder
              nodes={nodes}
              setNodes={setNodes}
              connections={connections}
              setConnections={setConnections}
            />
          )}
          {activeTab === 'code' && (
            <CodeView nodes={nodes} connections={connections} />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
