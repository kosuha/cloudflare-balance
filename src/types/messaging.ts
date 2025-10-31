export interface PortfolioChannelMessage {
  portfolioId: string;
  type: string;
  payload: unknown;
}

export interface PortfolioBroker {
  broadcast(message: PortfolioChannelMessage): Promise<void>;
  subscribe(portfolioId: string, socket: WebSocket): Promise<void>;
  unsubscribe(portfolioId: string, socket: WebSocket): Promise<void>;
}
