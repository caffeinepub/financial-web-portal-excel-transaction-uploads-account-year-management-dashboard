import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { ClientSummary } from '../../backend';
import type { Principal } from '@icp-sdk/core/principal';

interface ClientSelectorProps {
  clients: ClientSummary[];
  selectedClientId: string | null;
  onSelectClient: (clientId: Principal | null) => void;
  disabled?: boolean;
}

export default function ClientSelector({ 
  clients, 
  selectedClientId, 
  onSelectClient,
  disabled = false 
}: ClientSelectorProps) {
  return (
    <Select
      value={selectedClientId || ''}
      onValueChange={(value) => {
        if (!value) {
          onSelectClient(null);
          return;
        }
        const client = clients.find(c => c.id.toString() === value);
        if (client) {
          onSelectClient(client.id);
        }
      }}
      disabled={disabled}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a client..." />
      </SelectTrigger>
      <SelectContent>
        {clients.map((client) => (
          <SelectItem key={client.id.toString()} value={client.id.toString()}>
            {client.profile.name} ({client.id.toString().slice(0, 8)}...)
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
