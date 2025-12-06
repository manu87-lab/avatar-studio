
import { Flowchart, FlowNode, ConversationContext, ConversationMessage, KnowledgeBase } from "@/types/project";
import { LLMConfig } from "@/types/project";

export class FlowExecutor {
  private flowchart: Flowchart;
  private context: ConversationContext;
  private llmConfig: LLMConfig;
  private knowledgeBase?: KnowledgeBase;

  constructor(
    flowchart: Flowchart,
    llmConfig: LLMConfig,
    context?: Partial<ConversationContext>,
    knowledgeBase?: KnowledgeBase
  ) {
    this.flowchart = flowchart;
    this.llmConfig = llmConfig;
    this.knowledgeBase = knowledgeBase;
    this.context = {
      projectId: context?.projectId || "",
      sessionId: context?.sessionId || crypto.randomUUID(),
      messages: context?.messages || [],
      variables: context?.variables || {},
      currentNodeId: context?.currentNodeId || this.findStartNode()?.id || "",
      isComplete: false,
    };
  }

  /**
   * Find the start node in the flowchart
   */
  private findStartNode(): FlowNode | undefined {
    return this.flowchart.nodes.find((node) => node.type === "start");
  }

  /**
   * Get the current node
   */
  private getCurrentNode(): FlowNode | undefined {
    return this.flowchart.nodes.find(
      (node) => node.id === this.context.currentNodeId
    );
  }

  /**
   * Get the next node(s) based on current node
   */
  private getNextNodes(currentNodeId: string): FlowNode[] {
    const edges = this.flowchart.edges.filter(
      (edge) => edge.source === currentNodeId
    );
    return edges
      .map((edge) => this.flowchart.nodes.find((node) => node.id === edge.target))
      .filter((node): node is FlowNode => node !== undefined);
  }

  /**
   * Execute a node and return the result
   */
  async executeNode(node: FlowNode): Promise<string | null> {
    switch (node.type) {
      case "start":
        return this.executeStartNode(node);

      case "ai-response":
        return await this.executeAIResponseNode(node);

      case "user-input":
        return this.executeUserInputNode(node);

      case "rule-check":
        return this.executeRuleCheckNode(node);

      case "action":
        return this.executeActionNode(node);

      case "end":
        this.context.isComplete = true;
        return null;

      default:
        console.warn(`Unknown node type: ${node.type}`);
        return null;
    }
  }

  private executeStartNode(node: FlowNode): string | null {
    // Start node just moves to the next node
    const nextNodes = this.getNextNodes(node.id);
    if (nextNodes.length > 0) {
      this.context.currentNodeId = nextNodes[0].id;
    }
    return node.data.label;
  }

  private async executeAIResponseNode(node: FlowNode): Promise<string> {
    try {
      let response: string;

      // Check if we are running in the browser
      if (typeof window !== "undefined") {
        // Client-side: Call API route
        const res = await fetch("/api/llm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            config: this.llmConfig,
            messages: this.context.messages,
            personality: this.flowchart.variables?.personality, // Optional: pass personality from variables
            knowledgeBase: this.knowledgeBase,
          }),
        });

        if (!res.ok) {
          throw new Error("Failed to fetch LLM response");
        }

        const data = await res.json();
        response = data.response;
      } else {
        // Server-side: Use llmService directly (dynamic import to avoid client-side issues)
        const { llmService } = await import("@/lib/services/llm");
        response = await llmService.generateResponse(
          this.llmConfig,
          this.context.messages,
          this.flowchart.variables?.personality,
          this.knowledgeBase
        );
      }

      // Add AI response to context
      const message: ConversationMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: response,
        timestamp: new Date(),
        nodeId: node.id,
      };
      this.context.messages.push(message);

      // Move to next node
      const nextNodes = this.getNextNodes(node.id);
      if (nextNodes.length > 0) {
        this.context.currentNodeId = nextNodes[0].id;
      }

      return response;
    } catch (error) {
      console.error("Error executing AI response node:", error);
      throw error;
    }
  }

  private executeUserInputNode(node: FlowNode): string | null {
    // User input nodes wait for user input
    // The input is processed via the processUserInput method
    return node.data.label;
  }

  private executeRuleCheckNode(node: FlowNode): string | null {
    // Evaluate conditions and determine next path
    const conditions = node.data.conditions || [];

    for (const condition of conditions) {
      if (this.evaluateCondition(condition)) {
        // Find the edge that matches this condition
        const edge = this.flowchart.edges.find(
          (e) => e.source === node.id && e.label === condition.label
        );
        if (edge) {
          this.context.currentNodeId = edge.target;
          return null;
        }
      }
    }

    // Default path if no conditions match
    const nextNodes = this.getNextNodes(node.id);
    if (nextNodes.length > 0) {
      this.context.currentNodeId = nextNodes[0].id;
    }

    return null;
  }

  private executeActionNode(node: FlowNode): string | null {
    // Execute an action (e.g., set variable, trigger event)
    const action = node.data.action;
    const variable = node.data.variable;
    const value = node.data.value;

    if (action === "set-variable" && variable) {
      this.context.variables[variable] = value;
    }

    // Move to next node
    const nextNodes = this.getNextNodes(node.id);
    if (nextNodes.length > 0) {
      this.context.currentNodeId = nextNodes[0].id;
    }

    return null;
  }

  /**
   * Evaluate a condition
   */
  private evaluateCondition(condition: any): boolean {
    // Simple condition evaluation
    // TODO: Implement more complex condition logic
    const variable = this.context.variables[condition.variable];

    switch (condition.operator) {
      case "equals":
        return variable === condition.value;
      case "not-equals":
        return variable !== condition.value;
      case "contains":
        return String(variable).includes(String(condition.value));
      case "greater-than":
        return Number(variable) > Number(condition.value);
      case "less-than":
        return Number(variable) < Number(condition.value);
      default:
        return false;
    }
  }

  /**
   * Process user input and advance the conversation
   */
  async processUserInput(input: string): Promise<string> {
    // Add user message to context
    const userMessage: ConversationMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };
    this.context.messages.push(userMessage);

    const currentNode = this.getCurrentNode();
    if (!currentNode) {
      throw new Error("No current node found");
    }

    // Move to next node after user input
    const nextNodes = this.getNextNodes(currentNode.id);
    if (nextNodes.length > 0) {
      this.context.currentNodeId = nextNodes[0].id;
      const nextNode = nextNodes[0];

      // Execute the next node
      const response = await this.executeNode(nextNode);
      return response || "";
    }

    return "";
  }

  /**
   * Start the conversation flow
   */
  async start(): Promise<string> {
    const startNode = this.findStartNode();
    if (!startNode) {
      throw new Error("No start node found in flowchart");
    }

    this.context.currentNodeId = startNode.id;

    // Execute start node and any subsequent automatic nodes
    let response = await this.executeNode(startNode);

    // Continue executing nodes until we hit a user-input node
    while (
      !this.context.isComplete &&
      this.getCurrentNode()?.type !== "user-input"
    ) {
      const currentNode = this.getCurrentNode();
      if (currentNode) {
        const nodeResponse = await this.executeNode(currentNode);
        if (nodeResponse) {
          response = nodeResponse;
        }
      } else {
        break;
      }
    }

    return response || "Conversation started";
  }

  /**
   * Get current conversation context
   */
  getContext(): ConversationContext {
    return this.context;
  }

  /**
   * Check if conversation is complete
   */
  isComplete(): boolean {
    return this.context.isComplete;
  }
}
