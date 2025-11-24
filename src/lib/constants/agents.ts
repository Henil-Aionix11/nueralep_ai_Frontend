export interface AvailableAgent {
  id: string;
  name: string;
  description: string;
}

export const AVAILABLE_AGENTS: AvailableAgent[] = [
  {
    id: 'support',
    name: 'Support Agent',
    description: 'Customer support and helpdesk',
  },
  {
    id: 'billing',
    name: 'Billing Agent',
    description: 'Billing and payment management',
  },
  {
    id: 'data',
    name: 'Data Agent',
    description: 'Data analysis and reporting',
  },
  {
    id: 'sales',
    name: 'Sales Agent',
    description: 'Sales and lead management',
  },
  {
    id: 'technical',
    name: 'Technical Agent',
    description: 'Technical support and troubleshooting',
  },
  {
  id: 'marketing',
  name: 'Marketing Agent',
  description: 'Campaign planning and analytics',
},
{
  id: 'hr',
  name: 'HR Agent',
  description: 'Human resources and staffing',
},
{
  id: 'research',
  name: 'Research Agent',
  description: 'Market and product research',
},
{
  id: 'legal',
  name: 'Legal Agent',
  description: 'Legal inquiries and compliance',
},
{
  id: 'inventory',
  name: 'Inventory Agent',
  description: 'Order and stock management',
},
{
  id: 'training',
  name: 'Training Agent',
  description: 'Employee onboarding and learning',
},
{
  id: 'partnerships',
  name: 'Partnerships Agent',
  description: 'Collaborations and partnerships',
},
{
  id: 'feedback',
  name: 'Feedback Agent',
  description: 'User feedback and surveys',
},
{
  id: 'product',
  name: 'Product Agent',
  description: 'Product management and development',
},
{
  id: 'security',
  name: 'Security Agent',
  description: 'Security and access control',
},
{
  id: 'events',
  name: 'Events Agent',
  description: 'Event planning and scheduling',
},
{
  id: 'content',
  name: 'Content Agent',
  description: 'Content creation and management',
},
{
  id: 'social',
  name: 'Social Agent',
  description: 'Social media management',
},
{
  id: 'growth',
  name: 'Growth Agent',
  description: 'Growth hacking and strategy',
},
{
  id: 'compliance',
  name: 'Compliance Agent',
  description: 'Risk and regulatory compliance',
},

    
  
] as const;
