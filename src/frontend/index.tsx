import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Badge,
  Box,
  Button,
  ButtonGroup,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { VendorReviewResult } from '../types';

const App = () => {
  const [review, setReview] = useState<VendorReviewResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadReview = async (forceRefresh = false) => {
    setLoading(true);
    try {
      const res = await invoke<VendorReviewResult>('reviewIssue', { forceRefresh });
      setReview(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadReview(false);
  }, []);

  const handlePostRedline = async () => {
    if (!review || review.redlineItems.length === 0) return;
    setPosting(true);
    try {
      const res = await invoke<{ posted: boolean }>('postRedline', {
        issueKey: review.issueKey,
        redlineItems: review.redlineItems,
      });
      setNotice(res.posted ? 'Redline checklist posted to ticket.' : 'Failed to post comment.');
    } finally {
      setPosting(false);
    }
  };

  if (loading && !review) {
    return (
      <Box padding="space.200">
        <Inline space="space.100" alignBlock="center">
          <Spinner size="medium" />
          <Text>Evaluating vendor risk and compliance clauses...</Text>
        </Inline>
      </Box>
    );
  }

  if (!review) {
    return (
      <SectionMessage appearance="warning" title="No review data">
        <Text>Click Re-check policy to run ClauseGuard.</Text>
      </SectionMessage>
    );
  }

  const verdictAppearance =
    review.verdict === 'HOLD' ? 'removed' : review.verdict === 'ESCALATE' ? 'moved' : 'success';

  return (
    <Box padding="space.150">
      <Stack space="space.150">
        <Heading as="h3">ClauseGuard Vendor & Risk Gate</Heading>

        <Box padding="space.100" backgroundColor="color.background.neutral">
          <Stack space="space.075">
            <Inline spread="space-between" alignBlock="center">
              <Inline space="space.100" alignBlock="center">
                <Lozenge appearance={verdictAppearance}>{review.verdict}</Lozenge>
                <Text>{`Vendor: ${review.vendorName}`}</Text>
              </Inline>
              <Badge appearance="primary">{`Readiness ${review.readinessScore}/100`}</Badge>
            </Inline>
            <Text>
              {`Detected Spend: ${
                review.detectedSpendUsd !== null ? `$${review.detectedSpendUsd.toLocaleString()}` : 'Not specified'
              } · Approvers: ${review.requiredApprovers.join(', ')}`}
            </Text>
          </Stack>
        </Box>

        <Stack space="space.050">
          <Heading as="h4">Clause & Compliance Findings</Heading>
          {review.findings.length === 0 ? (
            <Text>All policy checks passed.</Text>
          ) : (
            review.findings.map((f) => (
              <Inline key={f.code} spread="space-between" alignBlock="center">
                <Text>{`${f.title} — ${f.redlineAction}`}</Text>
                <Lozenge appearance={f.severity === 'HIGH' ? 'removed' : 'moved'}>{f.severity}</Lozenge>
              </Inline>
            ))
          )}
        </Stack>

        <Stack space="space.050">
          <Heading as="h4">Duplicate Vendor Tickets</Heading>
          {review.duplicateVendors.length === 0 ? (
            <Text>No existing tickets found for this vendor.</Text>
          ) : (
            review.duplicateVendors.map((d) => <Text key={d.key}>{`${d.key} · ${d.summary} (${d.status})`}</Text>)
          )}
        </Stack>

        <Stack space="space.050">
          <Heading as="h4">Confluence Policy Playbooks</Heading>
          {review.policyDocs.length === 0 ? (
            <Text>No matching policy pages found.</Text>
          ) : (
            review.policyDocs.map((p) => <Text key={p.id}>{`• ${p.title}`}</Text>)
          )}
        </Stack>

        {notice && (
          <SectionMessage appearance="success">
            <Text>{notice}</Text>
          </SectionMessage>
        )}

        <ButtonGroup>
          <Button
            appearance="primary"
            isDisabled={posting || review.redlineItems.length === 0}
            onClick={handlePostRedline}
          >
            {posting ? 'Posting...' : 'Post redline checklist'}
          </Button>
          <Button appearance="default" isDisabled={loading} onClick={() => loadReview(true)}>
            Re-check policy
          </Button>
        </ButtonGroup>
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(<App />);
