import { apiClient } from './client';

export interface Agent {
  id: number;
  name: string;
}

export const agentApi = {
  getAgents: async (): Promise<Agent[]> => {
    // Fully unwrap: first .data, then .result.data.agents
    const raw = await apiClient.get('/tenant/agents');
  

    const response = raw.data ?? raw; // in case interceptor ever changes
    // Now unwrap:
    return (
      response?.result?.data?.agents ||
      response?.data?.agents || // in case your backend shape changes
      []
    );
  },
};
