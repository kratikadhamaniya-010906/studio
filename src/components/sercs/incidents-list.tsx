'use client';
import { Incident } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface IncidentsListProps {
  incidents: Incident[];
  onSelectIncident: (incident: Incident) => void;
  selectedIncidentId?: string | null;
}

export function IncidentsList({ incidents, onSelectIncident, selectedIncidentId }: IncidentsListProps) {
    const getSeverityBadgeVariant = (severity: Incident['severity']) => {
        switch(severity) {
            case 'Critical': return 'destructive';
            case 'Serious': return 'secondary';
            default: return 'default';
        }
    }

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Incidents</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Emergency Type</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Ambulance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {incidents.map((incident) => (
              <TableRow
                key={incident.id}
                onClick={() => onSelectIncident(incident)}
                className={cn("cursor-pointer", selectedIncidentId === incident.id && 'bg-muted/50')}
              >
                <TableCell>{incident.id}</TableCell>
                <TableCell>{incident.emergencyType}</TableCell>
                <TableCell>
                  <Badge variant={getSeverityBadgeVariant(incident.severity)}>{incident.severity}</Badge>
                </TableCell>
                <TableCell><Badge variant="outline">{incident.status}</Badge></TableCell>
                <TableCell>{incident.ambulanceId}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
