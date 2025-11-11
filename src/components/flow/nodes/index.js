import TextNode from './TextNode';
import ApiNode from './ApiNode';
import ConditionNode from './ConditionNode';
import InputNode from './InputNode';
import QuickReplyNode from './QuickReplyNode';
import InitializerNode from './InitializerNode';
import DelayNode from './DelayNode';
import UserNode from './UserNode';
import AssistantNode from './AssistantNode';
import ContainerNode from './ContainerNode';
import BranchNode from './BranchNode';

export const nodeTypes = {
  text: TextNode,
  api: ApiNode,
  condition: ConditionNode,
  input: InputNode,
  quickreply: QuickReplyNode,
  initializer: InitializerNode,
  delay: DelayNode,
  user: UserNode,
  assistant: AssistantNode,
  container: ContainerNode,
  branch: BranchNode,
};

export {
  TextNode,
  ApiNode,
  ConditionNode,
  InputNode,
  QuickReplyNode,
  InitializerNode,
  DelayNode,
  UserNode,
  AssistantNode,
  ContainerNode,
  BranchNode,
};

