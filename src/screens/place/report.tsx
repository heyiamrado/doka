import { useState } from 'react';

import { useReportPlace, type ReportReason } from '@/features/planning';
import { Button, Card, ChipGroup, Text, toast } from '@/ui';

const reasons: { value: ReportReason; label: string }[] = [
  { value: 'wrong_spot', label: 'Wrong spot' },
  { value: 'closed', label: 'Closed' },
  { value: 'not_real', label: 'Not a real place' },
  { value: 'duplicate', label: 'Duplicate' },
];

export function Report({ placeId }: { placeId: string }) {
  const [reason, setReason] = useState<ReportReason>();
  const [isSent, setSent] = useState(false);
  const report = useReportPlace();

  if (isSent) {
    return (
      <Card>
        <Text variant="callout" tone="muted">
          Thanks, we’ll take a look. Places with several reports are hidden.
        </Text>
      </Card>
    );
  }

  return (
    <Card>
      <Text variant="headline">Added by travellers</Text>
      <Text variant="callout" tone="muted">
        Something wrong with this place?
      </Text>
      <ChipGroup
        options={reasons}
        selected={reason ? [reason] : []}
        onChange={([value]) => setReason(value)}
      />
      <Button
        title="Report"
        variant="secondary"
        disabled={!reason}
        loading={report.isPending}
        onPress={() =>
          reason &&
          report.mutate(
            { id: placeId, reason },
            {
              onSuccess: () => setSent(true),
              onError: (error) => toast(error.message, { isError: true }),
            },
          )
        }
      />
    </Card>
  );
}
