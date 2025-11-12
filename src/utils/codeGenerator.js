export function generateJavaScriptCode(nodes, connections) {
  // Create a map of node IDs to node objects for quick lookup
  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  
  // Build adjacency list to represent the flow
  const adjacencyList = new Map();
  nodes.forEach(node => adjacencyList.set(node.id, []));
  
  connections.forEach(conn => {
    if (!adjacencyList.has(conn.from)) {
      adjacencyList.set(conn.from, []);
    }
    adjacencyList.get(conn.from).push(conn.to);
  });
  
  // Find entry points: prioritize Initializer nodes, then nodes with no incoming connections
  const hasIncoming = new Set();
  connections.forEach(conn => hasIncoming.add(conn.to));
  
  // First, check for Initializer nodes (these are the starting points)
  const initializerNodes = nodes.filter(node => node.type === 'initializer');
  
  // If no initializer nodes, use nodes with no incoming connections
  const entryPoints = initializerNodes.length > 0 
    ? initializerNodes 
    : nodes.filter(node => !hasIncoming.has(node.id));
  
  // Generate code
  let code = `// Auto-generated flow code\n`;
  code += `// Generated from visual flow diagram\n`;
  code += `// This script is designed for browser or Node.js environments\n`;
  code += `// Do not execute directly with Windows Script Host\n\n`;
  code += `// Prevent execution in Windows Script Host\n`;
  code += `if (typeof WScript !== 'undefined') {\n`;
  code += `  WScript.Echo('This script is designed for browser or Node.js. Please use it in an HTML page or Node.js environment.');\n`;
  code += `  WScript.Quit();\n`;
  code += `}\n\n`;
  
  // Generate node functions
  code += `// Node definitions\n`;
  nodes.forEach(node => {
    const nodeName = node.id.replace(/[^a-zA-Z0-9]/g, '_');
    code += `async function ${nodeName}(context) {\n`;
    code += `  // ${node.label} node (${node.type})\n`;
    
    switch (node.type) {
      case 'text':
        code += `  // Text node - bot message to display in chatbot UI\n`;
        const textContent = node.text || '';
        const escapedText = JSON.stringify(textContent);
        code += `  // Process text content - replace {{variable}} with context values\n`;
        code += '  let messageText = ' + escapedText + ';\n';
        code += `  // Replace {{context.variableName}} patterns with actual values\n`;
        code += `  messageText = messageText.replace(/\\{\\{context\\.([^}]+)\\}\\}/g, (match, varName) => {\n`;
        code += `    try {\n`;
        code += `      const value = eval('context.' + varName);\n`;
        code += `      if (value === null || value === undefined) return match;\n`;
        code += `      if (typeof value === 'object') return JSON.stringify(value, null, 2);\n`;
        code += `      return String(value);\n`;
        code += `    } catch (e) {\n`;
        code += `      return match;\n`;
        code += `    }\n`;
        code += `  });\n`;
        code += `  context.botMessage = messageText;\n`;
        code += `  if (typeof window !== 'undefined' && window.displayBotMessage) {\n`;
        code += `    window.displayBotMessage(messageText);\n`;
        code += `  }\n`;
        code += `  console.log('Bot message:', messageText);\n`;
        break;
      case 'api':
        code += `  // API node: ${node.apiMethod || 'GET'} ${node.apiUrl || 'URL'}\n`;
        code += `  const apiParams = ${JSON.stringify(node.parameters || [])};\n`;
        code += `  const apiUrl = '${node.apiUrl || ''}';\n`;
        code += `  const apiMethod = '${node.apiMethod || 'GET'}';\n`;
        code += `  const requestOptions = {\n`;
        code += `    method: apiMethod,\n`;
        code += `    headers: { 'Content-Type': 'application/json' },\n`;
        code += `  };\n`;
        code += `  let fullUrl = apiUrl;\n`;
        code += `  if (['POST', 'PUT', 'DELETE'].includes(apiMethod)) {\n`;
        // Check for body field (from node.data.body)
        const hasBody = node.body && node.body.trim() !== '';
        if (hasBody) {
          code += `    // Process body with template variable replacement\n`;
          code += `    // Get the raw body string (node.body is already a string from node.data.body)\n`;
          code += `    let bodyText = ${JSON.stringify(node.body)};\n`;
          code += `    console.log('Original body text:', bodyText);\n`;
          code += `    console.log('Available context keys:', Object.keys(context));\n`;
          code += `    // Replace {{context.variableName}} patterns with actual values\n`;
          code += `    // bodyText is a JSON-escaped string, so we need to match the pattern correctly\n`;
          code += `    bodyText = bodyText.replace(/\\{\\{context\\.([^}]+)\\}\\}/g, (match, varName) => {\n`;
          code += `      console.log('Replacing template variable:', match, 'varName:', varName);\n`;
          code += `      try {\n`;
          code += `        // Try to get value from context - handle both simple and nested properties\n`;
          code += `        let value;\n`;
          code += `        if (varName.includes('.')) {\n`;
          code += `          // Handle nested properties like context.api.response\n`;
          code += `          const parts = varName.split('.');\n`;
          code += `          value = context;\n`;
          code += `          for (const part of parts) {\n`;
          code += `            if (value === null || value === undefined) {\n`;
          code += `              value = undefined;\n`;
          code += `              break;\n`;
          code += `            }\n`;
          code += `            value = value[part];\n`;
          code += `          }\n`;
          code += `          console.log('Value from nested path [' + varName + ']:', value);\n`;
          code += `        } else {\n`;
          code += `          // Handle simple properties like context.userInput or context.question\n`;
          code += `          value = context[varName];\n`;
          code += `          console.log('Value from context[' + varName + ']:', value, 'type:', typeof value);\n`;
          code += `        }\n`;
          code += `        if (value === null || value === undefined) {\n`;
          code += `          console.warn('Template variable {{context.' + varName + '}} not found in context. Available keys:', Object.keys(context));\n`;
          code += `          return match; // Keep original template if value not found\n`;
          code += `        }\n`;
          code += `        // For JSON replacement, we need to return the JSON-stringified value\n`;
          code += `        // This will be properly quoted for strings, unquoted for numbers/booleans\n`;
          code += `        // JSON.stringify("hello") returns "hello" (with quotes), which is what we want\n`;
          code += `        const replaced = JSON.stringify(value);\n`;
          code += `        console.log('Replaced {{context.' + varName + '}} with:', replaced, 'original value:', value);\n`;
          code += `        return replaced;\n`;
          code += `      } catch (e) {\n`;
          code += `        console.error('Error replacing template variable {{context.' + varName + '}}:', e);\n`;
          code += `        return match;\n`;
          code += `      }\n`;
          code += `    });\n`;
          code += `    console.log('Body text after replacement:', bodyText);\n`;
          code += `    // Try to parse as JSON, if it fails use as string\n`;
          code += `    try {\n`;
          code += `      const parsedBody = JSON.parse(bodyText);\n`;
          code += `      requestOptions.body = JSON.stringify(parsedBody);\n`;
          code += `      console.log('Final request body:', requestOptions.body);\n`;
          code += `    } catch (e) {\n`;
          code += `      console.warn('Body is not valid JSON after template replacement, using as string:', e);\n`;
          code += `      console.warn('Body text that failed to parse:', bodyText);\n`;
          code += `      // If not valid JSON, use as string\n`;
          code += `      requestOptions.body = bodyText;\n`;
          code += `    }\n`;
        } else {
          code += `    // Build body from parameters\n`;
          code += `    const body = {};\n`;
          code += `    apiParams.forEach(param => {\n`;
          code += `      if (param.key) {\n`;
          code += `        let paramValue = param.value || context[param.key] || '';\n`;
          code += `        // Replace {{context.variableName}} patterns in parameter values\n`;
          code += `        if (typeof paramValue === 'string') {\n`;
          code += `          paramValue = paramValue.replace(/\\{\\{context\\.([^}]+)\\}\\}/g, (match, varName) => {\n`;
          code += `            try {\n`;
          code += `              const value = eval('context.' + varName);\n`;
          code += `              if (value === null || value === undefined) return match;\n`;
          code += `              if (typeof value === 'object') return JSON.stringify(value);\n`;
          code += `              return String(value);\n`;
          code += `            } catch (e) { return match; }\n`;
          code += `          });\n`;
          code += `          if (paramValue.startsWith('context.')) {\n`;
          code += `            try { paramValue = eval(paramValue); }\n`;
          code += `            catch (e) { paramValue = paramValue; }\n`;
          code += `          }\n`;
          code += `        }\n`;
          code += `        body[param.key] = paramValue;\n`;
          code += `      }\n`;
          code += `    });\n`;
          code += `    requestOptions.body = JSON.stringify(body);\n`;
        }
        code += `  } else {\n`;
        code += `    const urlParts = apiUrl.split('?');\n`;
        code += `    const baseUrl = urlParts[0];\n`;
        code += `    const queryParams = new URLSearchParams(urlParts[1] || '');\n`;
        code += `    apiParams.forEach(param => {\n`;
        code += `      if (param.key) {\n`;
        code += `        let paramValue = param.value || context[param.key] || '';\n`;
        code += `        if (typeof paramValue === 'string' && paramValue.startsWith('context.')) {\n`;
        code += `          try { paramValue = eval(paramValue); } catch (e) {}\n`;
        code += `        }\n`;
        code += `        queryParams.set(param.key, paramValue);\n`;
        code += `      }\n`;
        code += `    });\n`;
        code += `    const queryString = queryParams.toString();\n`;
        code += `    fullUrl = queryString ? baseUrl + '?' + queryString : baseUrl;\n`;
        code += `  }\n`;
        const retryCount = node.enableRetry ? (node.retryCount || 3) : 1;
        code += `  let lastError = null;\n`;
        code += `  let apiCallCompleted = false;\n`;
        code += `  console.log('Starting API call:', apiMethod, fullUrl);\n`;
        code += `  for (let attempt = 1; attempt <= ${retryCount}; attempt++) {\n`;
        code += `    try {\n`;
        code += `      console.log('API call attempt', attempt, 'of', ${retryCount});\n`;
        code += `      const response = await fetch(fullUrl, requestOptions);\n`;
        code += `      console.log('API response received, status:', response.status);\n`;
        code += `      context.apiStatus = response.status;\n`;
        code += `      const contentType = response.headers.get('content-type') || '';\n`;
        code += `      console.log('Reading response body...');\n`;
        code += `      let responseData = contentType.includes('application/json') ? await response.json() : await response.text();\n`;
        code += `      console.log('Response body read successfully');\n`;
        if (node.responseTransform) {
          code += `      try {\n`;
          code += `        const response = responseData;\n`;
          code += `        responseData = ${node.responseTransform};\n`;
          code += `      } catch (e) { console.warn('Response transformation error:', e); }\n`;
        }
        code += `      context.apiResponse = responseData;\n`;
        code += `      console.log('API response stored in context.apiResponse');\n`;
        code += `      if (!response.ok) {\n`;
        code += `        context.apiError = 'HTTP ' + response.status + ': ' + (responseData?.message || responseData || 'Request failed');\n`;
        if (retryCount > 1) {
          code += `        if (attempt < ${retryCount}) {\n`;
          code += `          console.log('API call failed, retrying... (attempt ' + attempt + '/${retryCount})');\n`;
          code += `          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));\n`;
          code += `          continue;\n`;
          code += `        }\n`;
        }
        code += `      } else { \n`;
        code += `        lastError = null; \n`;
        code += `        apiCallCompleted = true;\n`;
        code += `        console.log('API call completed successfully');\n`;
        code += `        break; \n`;
        code += `      }\n`;
        code += `    } catch (error) {\n`;
        code += `      console.error('API Error (attempt ' + attempt + '/${retryCount}):', error);\n`;
        code += `      lastError = error;\n`;
        if (retryCount > 1) {
          code += `      if (attempt < ${retryCount}) {\n`;
          code += `        console.log('Retrying API call after error...');\n`;
          code += `        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));\n`;
          code += `        continue;\n`;
          code += `      }\n`;
        }
        code += `    }\n`;
        code += `  }\n`;
        code += `  if (lastError) {\n`;
        code += `    context.apiError = lastError.message;\n`;
        code += `    console.error('API call failed after all retries:', lastError.message);\n`;
        code += `  }\n`;
        code += `  console.log('API node execution completed. apiCallCompleted:', apiCallCompleted);\n`;
        break;
      case 'input':
        code += `  // User input node\n`;
        const variableName = node.variableName || 'userInput';
        const prompt = node.prompt || 'Enter input:';
        code += `  console.log('Waiting for user input...');\n`;
        code += `  if (typeof window !== 'undefined' && window.waitForUserInput) {\n`;
        code += `    context.${variableName} = await window.waitForUserInput(${JSON.stringify(prompt)});\n`;
        code += `  } else {\n`;
        code += `    const userInput = prompt(${JSON.stringify(prompt)});\n`;
        code += `    context.${variableName} = userInput !== null ? userInput : null;\n`;
        code += `  }\n`;
        code += `  console.log('User input received:', '${variableName}', '=', context.${variableName});\n`;
        break;
      case 'quickreply':
      case 'container':
        // Check if this is a quick reply container (has message and options)
        const isQuickReplyContainer = node.message !== undefined || (node.type === 'container' && node.message !== undefined);
        if (isQuickReplyContainer || node.type === 'quickreply') {
          code += `  // Quick Reply node\n`;
          const message = node.message || '';
          const options = node.options || [];
          code += `  context.quickReplyMessage = ${JSON.stringify(message)};\n`;
          code += `  context.quickReplyOptions = ${JSON.stringify(options.map(o => typeof o === 'string' ? o : (o.text || o.value || '')))};\n`;
          code += `  // Note: showQuickReplyOptions will display the message, so we don't call displayBotMessage separately\n`;
          code += `  if (typeof window !== 'undefined' && window.showQuickReplyOptions) {\n`;
          code += `    context.selectedOption = await window.showQuickReplyOptions(${JSON.stringify(message)}, ${JSON.stringify(options.map(o => typeof o === 'string' ? o : (o.text || o.value || '')))});\n`;
          code += `  } else if (typeof window !== 'undefined' && window.waitForUserInput) {\n`;
          code += `    const optionsText = ${JSON.stringify(options.map(o => typeof o === 'string' ? o : (o.text || o.value || '')))}.join(', ');\n`;
          code += `    const userInput = await window.waitForUserInput(${JSON.stringify(message)} + ' (Options: ' + optionsText + ')');\n`;
          code += `    const matchedOption = ${JSON.stringify(options.map(o => typeof o === 'string' ? o : (o.text || o.value || '')))}.find(opt => opt.toLowerCase() === userInput.toLowerCase());\n`;
          code += `    context.selectedOption = matchedOption || userInput;\n`;
          code += `  } else {\n`;
          code += `    const optionsText = ${JSON.stringify(options.map(o => typeof o === 'string' ? o : (o.text || o.value || '')))}.join(', ');\n`;
          code += `    const userInput = prompt(${JSON.stringify(message)} + ' (Options: ' + optionsText + ')');\n`;
          code += `    const matchedOption = ${JSON.stringify(options.map(o => typeof o === 'string' ? o : (o.text || o.value || '')))}.find(opt => opt.toLowerCase() === (userInput || '').toLowerCase());\n`;
          code += `    context.selectedOption = matchedOption || userInput || null;\n`;
          code += `  }\n`;
          code += `  console.log('Quick Reply selected:', context.selectedOption);\n`;
          code += `  const optionIndex = ${JSON.stringify(options.map(o => typeof o === 'string' ? o : (o.text || o.value || '')))}.indexOf(context.selectedOption);\n`;
          code += `  context.selectedOptionIndex = optionIndex >= 0 ? optionIndex : null;\n`;
          code += `  // Store the selected option handle ID for connection matching\n`;
          code += `  context.selectedOptionHandle = optionIndex >= 0 ? 'option-' + optionIndex : null;\n`;
          break;
        }
        // If it's a container but not a quick reply, treat it as a regular container
        code += `  // Container node (non-quick-reply)\n`;
        code += `  console.log('Container node:', ${JSON.stringify(node.label || 'Container')});\n`;
        break;
      case 'condition':
        code += `  // If-Else condition node\n`;
        code += `  let conditionMatched = false;\n`;
        code += `  let matchedNodeId = null;\n`;
        if (node.ifCondition) {
          code += `  try {\n`;
          let ifConditionCode = '';
          if (node.ifConditions && node.ifConditions.length > 0) {
            ifConditionCode = `(eval(${JSON.stringify(node.ifCondition)}))`;
            node.ifConditions.forEach((cond) => {
              if (cond.condition) {
                const operator = cond.operator || 'AND';
                if (operator === 'AND') {
                  ifConditionCode += ` && (eval(${JSON.stringify(cond.condition)}))`;
                } else if (operator === 'OR') {
                  ifConditionCode += ` || (eval(${JSON.stringify(cond.condition)}))`;
                } else if (operator === 'NOT') {
                  ifConditionCode += ` && !(eval(${JSON.stringify(cond.condition)}))`;
                }
              }
            });
          } else {
            ifConditionCode = `eval(${JSON.stringify(node.ifCondition)})`;
          }
          code += `    if (${ifConditionCode}) {\n`;
          code += `      conditionMatched = true;\n`;
          code += `      matchedNodeId = ${JSON.stringify(node.ifNode)};\n`;
          code += `    }\n`;
          code += `  } catch (error) { console.error('IF condition error:', error); }\n`;
        }
        if (node.elseIfConditions && node.elseIfConditions.length > 0) {
          node.elseIfConditions.forEach((elseIf, index) => {
            if (elseIf.condition) {
              code += `  if (!conditionMatched) {\n`;
              code += `    try {\n`;
              code += `      if (eval(${JSON.stringify(elseIf.condition)})) {\n`;
              code += `        conditionMatched = true;\n`;
              code += `        matchedNodeId = ${JSON.stringify(elseIf.node)};\n`;
              code += `      }\n`;
              code += `    } catch (error) { console.error('ELSE IF ${index + 1} error:', error); }\n`;
              code += `  }\n`;
            }
          });
        }
        if (node.elseNode) {
          code += `  if (!conditionMatched) matchedNodeId = ${JSON.stringify(node.elseNode)};\n`;
        }
        code += `  context.conditionMatched = conditionMatched;\n`;
        code += `  context.matchedNodeId = matchedNodeId;\n`;
        break;
      case 'initializer':
        code += `  console.log('Initializing flow...');\n`;
        code += `  context.initialized = true;\n`;
        break;
      case 'delay':
        code += `  // Delay node\n`;
        const delayMs = node.delayMs || 1000;
        code += `  console.log('Waiting ${delayMs}ms...');\n`;
        code += `  await new Promise(resolve => setTimeout(resolve, ${delayMs}));\n`;
        code += `  console.log('Delay completed');\n`;
        break;
      case 'user':
        code += `  console.log('User input:', context.userInput);\n`;
        code += `  context.processed = true;\n`;
        break;
      case 'assistant':
        code += `  console.log('Assistant response');\n`;
        code += `  context.response = 'Hello! How can I help you?';\n`;
        break;
      default:
        code += `  // Node logic here\n`;
    }
    
    code += `  return context;\n`;
    code += `}\n\n`;
  });
  
  // Generate flow execution function
  code += `// Flow execution function\n`;
  code += `async function executeFlow(initialContext = {}) {\n`;
  code += `  let context = { ...initialContext };\n`;
  code += `  const visited = new Set();\n`;
  
  if (entryPoints.length > 0) {
    const isInitializer = initializerNodes.length > 0;
    code += `  console.log('Starting flow from ${isInitializer ? 'Initializer' : 'entry points'}:', ${JSON.stringify(entryPoints.map(e => e.id))});\n`;
    for (let i = 0; i < entryPoints.length; i++) {
      code += `  await traverseNode('${entryPoints[i].id}', context, visited);\n`;
    }
  } else if (nodes.length > 0) {
    const firstNode = nodes[0];
    code += `  console.log('Starting from first node:', '${firstNode.id}');\n`;
    code += `  await traverseNode('${firstNode.id}', context, visited);\n`;
  }
  
  code += `  console.log('Flow execution completed');\n`;
  code += `  return context;\n`;
  code += `}\n\n`;
  
  // Generate traversal helper function
  code += `// Node traversal helper\n`;
  code += `async function traverseNode(nodeId, context, visited, executionDepth = 0) {\n`;
  code += `  const nodes = ${JSON.stringify(nodes)};\n`;
  code += `  const connections = ${JSON.stringify(connections)};\n`;
  code += `  \n`;
  code += `  // Prevent infinite loops by limiting execution depth (max 1000 to allow circular flows)\n`;
  code += `  if (executionDepth > 1000) {\n`;
  code += `    console.warn('Maximum execution depth reached, stopping to prevent infinite loop:', nodeId);\n`;
  code += `    return;\n`;
  code += `  }\n`;
  code += `  \n`;
  code += `  const currentNode = nodes.find(n => n.id === nodeId);\n`;
  code += `  if (!currentNode) { console.warn('Node not found:', nodeId); return; }\n`;
  code += `  \n`;
  code += `  // Check if this is an interactive node that naturally breaks loops\n`;
  code += `  // Interactive nodes: quickreply, input, condition - these require user input or decisions\n`;
  code += `  const isInteractiveNode = currentNode.type === 'quickreply' || \n`;
  code += `    (currentNode.type === 'container' && currentNode.message !== undefined) || \n`;
  code += `    currentNode.type === 'input' || \n`;
  code += `    currentNode.type === 'condition';\n`;
  code += `  \n`;
  code += `  // Check if this node is part of a loop (has incoming or outgoing loop connections)\n`;
  code += `  const hasIncomingLoop = (connections || []).some(c => c.to === nodeId && c.isLoop);\n`;
  code += `  const hasOutgoingLoop = (connections || []).some(c => c.from === nodeId && c.isLoop);\n`;
  code += `  const isPartOfLoop = hasIncomingLoop || hasOutgoingLoop;\n`;
  code += `  \n`;
  code += `  // Check if this node has incoming connections (could be part of a cycle/circular flow)\n`;
  code += `  // If a node has incoming connections and is already visited, it might be part of a cycle\n`;
  code += `  const hasIncomingConnections = (connections || []).some(c => c.to === nodeId);\n`;
  code += `  const isPartOfCycle = hasIncomingConnections && visited.has(nodeId);\n`;
  code += `  \n`;
  code += `  // Allow revisiting interactive nodes (they naturally break loops by requiring input)\n`;
  code += `  // Also allow revisiting nodes that are part of a loop or cycle (for circular flows)\n`;
  code += `  // For other non-interactive nodes, skip if already visited and not part of a cycle\n`;
  code += `  if (!isInteractiveNode && !isPartOfLoop && !isPartOfCycle && visited.has(nodeId)) {\n`;
  code += `    console.log('Skipping non-interactive node (already visited):', nodeId);\n`;
  code += `    return;\n`;
  code += `  }\n`;
  code += `  \n`;
  code += `  // For interactive nodes, nodes in a loop, or nodes in a cycle, remove from visited set to allow re-execution\n`;
  code += `  // This enables circular flows that loop back to these nodes\n`;
  code += `  if ((isInteractiveNode || isPartOfLoop || isPartOfCycle) && visited.has(nodeId)) {\n`;
  code += `    console.log('Revisiting node (allowing circular flow):', nodeId, 'isInteractive:', isInteractiveNode, 'isPartOfLoop:', isPartOfLoop, 'isPartOfCycle:', isPartOfCycle);\n`;
  code += `    visited.delete(nodeId);\n`;
  code += `    // Also clear visited state for all nodes reachable from this node via regular connections\n`;
  code += `    // so that the entire downstream chain re-executes, not only this node\n`;
  code += `    const reachable = new Set();\n`;
  code += `    const collectReachable = (startId) => {\n`;
  code += `      if (reachable.has(startId)) return;\n`;
  code += `      reachable.add(startId);\n`;
  code += `      const outs = (connections || []).filter(c => c.from === startId && !c.isLoop).map(c => c.to);\n`;
  code += `      outs.forEach(collectReachable);\n`;
  code += `    };\n`;
  code += `    collectReachable(nodeId);\n`;
  code += `    reachable.forEach(id => visited.delete(id));\n`;
  code += `    console.log('Cleared visited status for', reachable.size, 'reachable nodes from', nodeId);\n`;
  code += `  }\n`;
  code += `  \n`;
  code += `  visited.add(nodeId);\n`;
  code += `  console.log('Adding node to visited set:', nodeId);\n`;
  code += `  const nodeMap = {\n`;
  nodes.forEach(node => {
    const nodeName = node.id.replace(/[^a-zA-Z0-9]/g, '_');
    code += `    '${node.id}': ${nodeName},\n`;
  });
  code += `  };\n`;
  code += `  const node = nodeMap[nodeId];\n`;
  code += `  if (!node) { console.warn('Node not found:', nodeId); return; }\n`;
  code += `  console.log('Executing node:', nodeId);\n`;
  code += `  context = await node(context);\n`;
  code += `  console.log('Node executed:', nodeId);\n`;
  code += `  const connectionMap = {};\n`;
  code += `  connections.forEach(conn => {\n`;
  code += `    if (!connectionMap[conn.from]) connectionMap[conn.from] = [];\n`;
  code += `    connectionMap[conn.from].push(conn.to);\n`;
  code += `  });\n`;
  code += `  const nextNodes = connectionMap[nodeId] || [];\n`;
  code += `  if (currentNode && currentNode.type === 'condition') {\n`;
  code += `    const matchedNodeId = context.matchedNodeId;\n`;
  code += `    if (matchedNodeId) await traverseNode(matchedNodeId, context, visited, executionDepth + 1);\n`;
  code += `    const conditionNodeIds = [currentNode.ifNode, ...(currentNode.elseIfConditions || []).map(e => e.node), currentNode.elseNode].filter(Boolean);\n`;
  code += `    for (const nextNodeId of nextNodes) {\n`;
  code += `      if (!conditionNodeIds.includes(nextNodeId)) await traverseNode(nextNodeId, context, visited, executionDepth + 1);\n`;
  code += `    }\n`;
  code += `  } else if (currentNode && (currentNode.type === 'quickreply' || (currentNode.type === 'container' && currentNode.message !== undefined))) {\n`;
  code += `    // Quick Reply node - follow connection based on selected option\n`;
  code += `    const selectedOptionIndex = context.selectedOptionIndex;\n`;
  code += `    const selectedOptionHandle = context.selectedOptionHandle;\n`;
  code += `    console.log('Quick Reply traversal - selectedOptionIndex:', selectedOptionIndex, 'selectedOptionHandle:', selectedOptionHandle, 'nodeId:', nodeId);\n`;
  code += `    console.log('Available connections from this node:', connections.filter(c => c.from === nodeId).map(c => ({to: c.to, branch: c.branch, sourceHandle: c.sourceHandle, isLoop: c.isLoop})));\n`;
  code += `    if (selectedOptionHandle !== null && selectedOptionHandle !== undefined) {\n`;
  code += `      // Find connection with matching sourceHandle (e.g., "option-0", "option-1")\n`;
  code += `      // First try to match by sourceHandle, then fallback to branch/index\n`;
  code += `      let optionConnection = connections.find(c => c.from === nodeId && c.sourceHandle === selectedOptionHandle);\n`;
  code += `      if (!optionConnection && selectedOptionIndex !== null && selectedOptionIndex >= 0) {\n`;
  code += `        // Fallback: try matching by branch (for backward compatibility)\n`;
  code += `        optionConnection = connections.find(c => c.from === nodeId && (c.branch === String(selectedOptionIndex) || c.branch === 'option-' + selectedOptionIndex));\n`;
  code += `      }\n`;
  code += `      if (optionConnection) {\n`;
  code += `        // Follow the connection based on user's selection\n`;
  code += `        console.log('Quick Reply following connection to:', optionConnection.to, 'based on handle:', selectedOptionHandle, 'index:', selectedOptionIndex, 'isLoop:', optionConnection.isLoop);\n`;
  code += `        await traverseNode(optionConnection.to, context, visited, executionDepth + 1);\n`;
  code += `      } else {\n`;
  code += `        console.log('No connection found for selected option handle:', selectedOptionHandle, 'or index:', selectedOptionIndex);\n`;
  code += `      }\n`;
  code += `    } else if (selectedOptionIndex !== null && selectedOptionIndex >= 0) {\n`;
  code += `      // Fallback: try to find connection by index if handle is not available\n`;
  code += `      const optionConnection = connections.find(c => c.from === nodeId && (c.branch === String(selectedOptionIndex) || c.sourceHandle === 'option-' + selectedOptionIndex));\n`;
  code += `      if (optionConnection) {\n`;
  code += `        console.log('Quick Reply following connection to:', optionConnection.to, 'based on index:', selectedOptionIndex);\n`;
  code += `        await traverseNode(optionConnection.to, context, visited, executionDepth + 1);\n`;
  code += `      } else {\n`;
  code += `        console.log('No connection found for selected option index:', selectedOptionIndex);\n`;
  code += `      }\n`;
  code += `    } else {\n`;
  code += `      console.log('No option selected or selectedOptionIndex/handle is null');\n`;
  code += `    }\n`;
  code += `    // Don't follow other connections - only follow the selected option's connection\n`;
  code += `    const optionConnections = connections.filter(c => c.from === nodeId && (c.branch !== null || c.sourceHandle !== null)).map(c => c.to);\n`;
  code += `    for (const nextNodeId of nextNodes) {\n`;
  code += `      if (!optionConnections.includes(nextNodeId)) await traverseNode(nextNodeId, context, visited, executionDepth + 1);\n`;
  code += `    }\n`;
  code += `  } else {\n`;
  code += `    // Check for loop connections\n`;
  code += `    // Skip loop connection handling if we're already in a loop iteration\n`;
  code += `    // (the loop logic will handle looping back)\n`;
  code += `    const loopConnections = context._inLoopIteration ? [] : connections.filter(c => c.from === nodeId && c.isLoop);\n`;
  code += `    const regularConnections = connections.filter(c => c.from === nodeId && !c.isLoop);\n`;
  code += `    \n`;
  code += `    // Handle loop connections first\n`;
  code += `    for (const loopConn of loopConnections) {\n`;
  code += `      const loopIterations = loopConn.loopIterations || 5;\n`;
  code += `      const loopToNodeId = loopConn.to;\n`;
  code += `      const loopFromNodeId = loopConn.from;\n`;
  code += `      \n`;
  code += `      console.log('Starting loop connection:', loopFromNodeId, '->', loopToNodeId, '(', loopIterations, 'iterations)');\n`;
  code += `      \n`;
      code += `      // Find all nodes in the chain that should be re-executed in the loop\n`;
      code += `      // The loop connection goes FROM a node TO another node (usually back to Quick Reply)\n`;
      code += `      // We need to find all nodes that are part of the flow that leads to the FROM node\n`;
      code += `      // and then through the TO node, so we can re-execute the entire flow\n`;
      code += `      const nodesInLoopChain = new Set();\n`;
      code += `      const findNodesInChain = (startNodeId) => {\n`;
      code += `        if (nodesInLoopChain.has(startNodeId)) return;\n`;
      code += `        nodesInLoopChain.add(startNodeId);\n`;
      code += `        // Find all nodes connected from this node (but not loop connections back)\n`;
      code += `        const outgoingConnections = connections.filter(c => c.from === startNodeId && !c.isLoop);\n`;
      code += `        for (const conn of outgoingConnections) {\n`;
      code += `          findNodesInChain(conn.to);\n`;
      code += `        }\n`;
      code += `      };\n`;
      code += `      // Include the TO node (where the loop goes back to - usually Quick Reply)\n`;
      code += `      // and all nodes reachable from it (the full flow)\n`;
      code += `      nodesInLoopChain.add(loopToNodeId);\n`;
      code += `      findNodesInChain(loopToNodeId);\n`;
      code += `      // Also include the FROM node and nodes that lead to it\n`;
      code += `      // This ensures the entire chain from TO -> ... -> FROM is re-executed\n`;
      code += `      nodesInLoopChain.add(loopFromNodeId);\n`;
      code += `      \n`;
      code += `      // Store the visited state before the loop starts\n`;
      code += `      const loopStartVisited = new Set(visited);\n`;
      code += `      \n`;
      code += `      for (let i = 0; i < loopIterations; i++) {\n`;
      code += `        context._loopCurrentIteration = i + 1;\n`;
      code += `        console.log('Loop iteration', i + 1, 'of', loopIterations);\n`;
      code += `        \n`;
      code += `        // Reset context values that might interfere with re-execution\n`;
      code += `        // Clear Quick Reply selection so it waits for fresh input\n`;
      code += `        context.selectedOption = null;\n`;
      code += `        context.selectedOptionIndex = null;\n`;
      code += `        // Also clear any other context values that might be cached\n`;
      code += `        context.quickReplyMessage = null;\n`;
      code += `        context.quickReplyOptions = null;\n`;
      code += `        \n`;
      code += `        // Create a fresh visited set for this iteration\n`;
      code += `        // Exclude all nodes in the loop chain so they can be re-executed\n`;
      code += `        const loopIterationVisited = new Set(loopStartVisited);\n`;
      code += `        for (const chainNodeId of nodesInLoopChain) {\n`;
      code += `          loopIterationVisited.delete(chainNodeId);\n`;
      code += `        }\n`;
      code += `        \n`;
      code += `        // Execute the TO node first (usually Quick Reply) - it will show options and wait for user input\n`;
      code += `        // When user selects an option, the Quick Reply node will follow the connection\n`;
      code += `        // We need to temporarily disable loop connection handling during this traversal\n`;
      code += `        // so the normal connection flow works, then we loop back\n`;
      code += `        context._inLoopIteration = true;\n`;
      code += `        \n`;
      code += `        // Execute the TO node (usually Quick Reply) - it will show options and wait for NEW user input\n`;
      code += `        // The visited set already excludes the TO node, so it will be re-executed\n`;
      code += `        await traverseNode(loopToNodeId, context, loopIterationVisited, executionDepth + 1);\n`;
      code += `        \n`;
      code += `        // After Quick Reply executes and user selects an option, the traversal will follow\n`;
      code += `        // the normal connections (not loop connections) which will execute the full chain\n`;
      code += `        // This will execute: Quick Reply -> User Input -> API -> Text Node (and loop back)\n`;
      code += `        // The traversal happens automatically as part of the Quick Reply node's execution\n`;
      code += `        \n`;
      code += `        context._inLoopIteration = false;\n`;
      code += `        \n`;
      code += `        // Check if user left\n`;
      code += `        if (context.userLeft) {\n`;
      code += `          console.log('User left, breaking loop');\n`;
      code += `          break;\n`;
      code += `        }\n`;
      code += `        \n`;
      code += `        // After executing the chain, the loop continues to the next iteration\n`;
      code += `        // The visited set is reset for each iteration, allowing re-execution\n`;
      code += `      }\n`;
      code += `      \n`;
      code += `      // After the loop completes, mark all nodes in the chain as visited\n`;
      code += `      for (const chainNodeId of nodesInLoopChain) {\n`;
      code += `        visited.add(chainNodeId);\n`;
      code += `      }\n`;
  code += `      \n`;
  code += `      console.log('Loop connection completed');\n`;
  code += `    }\n`;
  code += `    \n`;
  code += `    // Handle regular (non-loop) connections\n`;
  code += `    for (const nextNodeId of regularConnections.map(c => c.to)) {\n`;
  code += `      await traverseNode(nextNodeId, context, visited, executionDepth + 1);\n`;
  code += `    }\n`;
  code += `  }\n`;
  code += `}\n\n`;
  
  // Export statement
  code += `// Export for use as module\n`;
  code += `if (typeof module !== 'undefined' && module.exports) {\n`;
  code += `  module.exports = { executeFlow };\n`;
  code += `}\n\n`;
  code += `// Export for ES6 modules\n`;
  code += `if (typeof window !== 'undefined') {\n`;
  code += `  window.FlowExecutor = { executeFlow };\n`;
  code += `}\n`;
  
  return code;
}

export function generateWidgetScript(nodes, connections, widgetSettings = {}) {
  const settings = {
    buttonIcon: widgetSettings.buttonIcon || '💬',
    buttonImage: widgetSettings.buttonImage || null,
    backgroundColor: widgetSettings.backgroundColor || '#ffffff',
    headerBackgroundColor: widgetSettings.headerBackgroundColor || '#2196F3',
    botMessageColor: widgetSettings.botMessageColor || '#2196F3',
    botMessageTextColor: widgetSettings.botMessageTextColor || '#ffffff',
    userMessageColor: widgetSettings.userMessageColor || '#e0e0e0',
    userMessageTextColor: widgetSettings.userMessageTextColor || '#333333',
    botIcon: widgetSettings.botIcon || '💬',
    botIconImage: widgetSettings.botIconImage || null,
    botIconWidth: widgetSettings.botIconWidth || 8,
    botIconHeight: widgetSettings.botIconHeight || 8,
    textSize: widgetSettings.textSize || 14,
    widgetWidth: widgetSettings.widgetWidth || 30,
    widgetHeight: widgetSettings.widgetHeight || 100,
    widgetPosition: widgetSettings.widgetPosition || 'bottom-right',
    widgetSpacing: widgetSettings.widgetSpacing || 5,
    minWidth: '300px',
  };
  
  // Generate the flow execution code first
  const flowCode = generateJavaScriptCode(nodes, connections);
  
  // Extract just the function definitions (remove exports)
  const functionCode = flowCode.split('// Export for use as module')[0].trim();
  
  // Create the widget HTML template
  const widgetHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Chatbot</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: ${settings.backgroundColor};
            height: 100vh;
            display: flex;
            flex-direction: column;
        }
        .container { 
            display: flex; 
            flex-direction: column; 
            height: 100%; 
            background: ${settings.backgroundColor}; 
        }
        .header {
            background: ${settings.headerBackgroundColor};
            color: white;
            padding: 1rem;
            padding-right: 3rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: relative;
        }
        .messages-container {
            flex: 1;
            overflow-y: auto;
            padding: 1rem;
            background: ${settings.backgroundColor};
        }
        .message-wrapper {
            display: flex;
            align-items: flex-start;
            gap: 0.5rem;
            margin-bottom: 1rem;
            max-width: 80%;
        }
        .message-wrapper.bot {
            margin-right: auto;
        }
        .message-wrapper.user {
            margin-left: auto;
            flex-direction: row-reverse;
        }
        .bot-icon {
            flex-shrink: 0;
            border-radius: 50%;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f0f0f0;
        }
        .bot-icon img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        .message {
            padding: 0.75rem 1rem;
            border-radius: 12px;
            word-wrap: break-word;
            font-size: ${settings.textSize}px;
            flex: 1;
        }
        .message.bot {
            background: ${settings.botMessageColor};
            color: ${settings.botMessageTextColor};
        }
        .message.user {
            background: ${settings.userMessageColor};
            color: ${settings.userMessageTextColor};
        }
        .input-container {
            padding: 1rem;
            background: ${settings.backgroundColor};
            border-top: 1px solid #e0e0e0;
        }
        .input-wrapper {
            display: flex;
            gap: 0.5rem;
            align-items: flex-end;
        }
        .input-wrapper input {
            flex: 1;
            padding: 0.75rem;
            border: 2px solid #ddd;
            border-radius: 8px;
            font-size: 0.875rem;
        }
        .input-wrapper input:focus {
            outline: none;
            border-color: #2196F3;
        }
        .input-wrapper input:disabled {
            background: #f5f5f5;
            cursor: not-allowed;
        }
        .input-wrapper button {
            padding: 0.75rem 1.5rem;
            background: #2196F3;
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 0.875rem;
            font-weight: 500;
        }
        .input-wrapper button:hover:not(:disabled) {
            background: #1976D2;
        }
        .input-wrapper button:disabled {
            background: #ccc;
            cursor: not-allowed;
        }
        .empty-state {
            text-align: center;
            padding: 2rem;
            color: #999;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 id="header-title" style="font-size: 1.25rem; font-weight: 600; display: flex; align-items: center; gap: 0.5rem;"></h1>
        </div>
        
        <div class="messages-container" id="messagesContainer">
            <div class="empty-state">
                <p>Starting conversation...</p>
            </div>
        </div>
        
        <div class="input-container">
            <div class="input-wrapper">
                <input 
                    type="text" 
                    id="messageInput" 
                    placeholder="Type your message..." 
                    disabled
                />
                <button id="sendBtn" disabled>Send</button>
            </div>
        </div>
    </div>
    
    <script>
        // Flow execution functions generated from diagram
        ${functionCode}
        
        // Chatbot UI logic
        let isWaitingForInput = false;
        let currentInputVariable = null;
        let currentInputResolver = null;
        let flowContext = {};
        
        // Setup user input handler
        window.waitForUserInput = function(prompt) {
            return new Promise((resolve) => {
                isWaitingForInput = true;
                currentInputVariable = prompt;
                currentInputResolver = resolve;
                
                const input = document.getElementById("messageInput");
                const sendBtn = document.getElementById("sendBtn");
                input.disabled = false;
                input.placeholder = prompt || "Type your message...";
                input.focus();
                sendBtn.disabled = false;
            });
        };
        
        // Setup bot message display
        window.displayBotMessage = function(text) {
            addMessage(text, "bot");
        };
        
        // Setup quick reply options handler
        window.showQuickReplyOptions = function(message, options) {
            return new Promise((resolve) => {
                addMessage(message, "bot");
                
                const container = document.getElementById("messagesContainer");
                const quickReplyDiv = document.createElement("div");
                quickReplyDiv.className = "quick-reply-container";
                quickReplyDiv.style.cssText = "margin-top: 0.5rem; display: flex; flex-wrap: wrap; gap: 0.5rem;";
                
                options.forEach((option) => {
                    const button = document.createElement("button");
                    button.className = "quick-reply-btn";
                    button.textContent = option;
                    button.style.cssText = "padding: 0.5rem 1rem; background: #e0e0e0; color: #333; border: 2px solid #ddd; border-radius: 8px; cursor: pointer; font-size: 0.875rem; transition: all 0.2s;";
                    button.onmouseover = () => {
                        button.style.background = "#2196F3";
                        button.style.color = "white";
                        button.style.borderColor = "#2196F3";
                    };
                    button.onmouseout = () => {
                        button.style.background = "#e0e0e0";
                        button.style.color = "#333";
                        button.style.borderColor = "#ddd";
                    };
                    button.onclick = () => {
                        addMessage(option, "user");
                        quickReplyDiv.remove();
                        resolve(option);
                    };
                    quickReplyDiv.appendChild(button);
                });
                
                container.appendChild(quickReplyDiv);
                container.scrollTop = container.scrollHeight;
            });
        };
        
        const WIDGET_UI_SETTINGS = ${JSON.stringify({
    botIcon: settings.botIcon,
    botIconImage: settings.botIconImage,
    botIconWidth: settings.botIconWidth,
    botIconHeight: settings.botIconHeight,
    botMessageColor: settings.botMessageColor,
    botMessageTextColor: settings.botMessageTextColor,
    userMessageColor: settings.userMessageColor,
    userMessageTextColor: settings.userMessageTextColor,
    textSize: settings.textSize,
  })};
        
        function addMessage(text, type) {
            const container = document.getElementById("messagesContainer");
            const emptyState = container.querySelector(".empty-state");
            if (emptyState) emptyState.remove();
            
            // Create message wrapper
            const messageWrapper = document.createElement("div");
            messageWrapper.className = "message-wrapper " + type;
            
            // Add bot icon outside the message bubble for bot messages
            if (type === "bot") {
                const iconContainer = document.createElement("div");
                iconContainer.className = "bot-icon";
                
                // Calculate icon size based on container width
                const containerWidth = container.offsetWidth || 400;
                const iconWidth = (containerWidth * WIDGET_UI_SETTINGS.botIconWidth) / 100;
                const iconHeight = (containerWidth * WIDGET_UI_SETTINGS.botIconHeight) / 100;
                
                iconContainer.style.cssText = "width: " + iconWidth + "px; height: " + iconHeight + "px; font-size: " + (iconWidth * 0.6) + "px;";
                
                if (WIDGET_UI_SETTINGS.botIconImage) {
                    const iconImg = document.createElement("img");
                    iconImg.src = WIDGET_UI_SETTINGS.botIconImage;
                    iconImg.alt = "Bot";
                    iconContainer.appendChild(iconImg);
                } else if (WIDGET_UI_SETTINGS.botIcon) {
                    iconContainer.textContent = WIDGET_UI_SETTINGS.botIcon;
                }
                
                messageWrapper.appendChild(iconContainer);
            }
            
            // Create message bubble
            const messageDiv = document.createElement("div");
            messageDiv.className = "message " + type;
            messageDiv.textContent = text;
            messageWrapper.appendChild(messageDiv);
            
            container.appendChild(messageWrapper);
            container.scrollTop = container.scrollHeight;
        }
        
        let flowStarted = false;
        
        function startFlow() {
            if (flowStarted) return;
            flowStarted = true;
            
            setTimeout(async () => {
                try {
                    await executeFlow(flowContext);
                } catch (error) {
                    console.error("Flow execution error:", error);
                    addMessage("Error: " + error.message, "bot");
                }
            }, 100);
        }
        
        // Set header icon on load
        document.addEventListener("DOMContentLoaded", function() {
            const headerTitle = document.getElementById("header-title");
            if (headerTitle) {
                if (WIDGET_UI_SETTINGS.botIconImage) {
                    const iconImg = document.createElement("img");
                    iconImg.src = WIDGET_UI_SETTINGS.botIconImage;
                    iconImg.style.cssText = "width: 24px; height: 24px; object-fit: contain;";
                    iconImg.alt = "Bot";
                    headerTitle.appendChild(iconImg);
                    headerTitle.appendChild(document.createTextNode(" Chatbot"));
                } else {
                    headerTitle.textContent = (WIDGET_UI_SETTINGS.botIcon || "💬") + " Chatbot";
                }
            }
            
            const messageInput = document.getElementById("messageInput");
            const sendBtn = document.getElementById("sendBtn");
            
            sendBtn.addEventListener("click", handleSendMessage);
            
            messageInput.addEventListener("keydown", function(e) {
                if (e.key === "Enter" && !sendBtn.disabled) {
                    e.preventDefault();
                    handleSendMessage();
                }
            });
            
            startFlow();
        });
        
        // Set header icon if document already loaded
        if (document.readyState === "complete") {
            const headerTitle = document.getElementById("header-title");
            if (headerTitle) {
                if (WIDGET_UI_SETTINGS.botIconImage) {
                    const iconImg = document.createElement("img");
                    iconImg.src = WIDGET_UI_SETTINGS.botIconImage;
                    iconImg.style.cssText = "width: 24px; height: 24px; object-fit: contain;";
                    iconImg.alt = "Bot";
                    headerTitle.appendChild(iconImg);
                    headerTitle.appendChild(document.createTextNode(" Chatbot"));
                } else {
                    headerTitle.textContent = (WIDGET_UI_SETTINGS.botIcon || "💬") + " Chatbot";
                }
            }
            startFlow();
        }
        
        window.startFlow = startFlow;
        
        function handleSendMessage() {
            if (!isWaitingForInput) return;
            
            const messageInput = document.getElementById("messageInput");
            const sendBtn = document.getElementById("sendBtn");
            const message = messageInput.value.trim();
            
            if (!message) return;
            
            addMessage(message, "user");
            
            if (currentInputResolver) {
                currentInputResolver(message);
                currentInputResolver = null;
            }
            
            messageInput.value = "";
            messageInput.disabled = true;
            sendBtn.disabled = true;
            isWaitingForInput = false;
        }
    </script>
</body>
</html>`;

  // Properly escape the HTML for JavaScript string embedding
  // Use JSON.stringify to safely embed the HTML string in the template literal
  const escapedHTML = JSON.stringify(widgetHTML);

  // Create widget script
  const widgetCode = `(function() {
    "use strict";
    
    if (document.getElementById("flow-diagram-widget-container")) {
      console.warn("Flow diagram widget already initialized");
      return;
    }
    
    const CONFIG = {
      widgetId: "flow-diagram-widget-" + Date.now()
    };
    
    const WIDGET_SETTINGS = ${JSON.stringify(settings)};
    
    function createWidget() {
      const widget = document.createElement("div");
      widget.id = "flow-diagram-widget-container";
      
      // Determine position based on widgetPosition setting
      const spacing = WIDGET_SETTINGS.widgetSpacing || 5;
      let positionStyle = "";
      switch(WIDGET_SETTINGS.widgetPosition) {
        case "top-right":
          positionStyle = "top: " + spacing + "px; right: " + spacing + "px; left: auto; bottom: auto;";
          break;
        case "top-left":
          positionStyle = "top: " + spacing + "px; left: " + spacing + "px; right: auto; bottom: auto;";
          break;
        case "bottom-left":
          positionStyle = "bottom: " + spacing + "px; left: " + spacing + "px; right: auto; top: auto;";
          break;
        case "bottom-right":
        default:
          positionStyle = "bottom: " + spacing + "px; right: " + spacing + "px; left: auto; top: auto;";
          break;
      }
      
      widget.style.cssText = "position: fixed; " + positionStyle + " width: " + WIDGET_SETTINGS.widgetWidth + "vw; min-width: " + WIDGET_SETTINGS.minWidth + "; height: " + WIDGET_SETTINGS.widgetHeight + "vh; background: " + WIDGET_SETTINGS.backgroundColor + "; box-shadow: -4px 0 20px rgba(0, 0, 0, 0.15); z-index: 9999; display: flex; flex-direction: column; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0;";
      
      const widgetHTML = ${escapedHTML};
      const blob = new Blob([widgetHTML], { type: "text/html" });
      const blobUrl = URL.createObjectURL(blob);
      
      const iframe = document.createElement("iframe");
      iframe.style.cssText = "width: 100%; height: 100%; border: none;";
      iframe.src = blobUrl;
      
      widget.appendChild(iframe);
      
      widget.addEventListener("remove", () => {
        URL.revokeObjectURL(blobUrl);
      });
      
      const toggleBtn = document.createElement("button");
      toggleBtn.setAttribute("data-flow-toggle", "true");
      
      function setToggleButtonIcon() {
        toggleBtn.innerHTML = "";
        if (WIDGET_SETTINGS.buttonImage) {
          const img = document.createElement("img");
          img.src = WIDGET_SETTINGS.buttonImage;
          img.style.cssText = "width: 100%; height: 100%; object-fit: contain;";
          toggleBtn.appendChild(img);
        } else {
          toggleBtn.innerHTML = WIDGET_SETTINGS.buttonIcon || "💬";
        }
      }
      
      setToggleButtonIcon();
      toggleBtn.setAttribute("aria-label", "Open Chatbot");
      
      // Position toggle button based on widget position
      const buttonSpacing = 20;
      let buttonPosition = "";
      switch(WIDGET_SETTINGS.widgetPosition) {
        case "top-right":
          buttonPosition = "top: " + buttonSpacing + "px; right: " + buttonSpacing + "px; bottom: auto; left: auto;";
          break;
        case "top-left":
          buttonPosition = "top: " + buttonSpacing + "px; left: " + buttonSpacing + "px; bottom: auto; right: auto;";
          break;
        case "bottom-left":
          buttonPosition = "bottom: " + buttonSpacing + "px; left: " + buttonSpacing + "px; top: auto; right: auto;";
          break;
        case "bottom-right":
        default:
          buttonPosition = "bottom: " + buttonSpacing + "px; right: " + buttonSpacing + "px; top: auto; left: auto;";
          break;
      }
      
      toggleBtn.style.cssText = "position: fixed; " + buttonPosition + " width: 60px; height: 60px; border-radius: 50%; background: " + WIDGET_SETTINGS.botMessageColor + "; color: white; border: none; cursor: pointer; font-size: 24px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3); z-index: 10000; transition: transform 0.2s; display: flex; align-items: center; justify-content: center;";
      toggleBtn.onmouseover = () => toggleBtn.style.transform = "scale(1.1)";
      toggleBtn.onmouseout = () => toggleBtn.style.transform = "scale(1)";
      
      let isVisible = false;
      toggleBtn.onclick = () => {
        isVisible = !isVisible;
        widget.style.display = isVisible ? "flex" : "none";
        if (isVisible) {
          toggleBtn.innerHTML = "✕";
        } else {
          setToggleButtonIcon();
        }
        toggleBtn.setAttribute("aria-label", isVisible ? "Close Chatbot" : "Open Chatbot");
        
        if (isVisible) {
          // Position close button in the top-right corner of the widget header
          // Always position it in the top-right corner of the widget, regardless of widget position
          const closeButtonSpacing = 10;
          toggleBtn.style.cssText = "position: absolute !important; top: " + closeButtonSpacing + "px !important; right: " + closeButtonSpacing + "px !important; width: 40px; height: 40px; border-radius: 50%; background: rgba(244, 67, 54, 0.9); color: white; border: none; cursor: pointer; font-size: 20px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2); z-index: 10001; transition: transform 0.2s; display: flex; align-items: center; justify-content: center;";
          widget.style.position = "relative";
          widget.appendChild(toggleBtn);
        } else {
          document.body.appendChild(toggleBtn);
          toggleBtn.style.cssText = "position: fixed !important; " + buttonPosition + " width: 60px; height: 60px; border-radius: 50%; background: " + WIDGET_SETTINGS.botMessageColor + "; color: white; border: none; cursor: pointer; font-size: 24px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3); z-index: 10000; transition: transform 0.2s; display: flex; align-items: center; justify-content: center;";
        }
      };
      
      const style = document.createElement("style");
      // Generate position styles based on widgetPosition
      const containerSpacing = WIDGET_SETTINGS.widgetSpacing || 5;
      let containerPosition = "";
      switch(WIDGET_SETTINGS.widgetPosition) {
        case "top-right":
          containerPosition = "top: " + containerSpacing + "px !important; right: " + containerSpacing + "px !important; left: auto !important; bottom: auto !important;";
          break;
        case "top-left":
          containerPosition = "top: " + containerSpacing + "px !important; left: " + containerSpacing + "px !important; right: auto !important; bottom: auto !important;";
          break;
        case "bottom-left":
          containerPosition = "bottom: " + containerSpacing + "px !important; left: " + containerSpacing + "px !important; right: auto !important; top: auto !important;";
          break;
        case "bottom-right":
        default:
          containerPosition = "bottom: " + containerSpacing + "px !important; right: " + containerSpacing + "px !important; left: auto !important; top: auto !important;";
          break;
      }
      style.textContent = "#flow-diagram-widget-container { position: fixed !important; " + containerPosition + " width: " + WIDGET_SETTINGS.widgetWidth + "vw !important; min-width: " + WIDGET_SETTINGS.minWidth + " !important; height: " + WIDGET_SETTINGS.widgetHeight + "vh !important; margin: 0 !important; padding: 0 !important; }";
      document.head.appendChild(style);
      
      document.body.appendChild(widget);
      document.body.appendChild(toggleBtn);
      widget.style.display = "none";
    }
    
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", createWidget);
    } else {
      createWidget();
    }
    
    window.FlowDiagramWidget = {
      show: function() {
        const widget = document.getElementById("flow-diagram-widget-container");
        const toggleBtn = document.querySelector("[data-flow-toggle]");
        if (widget && toggleBtn) {
          widget.style.display = "flex";
          toggleBtn.innerHTML = "✕";
          toggleBtn.setAttribute("aria-label", "Close Chatbot");
          
          const iframe = widget.querySelector("iframe");
          if (iframe && iframe.contentWindow && iframe.contentWindow.startFlow) {
            iframe.contentWindow.startFlow();
          }
        }
      },
      hide: function() {
        const widget = document.getElementById("flow-diagram-widget-container");
        const toggleBtn = document.querySelector("[data-flow-toggle]");
        if (widget && toggleBtn) {
          widget.style.display = "none";
          if (WIDGET_SETTINGS.buttonImage) {
            toggleBtn.innerHTML = "";
            const img = document.createElement("img");
            img.src = WIDGET_SETTINGS.buttonImage;
            img.style.cssText = "width: 100%; height: 100%; object-fit: contain;";
            toggleBtn.appendChild(img);
          } else {
            toggleBtn.innerHTML = WIDGET_SETTINGS.buttonIcon || "💬";
          }
          toggleBtn.setAttribute("aria-label", "Open Chatbot");
        }
      },
      toggle: function() {
        const widget = document.getElementById("flow-diagram-widget-container");
        if (widget) {
          if (widget.style.display === "none") {
            window.FlowDiagramWidget.show();
          } else {
            window.FlowDiagramWidget.hide();
          }
        }
      }
    };
  })();`;
  
  return widgetCode;
}

export function downloadAsScript(code, filename = 'flow-script.js') {
  const blob = new Blob([code], { type: 'text/javascript' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}