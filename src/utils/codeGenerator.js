export function generateJavaScriptCode(nodes, connections) {
  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  
  const adjacencyList = new Map();
  nodes.forEach(node => adjacencyList.set(node.id, []));
  
  connections.forEach(conn => {
    if (!adjacencyList.has(conn.from)) {
      adjacencyList.set(conn.from, []);
    }
    adjacencyList.get(conn.from).push(conn.to);
  });
  
  const hasIncoming = new Set();
  connections.forEach(conn => hasIncoming.add(conn.to));
  
  const initializerNodes = nodes.filter(node => node.type === 'initializer');
  
  const entryPoints = initializerNodes.length > 0 
    ? initializerNodes 
    : nodes.filter(node => !hasIncoming.has(node.id));
  
  let code = `// Flow code generated from diagram\n\n`;
  code += `// Prevent execution in Windows Script Host\n`;
  code += `if (typeof WScript !== 'undefined') {\n`;
  code += `  WScript.Echo('This script is designed for browser or Node.js. Please use it in an HTML page or Node.js environment.');\n`;
  code += `  WScript.Quit();\n`;
  code += `}\n\n`;
  
  code += `// Node definitions\n`;
  nodes.forEach(node => {
    const nodeName = node.id.replace(/[^a-zA-Z0-9]/g, '_');
    code += `async function ${nodeName}(context) {\n`;
    code += `  // ${node.label} node (${node.type})\n`;
    
    switch (node.type) {
      case 'text':
        const textContent = node.text || '';
        const escapedText = JSON.stringify(textContent);
        code += '  let messageText = ' + escapedText + ';\n';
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
        const hasBody = node.body && node.body.trim() !== '';
        if (hasBody) {
          code += `    let bodyText = ${JSON.stringify(node.body)};\n`;
          code += `    bodyText = bodyText.replace(/\\{\\{context\\.([^}]+)\\}\\}/g, (match, varName) => {\n`;
          code += `      try {\n`;
          code += `        let value;\n`;
          code += `        if (varName.includes('.')) {\n`;
          code += `          const parts = varName.split('.');\n`;
          code += `          value = context;\n`;
          code += `          for (const part of parts) {\n`;
          code += `            if (value === null || value === undefined) {\n`;
          code += `              value = undefined;\n`;
          code += `              break;\n`;
          code += `            }\n`;
          code += `            value = value[part];\n`;
          code += `          }\n`;
          code += `        } else {\n`;
          code += `          value = context[varName];\n`;
          code += `        }\n`;
          code += `        if (value === null || value === undefined) {\n`;
          code += `          return match;\n`;
          code += `        }\n`;
          code += `        return JSON.stringify(value);\n`;
          code += `      } catch (e) {\n`;
          code += `        return match;\n`;
          code += `      }\n`;
          code += `    });\n`;
          code += `    try {\n`;
          code += `      const parsedBody = JSON.parse(bodyText);\n`;
          code += `      requestOptions.body = JSON.stringify(parsedBody);\n`;
          code += `    } catch (e) {\n`;
          code += `      requestOptions.body = bodyText;\n`;
          code += `    }\n`;
        } else {
          code += `    // Build body from parameters\n`;
          code += `    const body = {};\n`;
          code += `    apiParams.forEach(param => {\n`;
          code += `      if (param.key) {\n`;
          code += `        let paramValue = param.value || context[param.key] || '';\n`;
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
        code += `  for (let attempt = 1; attempt <= ${retryCount}; attempt++) {\n`;
        code += `    try {\n`;
        code += `      const response = await fetch(fullUrl, requestOptions);\n`;
        code += `      context.apiStatus = response.status;\n`;
        code += `      const contentType = response.headers.get('content-type') || '';\n`;
        code += `      let responseData = contentType.includes('application/json') ? await response.json() : await response.text();\n`;
        if (node.responseTransform) {
          code += `      try {\n`;
          code += `        const response = responseData;\n`;
          code += `        responseData = ${node.responseTransform};\n`;
          code += `      } catch (e) {}\n`;
        }
        code += `      context.apiResponse = responseData;\n`;
        code += `      if (!response.ok) {\n`;
        code += `        context.apiError = 'HTTP ' + response.status + ': ' + (responseData?.message || responseData || 'Request failed');\n`;
        if (retryCount > 1) {
          code += `        if (attempt < ${retryCount}) {\n`;
          code += `          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));\n`;
          code += `          continue;\n`;
          code += `        }\n`;
        }
        code += `      } else { \n`;
        code += `        lastError = null; \n`;
        code += `        break; \n`;
        code += `      }\n`;
        code += `    } catch (error) {\n`;
        code += `      lastError = error;\n`;
        if (retryCount > 1) {
          code += `      if (attempt < ${retryCount}) {\n`;
          code += `        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));\n`;
          code += `        continue;\n`;
          code += `      }\n`;
        }
        code += `    }\n`;
        code += `  }\n`;
        code += `  if (lastError) {\n`;
        code += `    context.apiError = lastError.message;\n`;
        code += `  }\n`;
        break;
      case 'input':
        const variableName = node.variableName || 'userInput';
        const prompt = node.prompt || 'Enter input:';
        code += `  if (typeof window !== 'undefined' && window.waitForUserInput) {\n`;
        code += `    context.${variableName} = await window.waitForUserInput(${JSON.stringify(prompt)});\n`;
        code += `  } else {\n`;
        code += `    const userInput = prompt(${JSON.stringify(prompt)});\n`;
        code += `    context.${variableName} = userInput !== null ? userInput : null;\n`;
        code += `  }\n`;
        break;
      case 'quickreply':
      case 'container':
        const isQuickReplyContainer = node.message !== undefined || (node.type === 'container' && node.message !== undefined);
        if (isQuickReplyContainer || node.type === 'quickreply') {
          const message = node.message || '';
          const options = node.options || [];
          code += `  context.quickReplyMessage = ${JSON.stringify(message)};\n`;
          code += `  context.quickReplyOptions = ${JSON.stringify(options.map(o => typeof o === 'string' ? o : (o.text || o.value || '')))};\n`;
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
          code += `  const optionIndex = ${JSON.stringify(options.map(o => typeof o === 'string' ? o : (o.text || o.value || '')))}.indexOf(context.selectedOption);\n`;
          code += `  context.selectedOptionIndex = optionIndex >= 0 ? optionIndex : null;\n`;
          code += `  context.selectedOptionHandle = optionIndex >= 0 ? 'option-' + optionIndex : null;\n`;
          break;
        }
        break;
      case 'condition':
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
          code += `  } catch (error) {}\n`;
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
              code += `    } catch (error) {}\n`;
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
        code += `  context.initialized = true;\n`;
        break;
      case 'delay':
        const delayMs = node.delayMs || 1000;
        code += `  await new Promise(resolve => setTimeout(resolve, ${delayMs}));\n`;
        break;
      case 'user':
        code += `  context.processed = true;\n`;
        break;
      case 'assistant':
        code += `  context.response = 'Hello! How can I help you?';\n`;
        break;
      default:
        code += `  // Node logic here\n`;
    }
    
    code += `  return context;\n`;
    code += `}\n\n`;
  });
  
  code += `// Flow execution function\n`;
  code += `async function executeFlow(initialContext = {}) {\n`;
  code += `  let context = { ...initialContext };\n`;
  code += `  const visited = new Set();\n`;
  
  if (entryPoints.length > 0) {
    for (let i = 0; i < entryPoints.length; i++) {
      code += `  await traverseNode('${entryPoints[i].id}', context, visited);\n`;
    }
  } else if (nodes.length > 0) {
    const firstNode = nodes[0];
    code += `  await traverseNode('${firstNode.id}', context, visited);\n`;
  }
  code += `  return context;\n`;
  code += `}\n\n`;
  
  code += `// Node traversal helper\n`;
  code += `async function traverseNode(nodeId, context, visited, executionDepth = 0) {\n`;
  code += `  const nodes = ${JSON.stringify(nodes)};\n`;
  code += `  const connections = ${JSON.stringify(connections)};\n`;
  code += `  \n`;
  code += `  if (executionDepth > 1000) {\n`;
  code += `    return;\n`;
  code += `  }\n`;
  code += `  \n`;
  code += `  const currentNode = nodes.find(n => n.id === nodeId);\n`;
  code += `  if (!currentNode) { return; }\n`;
  code += `  \n`;
  code += `  const isInteractiveNode = currentNode.type === 'quickreply' || \n`;
  code += `    (currentNode.type === 'container' && currentNode.message !== undefined) || \n`;
  code += `    currentNode.type === 'input' || \n`;
  code += `    currentNode.type === 'condition';\n`;
  code += `  \n`;
  code += `  const hasIncomingLoop = (connections || []).some(c => c.to === nodeId && c.isLoop);\n`;
  code += `  const hasOutgoingLoop = (connections || []).some(c => c.from === nodeId && c.isLoop);\n`;
  code += `  const isPartOfLoop = hasIncomingLoop || hasOutgoingLoop;\n`;
  code += `  \n`;
  code += `  const hasIncomingConnections = (connections || []).some(c => c.to === nodeId);\n`;
  code += `  const isPartOfCycle = hasIncomingConnections && visited.has(nodeId);\n`;
  code += `  \n`;
  code += `  if (!isInteractiveNode && !isPartOfLoop && !isPartOfCycle && visited.has(nodeId)) {\n`;
  code += `    return;\n`;
  code += `  }\n`;
  code += `  \n`;
  code += `  if ((isInteractiveNode || isPartOfLoop || isPartOfCycle) && visited.has(nodeId)) {\n`;
  code += `    visited.delete(nodeId);\n`;
  code += `    const reachable = new Set();\n`;
  code += `    const collectReachable = (startId) => {\n`;
  code += `      if (reachable.has(startId)) return;\n`;
  code += `      reachable.add(startId);\n`;
  code += `      const outs = (connections || []).filter(c => c.from === startId && !c.isLoop).map(c => c.to);\n`;
  code += `      outs.forEach(collectReachable);\n`;
  code += `    };\n`;
  code += `    collectReachable(nodeId);\n`;
  code += `    reachable.forEach(id => visited.delete(id));\n`;
  code += `  }\n`;
  code += `  \n`;
  code += `  visited.add(nodeId);\n`;
  code += `  const nodeMap = {\n`;
  nodes.forEach(node => {
    const nodeName = node.id.replace(/[^a-zA-Z0-9]/g, '_');
    code += `    '${node.id}': ${nodeName},\n`;
  });
  code += `  };\n`;
  code += `  const node = nodeMap[nodeId];\n`;
  code += `  if (!node) { return; }\n`;
  code += `  context = await node(context);\n`;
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
  code += `    const selectedOptionIndex = context.selectedOptionIndex;\n`;
  code += `    const selectedOptionHandle = context.selectedOptionHandle;\n`;
  code += `    if (selectedOptionHandle !== null && selectedOptionHandle !== undefined) {\n`;
  code += `      let optionConnection = connections.find(c => c.from === nodeId && c.sourceHandle === selectedOptionHandle);\n`;
  code += `      if (!optionConnection && selectedOptionIndex !== null && selectedOptionIndex >= 0) {\n`;
  code += `        optionConnection = connections.find(c => c.from === nodeId && (c.branch === String(selectedOptionIndex) || c.branch === 'option-' + selectedOptionIndex));\n`;
  code += `      }\n`;
  code += `      if (optionConnection) {\n`;
  code += `        await traverseNode(optionConnection.to, context, visited, executionDepth + 1);\n`;
  code += `      } else {\n`;
  code += `      }\n`;
  code += `    } else if (selectedOptionIndex !== null && selectedOptionIndex >= 0) {\n`;
  code += `      const optionConnection = connections.find(c => c.from === nodeId && (c.branch === String(selectedOptionIndex) || c.sourceHandle === 'option-' + selectedOptionIndex));\n`;
  code += `      if (optionConnection) {\n`;
  code += `        await traverseNode(optionConnection.to, context, visited, executionDepth + 1);\n`;
  code += `      } else {\n`;
  code += `      }\n`;
  code += `    } else {\n`;
  code += `    }\n`;
  code += `    const optionConnections = connections.filter(c => c.from === nodeId && (c.branch !== null || c.sourceHandle !== null)).map(c => c.to);\n`;
  code += `    for (const nextNodeId of nextNodes) {\n`;
  code += `      if (!optionConnections.includes(nextNodeId)) await traverseNode(nextNodeId, context, visited, executionDepth + 1);\n`;
  code += `    }\n`;
  code += `  } else {\n`;
  code += `    const loopConnections = context._inLoopIteration ? [] : connections.filter(c => c.from === nodeId && c.isLoop);\n`;
  code += `    const regularConnections = connections.filter(c => c.from === nodeId && !c.isLoop);\n`;
  code += `    \n`;
  code += `    for (const loopConn of loopConnections) {\n`;
  code += `      const loopIterations = loopConn.loopIterations || 5;\n`;
  code += `      const loopToNodeId = loopConn.to;\n`;
  code += `      const loopFromNodeId = loopConn.from;\n`;
  code += `      \n`;
  code += `      \n`;
      code += `      const nodesInLoopChain = new Set();\n`;
      code += `      const findNodesInChain = (startNodeId) => {\n`;
      code += `        if (nodesInLoopChain.has(startNodeId)) return;\n`;
      code += `        nodesInLoopChain.add(startNodeId);\n`;
      code += `        const outgoingConnections = connections.filter(c => c.from === startNodeId && !c.isLoop);\n`;
      code += `        for (const conn of outgoingConnections) {\n`;
      code += `          findNodesInChain(conn.to);\n`;
      code += `        }\n`;
      code += `      };\n`;
      code += `      nodesInLoopChain.add(loopToNodeId);\n`;
      code += `      findNodesInChain(loopToNodeId);\n`;
      code += `      nodesInLoopChain.add(loopFromNodeId);\n`;
      code += `      \n`;
      code += `      const loopStartVisited = new Set(visited);\n`;
      code += `      \n`;
      code += `      for (let i = 0; i < loopIterations; i++) {\n`;
      code += `        context._loopCurrentIteration = i + 1;\n`;
      code += `        \n`;
      code += `        context.selectedOption = null;\n`;
      code += `        context.selectedOptionIndex = null;\n`;
      code += `        context.quickReplyMessage = null;\n`;
      code += `        context.quickReplyOptions = null;\n`;
      code += `        \n`;
      code += `        const loopIterationVisited = new Set(loopStartVisited);\n`;
      code += `        for (const chainNodeId of nodesInLoopChain) {\n`;
      code += `          loopIterationVisited.delete(chainNodeId);\n`;
      code += `        }\n`;
      code += `        \n`;
      code += `        context._inLoopIteration = true;\n`;
      code += `        \n`;
      code += `        await traverseNode(loopToNodeId, context, loopIterationVisited, executionDepth + 1);\n`;
      code += `        \n`;
      code += `        \n`;
      code += `        context._inLoopIteration = false;\n`;
      code += `        \n`;
      code += `        if (context.userLeft) {\n`;
      code += `          break;\n`;
      code += `        }\n`;
      code += `        \n`;
      code += `      }\n`;
      code += `      \n`;
      code += `      for (const chainNodeId of nodesInLoopChain) {\n`;
      code += `        visited.add(chainNodeId);\n`;
      code += `      }\n`;
  code += `      \n`;
  code += `    }\n`;
  code += `    \n`;
  code += `    for (const nextNodeId of regularConnections.map(c => c.to)) {\n`;
  code += `      await traverseNode(nextNodeId, context, visited, executionDepth + 1);\n`;
  code += `    }\n`;
  code += `  }\n`;
  code += `}\n\n`;
  
  code += `if (typeof module !== 'undefined' && module.exports) {\n`;
  code += `  module.exports = { executeFlow };\n`;
  code += `}\n\n`;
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
    quickReplyBgColor: widgetSettings.quickReplyBgColor || '#e0e0e0',
    quickReplyBorderColor: widgetSettings.quickReplyBorderColor || '#ddd',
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
  
  const flowCode = generateJavaScriptCode(nodes, connections);
  
  const functionCode = flowCode.split('// Export for use as module')[0].trim();
  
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
        ${functionCode}
        
        let isWaitingForInput = false;
        let currentInputVariable = null;
        let currentInputResolver = null;
        let flowContext = {};
        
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
        
        window.displayBotMessage = function(text) {
            addMessage(text, "bot");
        };
        
        window.showQuickReplyOptions = function(message, options) {
            return new Promise((resolve) => {
                addMessage(message, "bot");
                
                const container = document.getElementById("messagesContainer");
                const quickReplyDiv = document.createElement("div");
                quickReplyDiv.className = "quick-reply-container";
                quickReplyDiv.style.cssText = "margin-top: 0.5rem; display: flex; flex-wrap: wrap; gap: 0.5rem;";
                
                const quickReplyBg = WIDGET_UI_SETTINGS.quickReplyBgColor || "#e0e0e0";
                const quickReplyBorder = WIDGET_UI_SETTINGS.quickReplyBorderColor || "#ddd";
                
                options.forEach((option) => {
                    const button = document.createElement("button");
                    button.className = "quick-reply-btn";
                    button.textContent = option;
                    button.style.cssText = "padding: 0.5rem 1rem; background: " + quickReplyBg + "; color: #333; border: 2px solid " + quickReplyBorder + "; border-radius: 8px; cursor: pointer; font-size: 0.875rem;";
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
    quickReplyBgColor: settings.quickReplyBgColor,
    quickReplyBorderColor: settings.quickReplyBorderColor,
    textSize: settings.textSize,
  })};
        
        function addMessage(text, type) {
            const container = document.getElementById("messagesContainer");
            const emptyState = container.querySelector(".empty-state");
            if (emptyState) emptyState.remove();
            
            const messageWrapper = document.createElement("div");
            messageWrapper.className = "message-wrapper " + type;
            
            if (type === "bot") {
                const iconContainer = document.createElement("div");
                iconContainer.className = "bot-icon";
                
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

  const escapedHTML = JSON.stringify(widgetHTML);

  const widgetCode = `(function() {
    "use strict";
    
    if (document.getElementById("flow-diagram-widget-container")) {
      return;
    }
    
    const CONFIG = {
      widgetId: "flow-diagram-widget-" + Date.now()
    };
    
    const WIDGET_SETTINGS = ${JSON.stringify(settings)};
    
    function createWidget() {
      const widget = document.createElement("div");
      widget.id = "flow-diagram-widget-container";
      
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